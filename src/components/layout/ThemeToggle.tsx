"use client";

import { Moon, Sun } from "lucide-react";

function toggleTheme() {
  const root = document.documentElement;
  const theme = root.dataset.theme === "dark" ? "light" : "dark";

  root.dataset.theme = theme;

  try {
    localStorage.setItem("theme", theme);
  } catch {}
}

export function ThemeToggle() {
  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label="Toggle dark mode"
      className="cursor-pointer text-muted hover:text-ink"
    >
      <Moon size={15} strokeWidth={1.5} className="dark:hidden" />
      <Sun size={15} strokeWidth={1.5} className="hidden dark:block" />
    </button>
  );
}
