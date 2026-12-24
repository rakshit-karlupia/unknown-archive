export interface LoginPayload {
  email: string;
  password: string;
  rememberMe: boolean;
}

export interface SignupPayload {
  username: string;
  email: string;
  password: string;
  acceptedTerms: boolean;
}

export interface InvestigatorAccount {
  investigatorId: string;
  username: string;
  email: string;
}

export type AuthIntegrationResult =
  | {
      status: 'success';
      message: string;
      investigator?: InvestigatorAccount;
    }
  | {
      status: 'endpoint-unavailable';
      message: string;
      endpoint: string;
    }
  | {
      status: 'error';
      message: string;
    };

export interface PasswordStrengthAssessment {
  score: 0 | 1 | 2 | 3 | 4;
  label: string;
  hint: string;
  barClass: string;
}

export function evaluatePasswordStrength(password: string): PasswordStrengthAssessment {
  if (!password) {
    return {
      score: 0,
      label: 'Empty',
      hint: 'Even a sleepy ghost could walk right in.',
      barClass: 'bg-white/10',
    };
  }

  let points = 0;
  if (password.length >= 8) points += 1;
  if (password.length >= 12) points += 1;
  if (/[A-Z]/.test(password) && /[a-z]/.test(password)) points += 1;
  if (/\d/.test(password) && /[^A-Za-z0-9]/.test(password)) points += 1;

  const clamped = Math.min(4, Math.max(1, points)) as 1 | 2 | 3 | 4;

  const levels: Record<1 | 2 | 3 | 4, PasswordStrengthAssessment> = {
    1: {
      score: 1,
      label: 'Suspiciously Weak',
      hint: 'Too easy. Add symbols, numbers, and length.',
      barClass: 'bg-[#E05252]',
    },
    2: {
      score: 2,
      label: 'Questionable',
      hint: 'Getting warmer, though secret societies prefer uppercase + digits.',
      barClass: 'bg-[#F59E0B]',
    },
    3: {
      score: 3,
      label: 'Field-Ready',
      hint: 'Respectable lock on your basement filing cabinet.',
      barClass: 'bg-[#C9A66B]',
    },
    4: {
      score: 4,
      label: 'Paranoid Vault-Grade',
      hint: 'Not even the shadow bureau is cracking this.',
      barClass: 'bg-[#A3E635]',
    },
  };

  return levels[clamped];
}

async function postAuthEndpoint(
  path: string,
  body: Record<string, unknown>
): Promise<AuthIntegrationResult> {
  const endpoint = `/api/auth${path}`;
  try {
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 5000);
    const response = await fetch(endpoint, {
      method: 'POST',
      credentials: 'include',
      signal: controller.signal,
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(body),
    });
    window.clearTimeout(timer);

    if (response.status === 404 || response.status === 405 || response.status === 501) {
      return {
        status: 'endpoint-unavailable',
        endpoint,
        message: `Backend endpoint ${endpoint} is not configured on the FastAPI server yet. The frontend integration layer sent the request cleanly and refuses to fake authentication.`,
      };
    }

    const data = (await response.json().catch(() => ({}))) as {
      detail?: string;
      message?: string;
      investigatorId?: string;
      investigator_id?: string;
      username?: string;
      email?: string;
    };

    if (!response.ok) {
      return {
        status: 'error',
        message:
          data.detail ||
          data.message ||
          'Wrong credentials. Even the ghost noticed something off.',
      };
    }

    const id = data.investigatorId || data.investigator_id;
    return {
      status: 'success',
      message: data.message || 'Access granted. Try not to disappear.',
      investigator: id
        ? {
            investigatorId: id,
            username: data.username || 'Investigator',
            email: data.email || '',
          }
        : undefined,
    };
  } catch {
    return {
      status: 'endpoint-unavailable',
      endpoint,
      message: `Could not reach ${endpoint}. Ensure the FastAPI backend is running and exposes authentication routes.`,
    };
  }
}

export async function loginInvestigator(payload: LoginPayload): Promise<AuthIntegrationResult> {
  return postAuthEndpoint('/login', {
    email: payload.email.trim(),
    password: payload.password,
    remember_me: payload.rememberMe,
  });
}

export async function registerInvestigator(payload: SignupPayload): Promise<AuthIntegrationResult> {
  return postAuthEndpoint('/register', {
    username: payload.username.trim(),
    email: payload.email.trim(),
    password: payload.password,
    accepted_terms: payload.acceptedTerms,
  });
}

export async function requestPasswordRecovery(email: string): Promise<AuthIntegrationResult> {
  return postAuthEndpoint('/forgot-password', {
    email: email.trim(),
  });
}

export async function fetchAuthSession(): Promise<InvestigatorAccount | null> {
  try {
    const res = await fetch('/api/auth/session', {
      method: 'GET',
      credentials: 'include',
    });
    if (!res.ok) return null;
    const data = (await res.json()) as {
      authenticated?: boolean;
      investigator?: InvestigatorAccount | null;
    };
    return data.authenticated && data.investigator ? data.investigator : null;
  } catch {
    return null;
  }
}

export async function logoutInvestigator(): Promise<void> {
  try {
    await fetch('/api/auth/logout', {
      method: 'POST',
      credentials: 'include',
    });
  } catch {
    // Ignore network failures on logout cleanup
  }
}

export async function fetchUserProgress<T>(caseSlug: string): Promise<T | null> {
  try {
    const res = await fetch(`/api/auth/progress/${encodeURIComponent(caseSlug)}`, {
      method: 'GET',
      credentials: 'include',
    });
    if (!res.ok) return null;
    const data = (await res.json()) as { progress?: T | null };
    return data.progress ?? null;
  } catch {
    return null;
  }
}

export async function saveUserProgress<T>(caseSlug: string, progress: T): Promise<boolean> {
  try {
    const res = await fetch(`/api/auth/progress/${encodeURIComponent(caseSlug)}`, {
      method: 'PUT',
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(progress),
    });
    return res.ok;
  } catch {
    return false;
  }
}
