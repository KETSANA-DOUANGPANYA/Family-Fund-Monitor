import { useCallback, useState } from "react";

export interface AdminSession {
  username: string;
  password: string;
}

const STORAGE_KEY = "fund-monitor-admin-session";

function readStoredSession(): AdminSession | null {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as AdminSession) : null;
  } catch {
    return null;
  }
}

export function useAdminAuth() {
  const [session, setSession] = useState<AdminSession | null>(readStoredSession);

  const signIn = useCallback((next: AdminSession) => {
    setSession(next);
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  }, []);

  const signOut = useCallback(() => {
    setSession(null);
    sessionStorage.removeItem(STORAGE_KEY);
  }, []);

  return { session, signIn, signOut };
}
