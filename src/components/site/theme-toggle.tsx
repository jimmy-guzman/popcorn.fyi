import { MoonIcon, SunIcon } from "lucide-react";

import { Button } from "@/components/ui/button";

export const THEME_STORAGE_KEY = "theme";

const toggleTheme = () => {
  const isDark = document.documentElement.classList.toggle("dark");

  try {
    localStorage.setItem(THEME_STORAGE_KEY, isDark ? "dark" : "light");
  } catch {}
};

export const ThemeToggle = () => (
  <Button
    aria-label="Toggle theme"
    className="touch-target"
    onClick={toggleTheme}
    size="icon"
    variant="ghost"
  >
    <SunIcon aria-hidden className="hidden dark:block" />
    <MoonIcon aria-hidden className="dark:hidden" />
  </Button>
);
