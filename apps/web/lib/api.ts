type ApiEnvelope<T> = { success: true; data: T };
type ApiError = { success: false; message: string; code: string; requestId?: string };

export class RequestError extends Error {
  constructor(message: string, readonly status: number, readonly code: string) { super(message); }
}

const baseUrl = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000/api/v1';
let refreshPromise: Promise<boolean> | null = null;

async function refreshSession(): Promise<boolean> {
  try {
    const response = await fetch(`${baseUrl}/auth/refresh`, { method: 'POST', credentials: 'include' });
    return response.ok;
  } catch { return false; }
}

export async function api<T>(path: string, init: RequestInit = {}, retry = true): Promise<T> {
  try {
    const response = await fetch(`${baseUrl}${path}`, {
      ...init, credentials: 'include', headers: { 'Content-Type': 'application/json', ...init.headers }
    });
    if (response.status === 401 && retry) {
      refreshPromise ??= refreshSession().finally(() => { refreshPromise = null; });
      if (await refreshPromise) return api<T>(path, init, false);
    }
    const payload = await response.json() as ApiEnvelope<T> | ApiError;
    if (!response.ok || !payload.success) throw new RequestError('message' in payload ? payload.message : 'Request failed', response.status, 'code' in payload ? payload.code : 'REQUEST_FAILED');
    return payload.data;
  } catch (error) {
    if (error instanceof RequestError) throw error;
    throw new RequestError('Could not reach the server. Check your connection and try again.', 0, 'NETWORK_ERROR');
  }
}
