import { useState } from "react";
import { Navigate, Route, Routes, useLocation } from "react-router";
import "./App.css";
import { useAuthSession } from "./features/auth/useAuthSession";
import Dashboard from "./pages/Dashboard";
import Home from "./pages/Home";
import Login from "./pages/Login";

function App() {
  const { user, initializationFailed, pending, login, logout } = useAuthSession();
  const { key: locationKey } = useLocation();
  const [signedOutLocation, setSignedOutLocation] = useState<string | null>(null);

  if (initializationFailed) {
    return (
      <main className="home-main">
        <p role="alert">Could not initialize authentication. Check the app configuration and reload.</p>
      </main>
    );
  }

  if (user === undefined || (user === null && pending === "logout")) {
    return (
      <main className="home-main">
        <p role="status">{pending === "logout" ? "Signing out…" : "Checking your sign-in status…"}</p>
      </main>
    );
  }

  // Only the history entry where sign-out succeeded redirects to Home.
  const signedOutTarget = signedOutLocation === locationKey ? "/" : "/login";

  return (
    <Routes>
      <Route path="/" element={user ? <Navigate to="/dashboard" replace /> : <Home />} />
      <Route
        path="/login"
        element={user ? <Navigate to="/dashboard" replace /> : <Login onLogin={login} pending={pending !== null} />}
      />
      <Route
        path="/dashboard"
        element={user ? (
          <Dashboard
            user={user}
            onLogout={() => logout(() => setSignedOutLocation(locationKey))}
            pending={pending !== null}
          />
        ) : <Navigate to={signedOutTarget} replace />}
      />
      <Route path="*" element={<Navigate to={user ? "/dashboard" : "/"} replace />} />
    </Routes>
  );
}

export default App;
