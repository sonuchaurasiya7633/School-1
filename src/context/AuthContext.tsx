'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { IUser } from '@/types';
import { authFetch, cachedFetch, clearApiCache, getAuthToken } from '@/lib/api';

const USER_SNAPSHOT_KEY = 'sps_user_snapshot_v1';

interface AuthContextType {
  user: IUser | null;
  loading: boolean;
  login: (
    identifier: string,
    password: string,
    requiredRole?: 'admin' | 'teacher' | 'student'
  ) => Promise<{ success: boolean; message?: string; user?: IUser }>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  loading: true,
  login: async () => ({ success: false }),
  logout: async () => {},
  refreshUser: async () => {},
});

// Auto-enhance window.fetch in the browser to attach auth, deduplicate GETs, and auto-clear cache on writes
if (typeof window !== 'undefined' && !(window as any).__sps_fetch_enhanced) {
  (window as any).__sps_fetch_enhanced = true;
  const originalFetch = window.fetch.bind(window);
  (window as any).__sps_raw_fetch = originalFetch;

  window.fetch = async function (input: RequestInfo | URL, init?: RequestInit) {
    try {
      const urlString =
        typeof input === 'string'
          ? input
          : input instanceof URL
          ? input.toString()
          : (input as Request).url;

      if (urlString.startsWith('/api/')) {
        const nextInit: RequestInit = init ? { ...init } : {};

        if (!urlString.startsWith('/api/auth/login')) {
          const token = getAuthToken();
          if (token) {
            const headers = new Headers(nextInit.headers || {});
            if (!headers.has('Authorization')) {
              headers.set('Authorization', `Bearer ${token}`);
            }
            if (!headers.has('x-auth-token')) {
              headers.set('x-auth-token', token);
            }
            nextInit.headers = headers;
            if (!nextInit.credentials) {
              nextInit.credentials = 'include';
            }
          }
        }

        return cachedFetch(originalFetch, urlString, nextInit);
      }
    } catch {
      // Fallback cleanly to original fetch
    }
    return originalFetch(input, init);
  };
}

function readCachedUserSnapshot(): IUser | null {
  if (typeof window === 'undefined') return null;
  try {
    if (!getAuthToken()) return null;
    const raw = sessionStorage.getItem(USER_SNAPSHOT_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as IUser;
  } catch {
    return null;
  }
}

function writeCachedUserSnapshot(user: IUser | null) {
  if (typeof window === 'undefined') return;
  try {
    if (user) {
      sessionStorage.setItem(USER_SNAPSHOT_KEY, JSON.stringify(user));
    } else {
      sessionStorage.removeItem(USER_SNAPSHOT_KEY);
    }
  } catch {}
}

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<IUser | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const router = useRouter();

  const refreshUser = async (silent = false) => {
    try {
      const res = await authFetch('/api/auth/me', {}, !silent);
      if (res.ok) {
        const data = await res.json();
        if (data.success && data.user) {
          setUser(data.user);
          writeCachedUserSnapshot(data.user);
          if (data.token && typeof window !== 'undefined') {
            try {
              localStorage.setItem('sps_token', data.token);
              document.cookie = `token=${data.token}; path=/; max-age=604800; SameSite=Lax`;
            } catch {}
          }
        } else {
          setUser(null);
          writeCachedUserSnapshot(null);
        }
      } else {
        setUser(null);
        writeCachedUserSnapshot(null);
      }
    } catch {
      if (!silent) {
        setUser(null);
        writeCachedUserSnapshot(null);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const pathname = typeof window !== 'undefined' ? window.location.pathname : '';
    const isPortalRoute =
      pathname.startsWith('/admin') ||
      pathname.startsWith('/teacher') ||
      pathname.startsWith('/student');

    // Instant hydration from sessionStorage if token is present, then silent background verify
    const snapshot = readCachedUserSnapshot();
    if (snapshot) {
      setUser(snapshot);
      setLoading(false);
      refreshUser(true);
    } else if (!getAuthToken() && !isPortalRoute) {
      // Unauthenticated visitor on public marketing pages: avoid wasted /api/auth/me round-trip
      setLoading(false);
    } else {
      refreshUser(false);
    }
  }, []);

  const login = async (
    identifier: string,
    password: string,
    requiredRole?: 'admin' | 'teacher' | 'student'
  ) => {
    try {
      clearApiCache();
      const rawFetch = (window as any).__sps_raw_fetch || fetch;
      const res = await rawFetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ identifier, password, requiredRole }),
      });

      const data = await res.json();
      if (data.success && data.user) {
        if (requiredRole && data.user.role !== requiredRole) {
          return {
            success: false,
            message: `Access Denied. This login is strictly for ${requiredRole} accounts.`,
          };
        }

        setUser(data.user);
        writeCachedUserSnapshot(data.user);
        if (data.token && typeof window !== 'undefined') {
          try {
            localStorage.setItem('sps_token', data.token);
            document.cookie = `token=${data.token}; path=/; max-age=604800; SameSite=Lax`;
          } catch {}
        }

        if (data.user.role === 'admin') {
          router.push('/admin/dashboard');
        } else if (data.user.role === 'teacher') {
          router.push('/teacher/dashboard');
        } else if (data.user.role === 'student') {
          router.push('/student/dashboard');
        }
        return { success: true, user: data.user };
      } else {
        return { success: false, message: data.message || 'Login failed.' };
      }
    } catch (err: any) {
      return { success: false, message: err.message || 'Network error occurred.' };
    }
  };

  const logout = async () => {
    const currentRole = user?.role;
    try {
      await authFetch('/api/auth/logout', { method: 'POST' }, true);
    } catch (err) {
      console.error(err);
    } finally {
      clearApiCache();
      writeCachedUserSnapshot(null);
      if (typeof window !== 'undefined') {
        try {
          localStorage.removeItem('sps_token');
          document.cookie = 'token=; path=/; max-age=0; SameSite=Lax';
          if ('serviceWorker' in navigator && navigator.serviceWorker.controller) {
            navigator.serviceWorker.controller.postMessage({ type: 'CLEAR_RUNTIME_CACHE' });
          }
        } catch {}
      }
      setUser(null);
      if (currentRole === 'teacher') {
        router.push('/teacher/login');
      } else if (currentRole === 'admin') {
        router.push('/admin/login');
      } else {
        router.push('/login');
      }
    }
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, logout, refreshUser: () => refreshUser(false) }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
