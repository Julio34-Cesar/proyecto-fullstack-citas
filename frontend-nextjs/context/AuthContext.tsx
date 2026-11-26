'use client';
import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { api } from '@/services/api';

export interface User {
  id: string;
  name: string;
  email: string;
  role: string;
}

interface AuthCtx {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  logout: () => void;
}

const Ctx = createContext<AuthCtx>({} as AuthCtx);
export const useAuth = () => useContext(Ctx);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    try {
      const raw = localStorage.getItem('user');
      const token = localStorage.getItem('token');
      if (raw && token) setUser(JSON.parse(raw));
    } catch {
      setUser(null);
    }
    setLoading(false);
  }, []);

  function save(res: { token: string; user: User }) {
    if (res.user.role === 'admin') {
      throw new Error('Los administradores deben usar el panel administrativo');
    }
    localStorage.setItem('token', res.token);
    localStorage.setItem('user', JSON.stringify(res.user));
    setUser(res.user);
  }

  async function login(email: string, password: string) {
    const res = await api('/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) });
    save(res);
  }

  async function register(name: string, email: string, password: string) {
    const res = await api('/auth/register', { method: 'POST', body: JSON.stringify({ name, email, password }) });
    save(res);
  }

  function logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
    window.location.href = '/login';
  }

  return <Ctx.Provider value={{ user, loading, login, register, logout }}>{children}</Ctx.Provider>;
}