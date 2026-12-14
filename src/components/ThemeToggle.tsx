import { useSyncExternalStore } from "react";
import { currentTheme, setTheme, subscribeToTheme } from "./theme";

export default function ThemeToggle() {
  const theme = useSyncExternalStore(subscribeToTheme, currentTheme);
  const next = theme === "dark" ? "light" : "dark";
  const label = `Switch to ${next} mode`;

  return (
    <button type="button" className="app-button icon-button theme-toggle" aria-label={label}
      title={label} onClick={() => setTheme(next)}>
      <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none"
        stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        {theme === "dark" ? (
          <>
            <circle cx="12" cy="12" r="4" />
            <path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M19 5l-1.5 1.5m-11 11L5 19" />
          </>
        ) : <path d="M20.5 15.5A8 8 0 0 1 8.5 3.5 8.5 8.5 0 1 0 20.5 15.5Z" />}
      </svg>
    </button>
  );
}
