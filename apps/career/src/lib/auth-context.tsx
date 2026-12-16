'use client';

import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { flashToast } from '@applyfields/ui';
import { apiGetWithStatus, apiPost } from './api';

export interface CitizenUser {
  id: string;
  email: string | null;
  full_name?: string;
  phone?: string | null;
  role?: string;
}

interface AuthContextType {
  user: CitizenUser | null;
  loading: boolean;
  isLoggedIn: boolean;
  login: (user: CitizenUser, token?: string) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  loading: true,
  isLoggedIn: false,
  login: async () => {},
  logout: async () => {},
});

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<CitizenUser | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const skipNextAuthEventRef = useRef(false);

  const fetchAndMergeMe = useCallback(async (expectedStored: string | null) => {
    try {
      const res = await apiGetWithStatus<{ user: CitizenUser; profile?: { full_name?: string | null } }>('/me');
      if (res.data && res.data.user) {
        const fullName = res.data.profile?.full_name?.trim() || res.data.user.full_name?.trim();
        const merged: CitizenUser = {
          ...res.data.user,
          ...(fullName ? { full_name: fullName } : {}),
        };
        setUser(merged);
        localStorage.setItem('currentUser', JSON.stringify(merged));
      } else if (res.status === 401) {
        if (localStorage.getItem('currentUser') === expectedStored) {
          localStorage.removeItem('currentUser');
          localStorage.removeItem('accessToken');
          setUser(null);
        }
      }
    } catch {
      if (!localStorage.getItem('currentUser')) setUser(null);
    }
  }, []);

  const syncAuth = useCallback(async () => {
    if (typeof window === 'undefined') return;

    const stored = localStorage.getItem('currentUser');
    if (stored) {
      try {
        const parsed = JSON.parse(stored) as CitizenUser;
        if (parsed && (parsed.id || parsed.email || parsed.phone)) {
          setUser(parsed);
          setLoading(false);
        }
      } catch {}
    }

    try {
      await fetchAndMergeMe(stored);
    } finally {
      setLoading(false);
    }
  }, [fetchAndMergeMe]);

  useEffect(() => {
    queueMicrotask(() => {
      void syncAuth();
    });

    function handleStorage() {
      if (skipNextAuthEventRef.current) {
        skipNextAuthEventRef.current = false;
        return;
      }
      void syncAuth();
    }

    window.addEventListener('storage', handleStorage);
    window.addEventListener('auth-changed', handleStorage);

    return () => {
      window.removeEventListener('storage', handleStorage);
      window.removeEventListener('auth-changed', handleStorage);
    };
  }, [syncAuth]);

  async function logout() {
    try {
      await apiPost('/auth/logout');
    } catch {}
    if (typeof window !== 'undefined') {
      localStorage.removeItem('currentUser');
      localStorage.removeItem('accessToken');
      window.dispatchEvent(new Event('auth-changed'));
    }
    setUser(null);
    flashToast('Logged out successfully.');
  }

  async function login(u: CitizenUser, token?: string) {
    let serialized = '';
    if (typeof window !== 'undefined') {
      serialized = JSON.stringify(u);
      localStorage.setItem('currentUser', serialized);
      if (token) {
        localStorage.setItem('accessToken', token);
      }
      skipNextAuthEventRef.current = true;
      window.dispatchEvent(new Event('auth-changed'));
    }
    setUser(u);
    setLoading(false);
    if (typeof window !== 'undefined') {
      await fetchAndMergeMe(serialized);
    }
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isLoggedIn: !!user,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
