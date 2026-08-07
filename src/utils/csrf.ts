const CSRF_COOKIE_NAME = 'csrf_token';
const CSRF_HEADER_NAME = 'X-CSRF-Token';
const MUTATING_METHODS = new Set(['post', 'put', 'patch', 'delete']);

// Backend (Render) and frontend (Vercel) live on different origins, so
// document.cookie can never see the csrf_token cookie set by the API —
// browsers only expose cookies belonging to the current document's origin.
// The API returns csrfToken in the body of login/verify, refresh and
// GET /api/users/token instead; we cache it here for the session.
let inMemoryCsrfToken: string | null = null;

export const setCsrfToken = (token: string | null | undefined): void => {
  inMemoryCsrfToken = token ?? null;
};

const getCookieValue = (name: string): string | null => {
  const match = document.cookie.match(new RegExp(`(?:^|; )${name}=([^;]*)`));
  return match ? decodeURIComponent(match[1]) : null;
};

export const getCsrfHeader = (): Record<string, string> => {
  const token = inMemoryCsrfToken ?? getCookieValue(CSRF_COOKIE_NAME);
  return token ? { [CSRF_HEADER_NAME]: token } : {};
};

export const isMutatingMethod = (method?: string): boolean =>
  !!method && MUTATING_METHODS.has(method.toLowerCase());
