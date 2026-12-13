import {
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type User,
} from "firebase/auth";
import { FirebaseError } from "firebase/app";
import { useEffect, useRef, useState } from "react";
import { getFirebaseAuth } from "../../firebase";

function loginError(error: unknown): string {
  if (error instanceof FirebaseError) {
    switch (error.code) {
      case "auth/popup-closed-by-user":
      case "auth/cancelled-popup-request":
        return "Sign-in was canceled. You can try again.";
      case "auth/popup-blocked":
        return "Allow pop-ups for this site and try again.";
      case "auth/network-request-failed":
        return "Could not reach the sign-in service. Check your connection and try again.";
      case "auth/unauthorized-domain":
        return "Google sign-in is not enabled for this site.";
    }
  }
  return "Could not sign in with Google. Try again.";
}

export function useAuthSession() {
  const [user, setUser] = useState<User | null | undefined>(undefined);
  const [initializationFailed, setInitializationFailed] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const inFlight = useRef(false);

  useEffect(() => {
    // The first observer result distinguishes a restored session from a signed-out user.
    let active = true;
    const onInitializationError = () => {
      if (active) setInitializationFailed(true);
    };
    let unsubscribe: (() => void) | undefined;
    try {
      unsubscribe = onAuthStateChanged(getFirebaseAuth(), setUser, onInitializationError);
    } catch {
      // Missing Firebase configuration must not prevent React from rendering an error.
      queueMicrotask(onInitializationError);
    }
    return () => {
      active = false;
      unsubscribe?.();
    };
  }, []);

  async function runAuthRequest(request: () => Promise<unknown>, toMessage: (error: unknown) => string) {
    // The ref also blocks duplicate events before React renders the disabled button.
    if (inFlight.current) return;
    inFlight.current = true;
    setPending(true);
    setError(null);
    try {
      await request();
    } catch (error) {
      setError(toMessage(error));
    } finally {
      inFlight.current = false;
      setPending(false);
    }
  }

  return {
    user,
    initializationFailed,
    pending,
    error,
    login: () => runAuthRequest(
      () => signInWithPopup(getFirebaseAuth(), new GoogleAuthProvider()),
      loginError,
    ),
    logout: () => runAuthRequest(
      () => signOut(getFirebaseAuth()),
      () => "Could not log out. Try again.",
    ),
  };
}
