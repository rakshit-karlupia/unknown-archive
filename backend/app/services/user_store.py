from __future__ import annotations

import base64
import hashlib
import hmac
import json
import os
import secrets
import threading
import time
from datetime import datetime, timezone
from typing import Any, Dict, Optional

from app.db.models import Base, UserORM, UserProgressORM, create_session_factory

USERS_JSON_PATH = os.path.join(os.path.dirname(os.path.dirname(__file__)), "data", "users.json")
AUTH_KEY_PATH = os.path.join(os.path.dirname(os.path.dirname(__file__)), "data", ".auth_key")
_LOCK = threading.Lock()


def _get_signing_key() -> bytes:
    env_secret = os.getenv("AUTH_SECRET")
    if env_secret:
        return env_secret.encode("utf-8")
    os.makedirs(os.path.dirname(AUTH_KEY_PATH), exist_ok=True)
    if os.path.exists(AUTH_KEY_PATH):
        with open(AUTH_KEY_PATH, "rb") as f:
            data = f.read().strip()
            if len(data) >= 32:
                return data
    generated = secrets.token_bytes(32)
    with open(AUTH_KEY_PATH, "wb") as f:
        f.write(generated)
    return generated


def hash_password(password: str) -> str:
    salt = secrets.token_bytes(16)
    digest = hashlib.pbkdf2_hmac("sha256", password.encode("utf-8"), salt, 240_000)
    return f"pbkdf2_sha256${salt.hex()}${digest.hex()}"


def verify_password(password: str, stored_hash: str) -> bool:
    try:
        scheme, salt_hex, hash_hex = stored_hash.split("$", 2)
        if scheme != "pbkdf2_sha256":
            return False
        salt = bytes.fromhex(salt_hex)
        expected = bytes.fromhex(hash_hex)
        candidate = hashlib.pbkdf2_hmac("sha256", password.encode("utf-8"), salt, 240_000)
        return hmac.compare_digest(candidate, expected)
    except Exception:
        return False


def create_session_token(investigator_id: str, email: str, ttl_seconds: int = 86400 * 7) -> str:
    payload = {
        "sub": investigator_id,
        "email": email,
        "exp": int(time.time()) + ttl_seconds,
    }
    raw = json.dumps(payload, separators=(",", ":"), sort_keys=True).encode("utf-8")
    b64 = base64.urlsafe_b64encode(raw).decode("ascii").rstrip("=")
    sig = hmac.new(_get_signing_key(), b64.encode("ascii"), hashlib.sha256).hexdigest()
    return f"{b64}.{sig}"


def verify_session_token(token: Optional[str]) -> Optional[Dict[str, Any]]:
    if not token or "." not in token:
        return None
    try:
        b64, sig = token.split(".", 1)
        expected_sig = hmac.new(_get_signing_key(), b64.encode("ascii"), hashlib.sha256).hexdigest()
        if not hmac.compare_digest(sig, expected_sig):
            return None
        padded = b64 + "=" * (-len(b64) % 4)
        payload = json.loads(base64.urlsafe_b64decode(padded.encode("ascii")).decode("utf-8"))
        if int(payload.get("exp", 0)) < int(time.time()):
            return None
        return payload
    except Exception:
        return None


def _ensure_users_file() -> Dict[str, Any]:
    os.makedirs(os.path.dirname(USERS_JSON_PATH), exist_ok=True)
    if not os.path.exists(USERS_JSON_PATH):
        initial: Dict[str, Any] = {"users": []}
        with open(USERS_JSON_PATH, "w", encoding="utf-8") as f:
            json.dump(initial, f, indent=2)
        return initial
    try:
        with open(USERS_JSON_PATH, "r", encoding="utf-8") as f:
            data = json.load(f)
            if isinstance(data, dict) and isinstance(data.get("users"), list):
                return data
    except Exception:
        pass
    return {"users": []}


def _write_users_file(data: Dict[str, Any]) -> None:
    tmp_path = f"{USERS_JSON_PATH}.tmp"
    with open(tmp_path, "w", encoding="utf-8") as f:
        json.dump(data, f, indent=2)
    os.replace(tmp_path, USERS_JSON_PATH)


def _sync_user_to_db(user_record: Dict[str, Any]) -> None:
    session_factory = create_session_factory()
    if session_factory is None:
        return
    session = session_factory()
    try:
        Base.metadata.create_all(bind=session.get_bind())
        existing = session.query(UserORM).filter(UserORM.email == user_record["email"]).first()
        if existing is None:
            existing = UserORM(
                investigator_id=user_record["investigatorId"],
                username=user_record["username"],
                email=user_record["email"],
                password_hash=user_record["passwordHash"],
            )
            session.add(existing)
        else:
            existing.username = user_record["username"]
            existing.password_hash = user_record["passwordHash"]
            if user_record.get("lastLoginAt"):
                existing.last_login_at = datetime.now(timezone.utc)
        session.commit()
    except Exception:
        session.rollback()
    finally:
        session.close()


def _sync_progress_to_db(email: str, case_slug: str, progress_data: Dict[str, Any]) -> None:
    session_factory = create_session_factory()
    if session_factory is None:
        return
    session = session_factory()
    try:
        Base.metadata.create_all(bind=session.get_bind())
        user_row = session.query(UserORM).filter(UserORM.email == email).first()
        if user_row is None:
            return
        entry = (
            session.query(UserProgressORM)
            .filter(UserProgressORM.user_id == user_row.id, UserProgressORM.case_slug == case_slug)
            .first()
        )
        if entry is None:
            entry = UserProgressORM(
                user_id=user_row.id,
                case_slug=case_slug,
                progress_data=progress_data,
            )
            session.add(entry)
        else:
            entry.progress_data = progress_data
        session.commit()
    except Exception:
        session.rollback()
    finally:
        session.close()


def _public_user(user_record: Dict[str, Any]) -> Dict[str, Any]:
    return {
        "investigatorId": user_record["investigatorId"],
        "username": user_record["username"],
        "email": user_record["email"],
    }


def register_user(username: str, email: str, password: str) -> Dict[str, Any]:
    norm_email = email.strip().lower()
    clean_name = username.strip()

    with _LOCK:
        store = _ensure_users_file()
        if any(u.get("email", "").lower() == norm_email for u in store["users"]):
            raise ValueError("An investigator with that email already exists in the archive.")

        investigator_id = f"UA-INV-{len(store['users']) + 1:04d}-{secrets.token_hex(2).upper()}"
        now_iso = datetime.now(timezone.utc).isoformat()
        record: Dict[str, Any] = {
            "investigatorId": investigator_id,
            "username": clean_name,
            "email": norm_email,
            "passwordHash": hash_password(password),
            "createdAt": now_iso,
            "lastLoginAt": now_iso,
            "investigationProgress": {},
        }
        store["users"].append(record)
        _write_users_file(store)
        _sync_user_to_db(record)
        return _public_user(record)


def authenticate_user(email: str, password: str) -> Optional[Dict[str, Any]]:
    norm_email = email.strip().lower()
    with _LOCK:
        store = _ensure_users_file()
        for user in store["users"]:
            if user.get("email", "").lower() == norm_email:
                if not verify_password(password, user.get("passwordHash", "")):
                    return None
                user["lastLoginAt"] = datetime.now(timezone.utc).isoformat()
                _write_users_file(store)
                _sync_user_to_db(user)
                return _public_user(user)

    # Fallback lookup in PostgreSQL when DATABASE_URL is configured on stateless hosts
    session_factory = create_session_factory()
    if session_factory is not None:
        session = session_factory()
        try:
            row = session.query(UserORM).filter(UserORM.email == norm_email).first()
            if row and verify_password(password, row.password_hash):
                row.last_login_at = datetime.now(timezone.utc)
                session.commit()
                return {
                    "investigatorId": row.investigator_id,
                    "username": row.username,
                    "email": row.email,
                }
        except Exception:
            session.rollback()
        finally:
            session.close()
    return None


def get_user_by_investigator_id(investigator_id: str) -> Optional[Dict[str, Any]]:
    with _LOCK:
        store = _ensure_users_file()
        for user in store["users"]:
            if user.get("investigatorId") == investigator_id:
                return _public_user(user)

    session_factory = create_session_factory()
    if session_factory is not None:
        session = session_factory()
        try:
            row = (
                session.query(UserORM)
                .filter(UserORM.investigator_id == investigator_id)
                .first()
            )
            if row:
                return {
                    "investigatorId": row.investigator_id,
                    "username": row.username,
                    "email": row.email,
                }
        finally:
            session.close()
    return None


def get_user_progress(investigator_id: str, case_slug: str) -> Optional[Dict[str, Any]]:
    with _LOCK:
        store = _ensure_users_file()
        for user in store["users"]:
            if user.get("investigatorId") == investigator_id:
                prog_map = user.get("investigationProgress") or {}
                if case_slug in prog_map:
                    return prog_map[case_slug]

    session_factory = create_session_factory()
    if session_factory is not None:
        session = session_factory()
        try:
            row = (
                session.query(UserORM)
                .filter(UserORM.investigator_id == investigator_id)
                .first()
            )
            if row:
                entry = (
                    session.query(UserProgressORM)
                    .filter(
                        UserProgressORM.user_id == row.id,
                        UserProgressORM.case_slug == case_slug,
                    )
                    .first()
                )
                if entry:
                    return entry.progress_data
        finally:
            session.close()
    return None


def save_user_progress(
    investigator_id: str, case_slug: str, progress_data: Dict[str, Any]
) -> bool:
    with _LOCK:
        store = _ensure_users_file()
        for user in store["users"]:
            if user.get("investigatorId") == investigator_id:
                if "investigationProgress" not in user or not isinstance(
                    user["investigationProgress"], dict
                ):
                    user["investigationProgress"] = {}
                user["investigationProgress"][case_slug] = progress_data
                _write_users_file(store)
                _sync_progress_to_db(user["email"], case_slug, progress_data)
                return True

    session_factory = create_session_factory()
    if session_factory is not None:
        session = session_factory()
        try:
            row = (
                session.query(UserORM)
                .filter(UserORM.investigator_id == investigator_id)
                .first()
            )
            if row:
                _sync_progress_to_db(row.email, case_slug, progress_data)
                return True
        finally:
            session.close()
    return False
