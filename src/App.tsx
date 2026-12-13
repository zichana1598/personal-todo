import "./App.css";
import { useAuthSession } from "./features/auth/useAuthSession";
import Dashboard from "./pages/Dashboard";
import Home from "./pages/Home";

function App() {
  const { user, initializationFailed, pending, error, login, logout } = useAuthSession();

  if (initializationFailed) {
    return (
      <main className="home-main">
        <p role="alert">Could not initialize authentication. Check the app configuration and reload.</p>
      </main>
    );
  }

  if (user === undefined) {
    return (
      <main className="home-main">
        <p role="status">Checking your sign-in status…</p>
      </main>
    );
  }

  if (user) {
    return <Dashboard user={user} onLogout={logout} pending={pending} error={error} />;
  }

  return <Home onLogin={login} pending={pending} error={error} />;
}

export default App;
