import { useQueryClient } from '@tanstack/react-query';
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { api, setSignedOutHandler, token } from './api';
import { forgetPush } from './push';
import type { Session, User } from './types';

const USER_KEY = 'zoheret.user';
const LAST_USER_KEY = 'zoheret.lastUser';

/** Someone has signed in on this device, so the next person here is most likely registered. */
export const signedInBefore = () => localStorage.getItem(LAST_USER_KEY) !== null;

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
    return token.get() ? JSON.parse(sessionStorage.getItem(USER_KEY) ?? 'null') : null;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setState] = useState<User | null>(savedUser);
  const queries = useQueryClient();

  const setUser = useCallback((next: User) => {
    sessionStorage.setItem(USER_KEY, JSON.stringify(next));
    setState(next);
  }, []);
  const clear = useCallback(() => {
    token.clear();
    sessionStorage.removeItem(USER_KEY);
    setState(null);
    queries.clear();
  }, [queries]);

  const signIn = useCallback((session: Session) => {
    queries.clear();
    token.set(session.token);
    // Notifications keep coming while the app is closed, but not for someone else who used this device before
    const last = localStorage.getItem(LAST_USER_KEY);
    if (last && last !== session.user.id) void forgetPush().catch(() => {});
    localStorage.setItem(LAST_USER_KEY, session.user.id);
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
