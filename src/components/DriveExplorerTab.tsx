import { useEffect, useState } from 'react';
import type { User } from 'firebase/auth';
import { Loader2 } from 'lucide-react';
import {
  clearAccessToken,
  googleSignIn,
  initAuth,
  logout,
} from '../services/auth';
import { SignedOutLanding } from './SignedOutLanding';
import { AuthenticatedWorkspace } from './AuthenticatedWorkspace';

export function DriveExplorerTab() {
  const [isCheckingAuth, setIsCheckingAuth] = useState(true);
  const [needsAuth, setNeedsAuth] = useState(true);
  const [token, setToken] = useState<string | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [authNotice, setAuthNotice] = useState<string | null>(null);
  const [initialFolderId, setInitialFolderId] = useState<string | null>(null);

  useEffect(() => {
    const unsubscribe = initAuth(
      (signedInUser, accessToken) => {
        setUser(signedInUser);
        setToken(accessToken);
        setNeedsAuth(false);
        setIsCheckingAuth(false);
      },
      () => {
        setUser(null);
        setToken(null);
        setNeedsAuth(true);
        setIsCheckingAuth(false);
      }
    );
    return unsubscribe;
  }, []);

  const handleLogin = async (folderId?: string) => {
    setIsLoggingIn(true);
    setAuthNotice(null);
    if (folderId) {
      setInitialFolderId(folderId);
    } else {
      setInitialFolderId(null);
    }

    try {
      const result = await googleSignIn();
      setToken(result.accessToken);
      setUser(result.user);
      setNeedsAuth(false);
    } catch (error: unknown) {
      console.error('Google sign-in failed:', error);
      const code =
        typeof error === 'object' && error !== null && 'code' in error
          ? String((error as { code?: string }).code)
          : '';
      if (code === 'auth/popup-blocked') {
        setAuthNotice(
          'Your browser blocked the Google sign-in pop-up. Please allow pop-ups for this site and try again.'
        );
      } else if (code === 'auth/popup-closed-by-user') {
        setAuthNotice(
          'Sign-in was cancelled before completion. Click Sign in with Google when ready.'
        );
      } else {
        setAuthNotice(
          'Unable to complete Google sign-in. Please allow pop-ups and try again.'
        );
      }
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    setUser(null);
    setToken(null);
    setInitialFolderId(null);
    setAuthNotice(null);
    setNeedsAuth(true);
  };

  const handleSessionExpired = (message: string) => {
    clearAccessToken();
    setToken(null);
    setAuthNotice(message);
    setNeedsAuth(true);
  };

  if (isCheckingAuth) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center p-6">
        <div className="flex items-center gap-3 text-sm text-slate-600">
          <Loader2
            className="h-4 w-4 animate-spin text-blue-600"
            aria-hidden="true"
          />
          <span>Checking Google Drive connection...</span>
        </div>
      </div>
    );
  }

  if (needsAuth || !user || !token) {
    return (
      <SignedOutLanding
        onSignIn={handleLogin}
        isSigningIn={isLoggingIn}
        notice={authNotice}
      />
    );
  }

  return (
    <AuthenticatedWorkspace
      user={user}
      token={token}
      initialFolderId={initialFolderId}
      onLogout={handleLogout}
      onSessionExpired={handleSessionExpired}
    />
  );
}
