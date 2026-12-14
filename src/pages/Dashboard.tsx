import ThemeToggle from "../components/ThemeToggle";
import { lazy, Suspense, useState } from "react";
import type { AuthFeedback } from "../features/auth/useAuthSession";
import type { User } from "firebase/auth";
import ToastProvider from "../components/ToastProvider";

const NewsWorkspace = lazy(() => import("../features/bookmarks/NewsWorkspace"));
const sections = ["Todo", "News"] as const;

const TodoPanel = lazy(() => import("../features/todo/TodoPanel"));

type DashboardProps = {
  user: Pick<User, "displayName" | "email" | "uid">;
  onLogout: () => Promise<AuthFeedback | null>;
  pending: boolean;
};

export default function Dashboard({ user, onLogout, pending }: DashboardProps) {
  const [section, setSection] = useState<(typeof sections)[number]>("Todo");
  const [error, setError] = useState<AuthFeedback | null>(null);

  async function handleLogout() {
    setError(null);
    setError(await onLogout());
  }

  return (
    <ToastProvider key={user.uid}>
      <header className="home-header dashboard-header">
        <h1>Personal Todo</h1>
        <div className="dashboard-account">
          <strong title={user.displayName ?? undefined}>{user.displayName || "Signed-in user"}</strong>
          {user.email && <span title={user.email}>{user.email}</span>}
        </div>
        <div className="header-actions">
          <button type="button" className="app-button" onClick={handleLogout} disabled={pending}>Log out</button>
          <ThemeToggle />
        </div>
      </header>
      <main className="home-main dashboard-main">
        <h2 className="visually-hidden">Dashboard</h2>
        {pending && <p role="status">Signing out…</p>}
        {error && <p role="alert">{error.message}</p>}
        <div className="dashboard-tabs" role="group" aria-label="Dashboard sections">
          {sections.map((item) => <button key={item} className="home-login" type="button"
            aria-pressed={section === item} onClick={() => setSection(item)}>{item}</button>)}
        </div>
        <Suspense fallback={<p role="status">Loading {section}…</p>}>
          {section === "Todo" ? <TodoPanel key={user.uid} uid={user.uid} /> : (
            <NewsWorkspace key={user.uid} uid={user.uid} />
          )}
        </Suspense>
      </main>
    </ToastProvider>
  );
}
