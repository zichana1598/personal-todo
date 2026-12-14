import ThemeToggle from "../components/ThemeToggle";
import { useState } from "react";
import { Link } from "react-router";
import type { AuthFeedback } from "../features/auth/useAuthSession";

type LoginProps = {
  onLogin: () => Promise<AuthFeedback | null>;
  pending: boolean;
};

export default function Login({ onLogin, pending }: LoginProps) {
  const [feedback, setFeedback] = useState<AuthFeedback | null>(null);

  async function handleLogin() {
    setFeedback(null);
    setFeedback(await onLogin());
  }

  return (
    <>
      <header className="home-header">
        <h1>Personal Todo</h1>
        <div className="header-actions">
          <Link to="/" className="login-back">Back to Home</Link>
          <ThemeToggle />
        </div>
      </header>
      <main className="home-main login-main">
        <section className="login-card" aria-labelledby="login-title">
          <h2 id="login-title">Log in</h2>
          <p>Use your Google account to access your to-dos and saved articles.</p>
          <button
            type="button"
            className="home-login login-submit"
            onClick={handleLogin}
            disabled={pending}
            aria-describedby="login-status login-error"
          >
            Continue with Google
          </button>
          <div className="login-feedback">
            <p id="login-status" role="status">
              {pending ? "Signing in…" : feedback?.kind === "canceled" ? feedback.message : null}
            </p>
            <p id="login-error" role="alert">
              {feedback?.kind === "error" ? feedback.message : null}
            </p>
          </div>
        </section>
      </main>
    </>
  );
}
