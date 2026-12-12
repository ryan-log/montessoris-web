import { SITE_CODE } from './counselConfig';

const CLIENT_SESSION_STORAGE_KEY = 'montessoris-counsel.clientSessionKey';
const SESSION_ID_STORAGE_KEY = `montessoris-counsel.sessionId.${SITE_CODE}`;

let clientSessionKey: string | undefined;

// Keep an abuse-prevention key for the tool only after the first send.
export function getClientSessionKey(): string {
  if (clientSessionKey) return clientSessionKey;
  const fallback = `cs-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
  try {
    clientSessionKey = window.localStorage.getItem(CLIENT_SESSION_STORAGE_KEY) || fallback;
    window.localStorage.setItem(CLIENT_SESSION_STORAGE_KEY, clientSessionKey);
  } catch {
    clientSessionKey ??= fallback;
  }
  return clientSessionKey;
}

export function loadStoredSessionId(): string | null {
  try {
    return window.localStorage.getItem(SESSION_ID_STORAGE_KEY) || null;
  } catch {
    return null;
  }
}

export function persistSessionId(sessionId: string | null): void {
  try {
    if (sessionId) window.localStorage.setItem(SESSION_ID_STORAGE_KEY, sessionId);
    else window.localStorage.removeItem(SESSION_ID_STORAGE_KEY);
  } catch {
    /* localStorage 차단 환경에서는 메모리에만 유지한다. */
  }
}
