import React, { createContext, useContext, useState, useEffect } from 'react';
import { api, setAuthToken, removeAuthToken, getAuthToken } from '../services/api';
import { RoleType } from '@eduflow/shared-types';

export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: RoleType;
  phone?: string;
  avatarUrl?: string;
  schoolId: string;
  schoolName: string;
  currency: string;
  permissions: string[];
  linkedStudentId?: string | null;
  linkedTeacherId?: string | null;
}

interface AuthContextType {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  switchDemoRole: (role: RoleType) => Promise<void>;
  logout: () => void;
  hasRole: (...roles: RoleType[]) => boolean;
  hasPermission: (perm: string) => boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(getAuthToken());
  const [isLoading, setIsLoading] = useState<boolean>(true);

  const initAuth = async () => {
    try {
      const storedToken = getAuthToken();
      if (storedToken) {
        const userData = await api.get<User>('/auth/me');
        setUser(userData);
      } else {
        // Auto sign-in to demo Admin account for instant local preview
        const res = await api.post<{ token: string; user: User }>('/auth/switch-demo', { role: 'ADMIN' });
        setAuthToken(res.token);
        setToken(res.token);
        setUser(res.user);
      }
    } catch (err) {
      console.warn('Auth auto-init falling back to switch-demo ADMIN');
      try {
        const res = await api.post<{ token: string; user: User }>('/auth/switch-demo', { role: 'ADMIN' });
        setAuthToken(res.token);
        setToken(res.token);
        setUser(res.user);
      } catch (e) {
        removeAuthToken();
        setUser(null);
        setToken(null);
      }
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    initAuth();
  }, []);

  const login = async (email: string, password: string) => {
    setIsLoading(true);
    try {
      const res = await api.post<{ token: string; user: User }>('/auth/login', { email, password });
      setAuthToken(res.token);
      setToken(res.token);
      setUser(res.user);
    } finally {
      setIsLoading(false);
    }
  };

  const switchDemoRole = async (role: RoleType) => {
    setIsLoading(true);
    try {
      const res = await api.post<{ token: string; user: User }>('/auth/switch-demo', { role });
      setAuthToken(res.token);
      setToken(res.token);
      setUser(res.user);
    } finally {
      setIsLoading(false);
    }
  };

  const logout = () => {
    removeAuthToken();
    setToken(null);
    setUser(null);
  };

  const hasRole = (...roles: RoleType[]): boolean => {
    if (!user) return false;
    return roles.includes(user.role);
  };

  const hasPermission = (perm: string): boolean => {
    if (!user) return false;
    if (user.role === 'ADMIN') return true;
    return user.permissions.includes(perm);
  };

  return (
    <AuthContext.Provider value={{ user, token, isLoading, login, switchDemoRole, logout, hasRole, hasPermission }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
