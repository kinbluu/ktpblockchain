import { createContext, createSignal, onSettled, useContext, type ParentProps } from 'solid-js';
import { API_URL } from './api';

export type AuthUser = {
  id: string;
  name: string;
  email: string;
  image?: string | null;
  role?: string | null;
  emailVerified?: boolean;
  username?: string;
};
export type AuthSession = { user: AuthUser; session: { id: string } };
export type UserSession = AuthSession | null;

async function authRequest<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${API_URL}/api/auth${path}`, {
    credentials: 'include',
    ...init,
    headers: { 'Content-Type': 'application/json', ...init?.headers },
  });
  const body = await res.json().catch(() => null);
  if (!res.ok || body?.error) {
    throw new Error(body?.error?.message ?? body?.message ?? `Request failed (${res.status})`);
  }
  return body as T;
}

export const authClient = {
  getSession: () => authRequest<AuthSession | null>('/get-session'),
  isUsernameAvailable: (username: string) =>
    authRequest<{ available: boolean }>(
      `/is-username-available?username=${encodeURIComponent(username)}`,
    ),
  signUp: {
    email: (data: { email: string; password: string; name: string; username: string }) =>
      authRequest<{ user: AuthUser }>('/sign-up/email', {
        method: 'POST',
        body: JSON.stringify(data),
      }),
  },
  signIn: {
    email: (data: { email: string; password: string }) =>
      authRequest<{ user: AuthUser }>('/sign-in/email', {
        method: 'POST',
        body: JSON.stringify(data),
      }),
    username: (data: { username: string; password: string }) =>
      authRequest<{ user: AuthUser }>('/sign-in/username', {
        method: 'POST',
        body: JSON.stringify(data),
      }),
  },
  signOut: () => authRequest<unknown>('/sign-out', { method: 'POST' }),
  updateUser: (data: { name?: string; image?: string }) =>
    authRequest<unknown>('/update-user', { method: 'POST', body: JSON.stringify(data) }),
  changePassword: (data: {
    currentPassword: string;
    newPassword: string;
    revokeOtherSessions?: boolean;
  }) => authRequest<unknown>('/change-password', { method: 'POST', body: JSON.stringify(data) }),
  listSessions: () => authRequest<SessionInfo[]>('/list-sessions'),
  revokeSession: (token: string) =>
    authRequest<unknown>('/revoke-session', { method: 'POST', body: JSON.stringify({ token }) }),
};

export type SessionInfo = {
  id: string;
  createdAt: string;
  updatedAt: string;
  userAgent?: string;
  ipAddress?: string;
  token?: string;
  isCurrent?: boolean;
};

type AuthContextValue = {
  session: () => UserSession | undefined;
  refresh: () => Promise<void>;
  setSession: (s: UserSession) => void;
};

const AuthContext = createContext<AuthContextValue>();

export function AuthProvider(props: ParentProps) {
  const [session, setSession] = createSignal<UserSession | undefined>(undefined);

  const refresh = async () => {
    try {
      setSession(await authClient.getSession());
    } catch {
      setSession(null);
    }
  };

  onSettled(() => {
    void refresh();
  });

  return <AuthContext value={{ session, refresh, setSession }}>{props.children}</AuthContext>;
}

export function useAuth() {
  return useContext(AuthContext);
}

export function isAdmin(role: string | null | undefined) {
  const normalizedRole = role?.toLowerCase()?.trim();
  return normalizedRole === 'admin' || normalizedRole === 'super_admin';
}

export function isAuthenticated(user: { user: { id: string } } | null | undefined) {
  return !!user?.user?.id;
}
