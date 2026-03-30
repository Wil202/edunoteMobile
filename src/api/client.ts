import { Alert } from 'react-native';
import { Storage } from '../utils/storage';
import { Config } from '../config';

// ── Auth logout callback (set by AuthContext) ─────────────────────────────────
let _onUnauthorized: (() => void) | null = null;

export function setOnUnauthorized(cb: () => void) {
  _onUnauthorized = cb;
}

// ── Core request function ─────────────────────────────────────────────────────
async function apiRequest<T>(
  endpoint: string,
  options: RequestInit & { requiresAuth?: boolean; silent?: boolean } = {},
): Promise<T> {
  const { requiresAuth = true, silent = false, ...fetchOptions } = options;

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    Accept: 'application/ld+json',
    ...(options.headers as Record<string, string>),
  };

  if (requiresAuth) {
    const token = await Storage.getToken();
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }
  }

  let response: Response;
  try {
    response = await fetch(`${Config.API_BASE_URL}${endpoint}`, {
      ...fetchOptions,
      headers,
    });
  } catch (networkError) {
    const msg = 'Impossible de contacter le serveur. Vérifiez votre connexion réseau.';
    if (!silent) Alert.alert('Erreur réseau', msg);
    throw new Error(msg);
  }

  // ── 401 Unauthorized → force logout ──────────────────────────────────────
  if (response.status === 401 && requiresAuth) {
    await Storage.clear();
    _onUnauthorized?.();
    const msg = 'Votre session a expiré. Veuillez vous reconnecter.';
    if (!silent) Alert.alert('Session expirée', msg);
    throw new Error(msg);
  }

  // ── Other errors ─────────────────────────────────────────────────────────
  if (!response.ok) {
    let message = `Erreur ${response.status}`;
    try {
      const err = await response.json();
      message = err.message || err['hydra:description'] || message;
    } catch {}
    if (!silent) Alert.alert('Erreur', message);
    throw new Error(message);
  }

  const text = await response.text();
  if (!text) return {} as T;
  return JSON.parse(text);
}

// ── Login (no auth required) ──────────────────────────────────────────────────
export async function loginRequest(
  email: string,
  password: string,
): Promise<{ token: string }> {
  return apiRequest('/api/login_check', {
    method: 'POST',
    body: JSON.stringify({ username: email, password }),
    requiresAuth: false,
    silent: true, // LoginScreen handles its own errors
  });
}

// ── Public API helper ─────────────────────────────────────────────────────────
export const API = {
  get: <T>(endpoint: string) => apiRequest<T>(endpoint, { method: 'GET' }),

  post: <T>(endpoint: string, body: object) =>
    apiRequest<T>(endpoint, { method: 'POST', body: JSON.stringify(body) }),

  put: <T>(endpoint: string, body: object) =>
    apiRequest<T>(endpoint, { method: 'PUT', body: JSON.stringify(body) }),

  patch: <T>(endpoint: string, body: object) =>
    apiRequest<T>(endpoint, {
      method: 'PATCH',
      body: JSON.stringify(body),
      headers: { 'Content-Type': 'application/merge-patch+json' },
    }),

  delete: (endpoint: string) =>
    apiRequest<void>(endpoint, { method: 'DELETE' }),
};
