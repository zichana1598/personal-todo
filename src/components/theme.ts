export type Theme = "light" | "dark";

const key = "personal-todo-theme";
const preference = "(prefers-color-scheme: dark)";
const updates = new EventTarget();

function readChoice(): Theme | null {
  try {
    const saved = localStorage.getItem(key);
    return saved === "light" || saved === "dark" ? saved : null;
  } catch {
    return null;
  }
}

let choice = readChoice();
const system = matchMedia(preference);

function applyTheme() {
  document.documentElement.dataset.theme = choice ?? (system.matches ? "dark" : "light");
  updates.dispatchEvent(new Event("change"));
}

system.addEventListener("change", applyTheme);
window.addEventListener("storage", (event) => {
  if (event.key !== key && event.key !== null) return;
  choice = readChoice();
  applyTheme();
});
applyTheme();

export function subscribeToTheme(listener: () => void) {
  updates.addEventListener("change", listener);
  return () => updates.removeEventListener("change", listener);
}

export function currentTheme(): Theme {
  return document.documentElement.dataset.theme === "dark" ? "dark" : "light";
}

export function setTheme(theme: Theme) {
  choice = theme;
  try {
    localStorage.setItem(key, theme);
  } catch {
    // The current tab can still change theme when persistence is unavailable.
  }
  applyTheme();
}
