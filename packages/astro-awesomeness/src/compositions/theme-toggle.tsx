import { Moon, Sun } from "lucide-react";
import { useEffect, useSyncExternalStore } from "react";

import { Button } from "../components/button";
import {
  applyColorScheme,
  colorSchemeMediaQuery,
  colorSchemeStorageKey,
  resolveColorScheme,
  type ResolvedColorScheme,
} from "../lib/color-scheme";

const getStoredTheme = (): string | null => window.localStorage.getItem(colorSchemeStorageKey);

const storedThemeListeners = new Set<() => void>();

const subscribeStoredTheme = (callback: () => void) => {
  storedThemeListeners.add(callback);
  window.addEventListener("storage", callback);

  return () => {
    storedThemeListeners.delete(callback);
    window.removeEventListener("storage", callback);
  };
};

const setStoredTheme = (next: ResolvedColorScheme) => {
  window.localStorage.setItem(colorSchemeStorageKey, next);

  for (const listener of storedThemeListeners) {
    listener();
  }
};

const getPrefersDark = (): boolean => window.matchMedia(colorSchemeMediaQuery).matches;

const subscribePrefersDark = (callback: () => void) => {
  const media = window.matchMedia(colorSchemeMediaQuery);
  media.addEventListener("change", callback);

  return () => {
    media.removeEventListener("change", callback);
  };
};

const applyWithoutTransitions = (scheme: ResolvedColorScheme) => {
  const style = document.createElement("style");
  style.textContent = "*,*::before,*::after{transition:none!important}";
  document.head.append(style);
  applyColorScheme(scheme);
  void document.body.offsetHeight;
  style.remove();
};

type Props = {
  ariaLabel?: string;
};

const subscribeHydration = () => () => {};
const getHydratedSnapshot = () => true;
const getServerHydratedSnapshot = () => false;

const ThemeToggle = ({ ariaLabel = "Dark mode" }: Props) => {
  const isHydrated = useSyncExternalStore(
    subscribeHydration,
    getHydratedSnapshot,
    getServerHydratedSnapshot,
  );

  const prefersDark = useSyncExternalStore(subscribePrefersDark, getPrefersDark, () => false);
  const override = useSyncExternalStore(subscribeStoredTheme, getStoredTheme, () => null);
  const theme = resolveColorScheme(override, prefersDark);

  useEffect(() => {
    if (isHydrated) {
      applyWithoutTransitions(theme);
    }
  }, [isHydrated, theme]);

  const handleToggleTheme = () => {
    const next = theme === "dark" ? "light" : "dark";
    setStoredTheme(next);
  };

  return (
    <Button
      aria-label={ariaLabel}
      aria-pressed={isHydrated ? theme === "dark" : undefined}
      disabled={!isHydrated}
      onClick={handleToggleTheme}
      size="icon"
      variant="ghost"
    >
      {theme === "dark" ? <Sun /> : <Moon />}
    </Button>
  );
};

export { ThemeToggle };
