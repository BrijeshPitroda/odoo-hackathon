const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000';

export interface PaginatedResponse<T> {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
}

export interface AuthUser {
  id: number;
  email: string;
  first_name: string;
  last_name: string;
  role: string;
}

export interface LoginResponse {
  access: string;
  refresh: string;
  user: AuthUser;
}

export function getStoredUser(): AuthUser | null {
  const raw = localStorage.getItem('user');
  if (!raw) return null;
  try {
    return JSON.parse(raw) as AuthUser;
  } catch {
    return null;
  }
}

export function storeAuth(data: LoginResponse, remember: boolean) {
  const storage = remember ? localStorage : sessionStorage;
  storage.setItem('access_token', data.access);
  storage.setItem('refresh_token', data.refresh);
  storage.setItem('user', JSON.stringify(data.user));
  localStorage.setItem('auth_remember', remember ? '1' : '0');
}

export function clearAuth() {
  localStorage.removeItem('access_token');
  localStorage.removeItem('refresh_token');
  localStorage.removeItem('user');
  sessionStorage.removeItem('access_token');
  sessionStorage.removeItem('refresh_token');
  sessionStorage.removeItem('user');
}

function resolveToken(): string | null {
  return (
    localStorage.getItem('access_token') ||
    sessionStorage.getItem('access_token')
  );
}

async function refreshAccessToken(): Promise<string | null> {
  const refresh =
    localStorage.getItem('refresh_token') ||
    sessionStorage.getItem('refresh_token');
  if (!refresh) return null;

  const res = await fetch(`${API_BASE}/api/auth/token/refresh/`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ refresh }),
  });

  if (!res.ok) {
    clearAuth();
    return null;
  }

  const data = await res.json();
  const storage = localStorage.getItem('auth_remember') === '1' ? localStorage : sessionStorage;
  storage.setItem('access_token', data.access);
  return data.access as string;
}

export async function apiFetch<T>(
  path: string,
  options: RequestInit = {},
): Promise<T> {
  const headers = new Headers(options.headers);
  if (!headers.has('Content-Type') && options.body) {
    headers.set('Content-Type', 'application/json');
  }

  let token = resolveToken();
  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  let res = await fetch(`${API_BASE}${path}`, { ...options, headers });

  if (res.status === 401 && token) {
    token = await refreshAccessToken();
    if (token) {
      headers.set('Authorization', `Bearer ${token}`);
      res = await fetch(`${API_BASE}${path}`, { ...options, headers });
    }
  }

  if (!res.ok) {
    const errBody = await res.json().catch(() => ({}));
    throw new Error(JSON.stringify(errBody) || res.statusText);
  }

  if (res.status === 204) {
    return undefined as T;
  }

  return res.json() as Promise<T>;
}

export async function fetchAllPages<T>(path: string): Promise<T[]> {
  const items: T[] = [];
  let next: string | null = path;

  while (next) {
    const data: PaginatedResponse<T> | T[] = await apiFetch(next);
    if (Array.isArray(data)) {
      return data;
    }
    items.push(...data.results);
    if (data.next) {
      next = data.next.replace(API_BASE, '');
    } else {
      next = null;
    }
  }

  return items;
}

export async function login(
  email: string,
  password: string,
  remember: boolean,
): Promise<LoginResponse> {
  const res = await fetch(`${API_BASE}/api/auth/login/`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });

  if (!res.ok) {
    throw new Error('Invalid credentials');
  }

  const data = (await res.json()) as LoginResponse;
  storeAuth(data, remember);
  return data;
}

export async function logoutApi(): Promise<void> {
  const refresh =
    localStorage.getItem('refresh_token') ||
    sessionStorage.getItem('refresh_token');
  if (refresh) {
    try {
      await apiFetch('/api/auth/logout/', {
        method: 'POST',
        body: JSON.stringify({ refresh }),
      });
    } catch {
      // ignore logout errors
    }
  }
  clearAuth();
}
