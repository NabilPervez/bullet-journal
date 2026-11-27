import { useEffect, useState } from "react";
import { THEME_KEY } from "../theme";
import { barColor, isThemeId, resolveTheme } from "../lib/themes";

// Night is the default: a journal gets opened last thing at night more often
// than it gets read in direct sun. The choice is remembered per device.
function read() {
  try {
    const stored = localStorage.getItem(THEME_KEY);
    if (isThemeId(stored)) return stored;
  } catch {
    // Storage can be unavailable; the default still works.
  }
  return "night";
}

const darkQuery = () => (typeof window !== "undefined" && window.matchMedia ? window.matchMedia("(prefers-color-scheme: dark)") : null);

export function useTheme() {
  const [theme, setTheme] = useState(read);
  const [prefersDark, setPrefersDark] = useState(() => darkQuery()?.matches ?? true);

  useEffect(() => {
    const q = darkQuery();
    if (!q) return undefined;
    const on = (e) => setPrefersDark(e.matches);
    q.addEventListener("change", on);
    return () => q.removeEventListener("change", on);
  }, []);

  const resolved = resolveTheme(theme, prefersDark);

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", resolved);
    // Keep the installed app's status bar in step with the page.
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", barColor(resolved));
  }, [resolved]);

  useEffect(() => {
    try {
      localStorage.setItem(THEME_KEY, theme);
    } catch {
      // Not being able to remember it is not a reason to fail.
    }
  }, [theme]);

  return { theme, resolved, setTheme };
}
