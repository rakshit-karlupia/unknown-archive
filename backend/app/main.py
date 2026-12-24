from __future__ import annotations

import os
import re
from typing import Any, Dict, List, Optional

from fastapi import Cookie, FastAPI, HTTPException, Query, Response
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

from app.data_loader import load_archive_data
from app.services.assistant import answer_research_query
from app.services.integrations import get_institutional_integrations
from app.services.user_store import (
    authenticate_user,
    create_session_token,
    get_user_by_investigator_id,
    get_user_progress,
    register_user,
    save_user_progress,
    verify_session_token,
)

app = FastAPI(
    title="THE UNKNOWN ARCHIVE API",
    description="REST API for world mysteries, primary research records, PostGIS spatial markers, and citation-grounded assistant queries.",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class AssistantQueryRequest(BaseModel):
    question: str
    mystery_slug: Optional[str] = None


class RegisterRequest(BaseModel):
    username: str
    email: str
    password: str
    accepted_terms: bool = False


class LoginRequest(BaseModel):
    email: str
    password: str
    remember_me: bool = False


class ForgotPasswordRequest(BaseModel):
    email: str


SESSION_COOKIE_NAME = "ua_session"
_EMAIL_RE = re.compile(r"^[^@\s]+@[^@\s]+\.[^@\s]+$")


def _resolve_session_user(session_cookie: Optional[str]) -> Optional[Dict[str, Any]]:
    payload = verify_session_token(session_cookie)
    if not payload:
        return None
    inv_id = payload.get("sub")
    if not inv_id:
        return None
    return get_user_by_investigator_id(str(inv_id))


@app.post("/api/auth/register")
def auth_register(payload: RegisterRequest, response: Response) -> Dict[str, Any]:
    if len(payload.username.strip()) < 3:
        raise HTTPException(
            status_code=400,
            detail="Investigator codename must be at least 3 characters long.",
        )
    if not _EMAIL_RE.match(payload.email.strip()):
        raise HTTPException(status_code=400, detail="Enter a valid investigator email address.")
    if len(payload.password) < 8:
        raise HTTPException(
            status_code=400,
            detail="Password must be at least 8 characters. This case is getting suspicious.",
        )
    if not payload.accepted_terms:
        raise HTTPException(
            status_code=400,
            detail="You must accept the terms before receiving an investigator badge.",
        )

    try:
        user = register_user(payload.username, payload.email, payload.password)
    except ValueError as exc:
        raise HTTPException(status_code=409, detail=str(exc)) from exc

    token = create_session_token(user["investigatorId"], user["email"])
    response.set_cookie(
        key=SESSION_COOKIE_NAME,
        value=token,
        httponly=True,
        samesite="lax",
        path="/",
        max_age=86400 * 7,
    )
    return {
        "message": f"Badge issued ({user['investigatorId']}). Your investigation starts here.",
        "investigator": user,
        "investigatorId": user["investigatorId"],
        "username": user["username"],
        "email": user["email"],
    }


@app.post("/api/auth/login")
def auth_login(payload: LoginRequest, response: Response) -> Dict[str, Any]:
    user = authenticate_user(payload.email, payload.password)
    if user is None:
        raise HTTPException(
            status_code=401,
            detail="Wrong password or unknown email. Even the ghost knows that.",
        )

    ttl = 86400 * 30 if payload.remember_me else 86400 * 2
    token = create_session_token(user["investigatorId"], user["email"], ttl_seconds=ttl)
    response.set_cookie(
        key=SESSION_COOKIE_NAME,
        value=token,
        httponly=True,
        samesite="lax",
        path="/",
        max_age=ttl if payload.remember_me else None,
    )
    return {
        "message": "Access granted. Try not to disappear.",
        "investigator": user,
        "investigatorId": user["investigatorId"],
        "username": user["username"],
        "email": user["email"],
    }


@app.get("/api/auth/session")
def auth_session(
    ua_session: Optional[str] = Cookie(default=None),
) -> Dict[str, Any]:
    user = _resolve_session_user(ua_session)
    if user is None:
        return {"authenticated": False, "investigator": None}
    return {"authenticated": True, "investigator": user}


@app.post("/api/auth/logout")
def auth_logout(response: Response) -> Dict[str, Any]:
    response.delete_cookie(key=SESSION_COOKIE_NAME, path="/")
    return {"message": "Signed out of the archive."}


@app.post("/api/auth/forgot-password")
def auth_forgot_password(payload: ForgotPasswordRequest) -> Dict[str, Any]:
    if not _EMAIL_RE.match(payload.email.strip()):
        raise HTTPException(status_code=400, detail="Enter a valid email address.")
    return {
        "message": "Recovery note logged in the basement ledger. If that email is registered, contact your administrator or re-register with a new codename.",
    }


@app.get("/api/auth/progress/{case_slug}")
def auth_get_progress(
    case_slug: str,
    ua_session: Optional[str] = Cookie(default=None),
) -> Dict[str, Any]:
    user = _resolve_session_user(ua_session)
    if user is None:
        raise HTTPException(status_code=401, detail="Authentication required for saved archive progress.")
    progress = get_user_progress(user["investigatorId"], case_slug)
    return {"caseSlug": case_slug, "progress": progress}


@app.put("/api/auth/progress/{case_slug}")
def auth_put_progress(
    case_slug: str,
    payload: Dict[str, Any],
    ua_session: Optional[str] = Cookie(default=None),
) -> Dict[str, Any]:
    user = _resolve_session_user(ua_session)
    if user is None:
        raise HTTPException(status_code=401, detail="Authentication required to save progress.")
    saved = save_user_progress(user["investigatorId"], case_slug, payload)
    if not saved:
        raise HTTPException(status_code=404, detail="Investigator profile not found.")
    return {"saved": True, "caseSlug": case_slug}


@app.get("/api/health")
def health_check() -> Dict[str, Any]:
    archive = load_archive_data()
    db_url = os.getenv("DATABASE_URL")
    return {
        "backendOnline": True,
        "databaseMode": "PostgreSQL + PostGIS" if db_url else "JSON Archive Store (PostgreSQL/PostGIS Ready)",
        "indexedMysteries": len(archive["mysteries"]),
        "indexedSources": len(archive["sources"]),
    }


@app.get("/api/mysteries")
def list_mysteries(
    q: Optional[str] = Query(default=None),
    category: Optional[str] = Query(default=None),
    status: Optional[str] = Query(default=None),
    region: Optional[str] = Query(default=None),
    sort: str = Query(default="popular"),
    featured: Optional[bool] = Query(default=None),
) -> Dict[str, Any]:
    archive = load_archive_data()
    items: List[Dict[str, Any]] = list(archive["mysteries"])

    if q:
        ql = q.strip().lower()
        items = [
            m
            for m in items
            if ql in m["title"].lower()
            or ql in m["summary"].lower()
            or ql in m["locationName"].lower()
            or ql in m["region"].lower()
        ]

    if category:
        items = [
            m
            for m in items
            if m["category"] == category or category in (m.get("secondaryCategories") or [])
        ]

    if status:
        items = [m for m in items if m["evidenceStatus"] == status.upper()]

    if region:
        items = [m for m in items if m["region"].lower() == region.lower()]

    if featured is not None:
        items = [m for m in items if bool(m.get("featured")) == featured]

    if sort == "recent":
        items.sort(key=lambda x: x.get("updatedAt", ""), reverse=True)
    else:
        items.sort(key=lambda x: x.get("popularityScore", 0), reverse=True)

    return {"total": len(items), "items": items}


@app.get("/api/mysteries/{slug}")
def get_mystery(slug: str) -> Dict[str, Any]:
    archive = load_archive_data()
    for m in archive["mysteries"]:
        if m["slug"] == slug:
            return m
    raise HTTPException(status_code=404, detail=f"Mystery '{slug}' not found")


@app.get("/api/categories")
def list_categories() -> Dict[str, Any]:
    archive = load_archive_data()
    return {"total": len(archive["categories"]), "items": archive["categories"]}


@app.get("/api/discoveries")
def list_discoveries() -> Dict[str, Any]:
    archive = load_archive_data()
    return {"total": len(archive["discoveries"]), "items": archive["discoveries"]}


@app.get("/api/sources")
def list_sources(
    q: Optional[str] = Query(default=None),
    source_type: Optional[str] = Query(default=None),
    record_tier: Optional[str] = Query(default=None),
    mystery_slug: Optional[str] = Query(default=None),
) -> Dict[str, Any]:
    archive = load_archive_data()
    items = list(archive["sources"])

    if q:
        ql = q.strip().lower()
        items = [
            s
            for s in items
            if ql in s["title"].lower()
            or ql in s["authorOrOrg"].lower()
            or ql in s["summary"].lower()
            or ql in s["institutionTag"].lower()
        ]
    if source_type:
        items = [s for s in items if s["sourceType"] == source_type]
    if record_tier:
        items = [s for s in items if s["recordTier"] == record_tier]
    if mystery_slug:
        items = [s for s in items if mystery_slug in s.get("relatedMysterySlugs", [])]

    return {"total": len(items), "items": items}


@app.get("/api/map/markers")
def get_geojson_markers(
    category: Optional[str] = Query(default=None),
    status: Optional[str] = Query(default=None),
) -> Dict[str, Any]:
    """Return RFC 7946 GeoJSON FeatureCollection matching PostGIS geography coordinates."""
    archive = load_archive_data()
    features = []
    for m in archive["mysteries"]:
        if category and m["category"] != category and category not in (m.get("secondaryCategories") or []):
            continue
        if status and m["evidenceStatus"] != status.upper():
            continue
        coords = m["coordinates"]
        features.append(
            {
                "type": "Feature",
                "geometry": {
                    "type": "Point",
                    "coordinates": [coords["lng"], coords["lat"]],
                },
                "properties": {
                    "slug": m["slug"],
                    "title": m["title"],
                    "summary": m["summary"],
                    "category": m["category"],
                    "evidenceStatus": m["evidenceStatus"],
                    "region": m["region"],
                    "locationName": m["locationName"],
                    "precisionLabel": coords["precisionLabel"],
                },
            }
        )
    return {"type": "FeatureCollection", "features": features}


@app.post("/api/assistant/query")
def assistant_query(payload: AssistantQueryRequest) -> Dict[str, Any]:
    archive = load_archive_data()
    return answer_research_query(
        question=payload.question,
        mystery_slug=payload.mystery_slug,
        mysteries=archive["mysteries"],
        sources=archive["sources"],
    )


@app.get("/api/integrations")
def list_integrations() -> Dict[str, Any]:
    return {"items": get_institutional_integrations()}
