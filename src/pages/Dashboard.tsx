import type { User } from "firebase/auth";

type DashboardProps = {
  user: Pick<User, "displayName" | "email">;
  onLogout: () => void;
  pending: boolean;
  error: string | null;
};

export default function Dashboard({ user, onLogout, pending, error }: DashboardProps) {
  return (
    <>
      <header className="home-header">
        <h1>Personal Todo</h1>
        <button type="button" className="home-login" onClick={onLogout} disabled={pending}>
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
        {error && <p role="alert">{error}</p>}
      </main>
    </>
  );
}
