import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  fetchAuthSession,
  logoutInvestigator,
  type InvestigatorAccount,
} from '../api/auth';

const GUEST_STORAGE_KEY = 'ua_guest_session_active';

interface AuthContextValue {
  investigator: InvestigatorAccount | null;
  isGuest: boolean;
  authReady: boolean;
  setAuthenticatedUser: (user: InvestigatorAccount) => void;
  continueAsGuest: () => void;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [investigator, setInvestigator] = useState<InvestigatorAccount | null>(null);
  const [isGuest, setIsGuest] = useState<boolean>(() => {
    try {
      return window.sessionStorage.getItem(GUEST_STORAGE_KEY) === 'true';
    } catch {
      return false;
    }
  });
  const [authReady, setAuthReady] = useState(false);

  useEffect(() => {
    let active = true;
    void fetchAuthSession().then((user) => {
      if (!active) return;
      if (user) {
        setInvestigator(user);
        setIsGuest(false);
        try {
          window.sessionStorage.removeItem(GUEST_STORAGE_KEY);
        } catch {
          // Ignore storage error
        }
      }
      setAuthReady(true);
    });
    return () => {
      active = false;
    };
  }, []);

  const setAuthenticatedUser = useCallback((user: InvestigatorAccount) => {
    setInvestigator(user);
    setIsGuest(false);
    try {
      window.sessionStorage.removeItem(GUEST_STORAGE_KEY);
    } catch {
      // Ignore storage error
    }
  }, []);

  const continueAsGuest = useCallback(() => {
    setInvestigator(null);
    setIsGuest(true);
    try {
      window.sessionStorage.setItem(GUEST_STORAGE_KEY, 'true');
    } catch {
      // Ignore storage error
    }
  }, []);

  const signOut = useCallback(async () => {
    await logoutInvestigator();
    setInvestigator(null);
    setIsGuest(false);
    try {
      window.sessionStorage.removeItem(GUEST_STORAGE_KEY);
    } catch {
      // Ignore storage error
    }
  }, []);

  return (
    <AuthContext.Provider
      value={{
        investigator,
        isGuest,
        authReady,
        setAuthenticatedUser,
        continueAsGuest,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}
