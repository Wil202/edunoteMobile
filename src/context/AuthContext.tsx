import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { Storage } from '../utils/storage';
import { decodeJWT, isTokenExpired } from '../utils/jwt';
import { loginRequest, setOnUnauthorized } from '../api/client';
import { User } from '../types';

interface AuthContextType {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  hasRole: (role: string) => boolean;
  isAdmin: () => boolean;
  isTeacher: () => boolean;
  isStudent: () => boolean;
  isParent: () => boolean;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Force logout — called by API client on 401
  const forceLogout = useCallback(async () => {
    await Storage.clear();
    setToken(null);
    setUser(null);
  }, []);

  // Wire the 401 callback into the API client
  useEffect(() => {
    setOnUnauthorized(forceLogout);
  }, [forceLogout]);

  useEffect(() => {
    loadStoredAuth();
  }, []);

  async function loadStoredAuth() {
    try {
      const storedToken = await Storage.getToken();
      if (storedToken && !isTokenExpired(storedToken)) {
        const storedUser = await Storage.getUser<User>();
        setToken(storedToken);
        setUser(storedUser);
      } else {
        await Storage.clear();
      }
    } catch {
      await Storage.clear();
    } finally {
      setIsLoading(false);
    }
  }

  async function login(email: string, password: string) {
    const response = await loginRequest(email, password);
    const { token: newToken } = response;

    const payload = decodeJWT(newToken);
    const newUser: User = {
      email: payload?.username || email,
      roles: payload?.roles || ['ROLE_USER'],
      firstName: payload?.firstName,
      lastName: payload?.lastName,
    };

    await Storage.setToken(newToken);
    await Storage.setUser(newUser);
    setToken(newToken);
    setUser(newUser);
  }

  async function logout() {
    await Storage.clear();
    setToken(null);
    setUser(null);
  }

  const hasRole = (role: string) => user?.roles?.includes(role) ?? false;
  const isAdmin = () => hasRole('ROLE_ADMIN');
  const isTeacher = () => hasRole('ROLE_TEACHER');
  const isStudent = () => hasRole('ROLE_STUDENT');
  const isParent = () => hasRole('ROLE_PARENT');

  return (
    <AuthContext.Provider
      value={{ user, token, isLoading, isAuthenticated: !!token, login, logout, hasRole, isAdmin, isTeacher, isStudent, isParent }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
