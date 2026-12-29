import { useQueryClient } from '@tanstack/react-query';
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { api, setSignedOutHandler, token } from './api';
import { forgetPush } from './push';
import type { Session, User } from './types';

const USER_KEY = 'zoheret.user';

interface Auth {
  user: User | null;
  signIn: (session: Session) => void;
  signOut: () => Promise<void>;
  setUser: (user: User) => void;
}
const AuthContext = createContext<Auth | null>(null);
export const useAuth = () => useContext(AuthContext)!;

function savedUser(): User | null {
  try {
    return token.get() ? JSON.parse(localStorage.getItem(USER_KEY) ?? 'null') : null;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setState] = useState<User | null>(savedUser);
  const queries = useQueryClient();

  const setUser = useCallback((next: User) => {
    localStorage.setItem(USER_KEY, JSON.stringify(next));
    setState(next);
  }, []);
  const clear = useCallback(() => {
    token.clear();
    localStorage.removeItem(USER_KEY);
    setState(null);
    queries.clear();
  }, [queries]);

  const signIn = useCallback((session: Session) => {
    queries.clear();
    token.set(session.token);
    setUser(session.user);
  }, [queries, setUser]);
  const signOut = useCallback(async () => {
    // Otherwise the next person on this device would get this account's notifications
    await forgetPush().catch(() => {});
    clear();
  }, [clear]);

  useEffect(() => setSignedOutHandler(clear), [clear]);
  useEffect(() => {
    if (token.get()) api.me().then(setUser).catch(() => { /* offline: keep the saved user; 401 signs out by itself */ });
  }, [setUser]);

  const value = useMemo(() => ({ user, signIn, signOut, setUser }), [user, signIn, signOut, setUser]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
