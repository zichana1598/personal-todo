import { lazy, Suspense, useState } from "react";
import type { AuthFeedback } from "../features/auth/useAuthSession";
import type { User } from "firebase/auth";

const NewsWorkspace = lazy(() => import("../features/bookmarks/NewsWorkspace"));
const sections = ["Todo", "News", "Bookmarks"] as const;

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
    <>
      <header className="home-header">
        <h1>Personal Todo</h1>
        <button type="button" className="home-login" onClick={handleLogout} disabled={pending}>
          Log out
        </button>
      </header>
      <main className="home-main">
        <section className="home-intro">
          <h2>Dashboard</h2>
          <p>{user.displayName || "Signed-in user"}</p>
          {user.email && <p className="dashboard-email">{user.email}</p>}
        </section>
        {pending && <p role="status">Signing out…</p>}
        {error && <p role="alert">{error.message}</p>}
        <div className="dashboard-tabs" role="group" aria-label="Dashboard sections">
          {sections.map((item) => <button key={item} className="home-login" type="button"
            aria-pressed={section === item} onClick={() => setSection(item)}>{item}</button>)}
        </div>
        <Suspense fallback={<p role="status">Loading {section}…</p>}>
          {section === "Todo" ? <TodoPanel key={user.uid} uid={user.uid} /> : (
            <NewsWorkspace key={user.uid} uid={user.uid} view={section === "News" ? "news" : "bookmarks"} />
          )}
        </Suspense>
      </main>
    </>
  );
}
