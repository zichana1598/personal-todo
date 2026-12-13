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

export type AuthFeedback = { kind: "canceled" | "error"; message: string };
type AuthAction = "login" | "logout";

function loginError(error: unknown): AuthFeedback {
  const failure = (message: string): AuthFeedback => ({ kind: "error", message });
  if (error instanceof FirebaseError) {
    switch (error.code) {
      case "auth/popup-closed-by-user":
      case "auth/cancelled-popup-request":
        return { kind: "canceled", message: "Sign-in was canceled. You can try again." };
      case "auth/popup-blocked":
        return failure("Allow pop-ups for this site and try again.");
      case "auth/network-request-failed":
        return failure("Could not reach the sign-in service. Check your connection and try again.");
      case "auth/unauthorized-domain":
        return failure("Google sign-in is not enabled for this site.");
    }
  }
  return failure("Could not sign in with Google. Try again.");
}

export function useAuthSession() {
  const [user, setUser] = useState<User | null | undefined>(undefined);
  const [initializationFailed, setInitializationFailed] = useState(false);
  const [pending, setPending] = useState<AuthAction | null>(null);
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

  async function runAuthRequest(
    action: AuthAction,
    request: () => Promise<unknown>,
    toFeedback: (error: unknown) => AuthFeedback,
    onSuccess?: () => void,
  ): Promise<AuthFeedback | null> {
    // Block duplicate events before React renders the disabled button.
    if (inFlight.current) return null;
    inFlight.current = true;
    setPending(action);
    try {
      await request();
      onSuccess?.();
      return null;
    } catch (error) {
      return toFeedback(error);
    } finally {
      inFlight.current = false;
      setPending(null);
    }
  }

  return {
    user,
    initializationFailed,
    pending,
    login: () => runAuthRequest(
      "login",
      () => signInWithPopup(getFirebaseAuth(), new GoogleAuthProvider()),
      loginError,
    ),
    logout: (onSuccess: () => void) => runAuthRequest(
      "logout",
      () => signOut(getFirebaseAuth()),
      () => ({ kind: "error", message: "Could not log out. Try again." }),
      onSuccess,
    ),
  };
}
