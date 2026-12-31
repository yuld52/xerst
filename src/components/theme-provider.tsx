import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

type ThemeMode = "light" | "dark" | "system";
type ResolvedTheme = "light" | "dark";

export interface ThemeProviderProps {
  children: ReactNode;
  attribute?: "class" | `data-${string}` | Array<"class" | `data-${string}`>;
  defaultTheme?: string;
  enableSystem?: boolean;
  enableColorScheme?: boolean;
  storageKey?: string;
  themes?: string[];
  forcedTheme?: string;
  disableTransitionOnChange?: boolean;
}

export interface UseThemeProps {
  themes: string[];
  forcedTheme?: string;
  setTheme: (value: string | ((prev: string) => string)) => void;
  theme?: string;
  resolvedTheme?: string;
  systemTheme?: ResolvedTheme;
}

const MEDIA_QUERY = "(prefers-color-scheme: dark)";
const DEFAULT_THEMES = ["light", "dark"];

const ThemeContext = createContext<UseThemeProps | undefined>(undefined);

function getSystemTheme(mql?: MediaQueryList | MediaQueryListEvent): ResolvedTheme {
  if (typeof window === "undefined") return "light";
  const media = mql ?? window.matchMedia(MEDIA_QUERY);
  return media.matches ? "dark" : "light";
}

function readStoredTheme(storageKey: string, fallback: string): string {
  if (typeof window === "undefined") return fallback;
  try {
    return window.localStorage.getItem(storageKey) || fallback;
  } catch {
    return fallback;
  }
}

function disableTransitionsTemporarily(): () => void {
  const css = document.createElement("style");
  css.appendChild(
    document.createTextNode(
      "*,*::before,*::after{-webkit-transition:none!important;-moz-transition:none!important;-o-transition:none!important;-ms-transition:none!important;transition:none!important}",
    ),
  );
  document.head.appendChild(css);

  return () => {
    window.getComputedStyle(document.body);
    window.setTimeout(() => {
      document.head.removeChild(css);
    }, 1);
  };
}

export function ThemeProvider({
  children,
  attribute = "class",
  defaultTheme = "system",
  enableSystem = true,
  enableColorScheme = true,
  storageKey = "theme",
  themes = DEFAULT_THEMES,
  forcedTheme,
  disableTransitionOnChange = false,
}: ThemeProviderProps) {
  const parent = useContext(ThemeContext);
  if (parent) {
    return <>{children}</>;
  }

  return (
    <ThemeProviderInner
      attribute={attribute}
      defaultTheme={defaultTheme}
      enableSystem={enableSystem}
      enableColorScheme={enableColorScheme}
      storageKey={storageKey}
      themes={themes}
      forcedTheme={forcedTheme}
      disableTransitionOnChange={disableTransitionOnChange}
    >
      {children}
    </ThemeProviderInner>
  );
}

function ThemeProviderInner({
  children,
  attribute = "class",
  defaultTheme = "system",
  enableSystem = true,
  enableColorScheme = true,
  storageKey = "theme",
  themes = DEFAULT_THEMES,
  forcedTheme,
  disableTransitionOnChange = false,
}: ThemeProviderProps) {
  const [theme, setThemeState] = useState<string>(() => readStoredTheme(storageKey, defaultTheme));
  const [systemTheme, setSystemTheme] = useState<ResolvedTheme>(() => getSystemTheme());

  const applyTheme = useCallback(
    (nextTheme: string) => {
      if (typeof document === "undefined") return;
      const resolved = nextTheme === "system" && enableSystem ? getSystemTheme() : nextTheme;
      const cleanup = disableTransitionOnChange ? disableTransitionsTemporarily() : undefined;
      const root = document.documentElement;
      const attrs = Array.isArray(attribute) ? attribute : [attribute];

      attrs.forEach((attr) => {
        if (attr === "class") {
          root.classList.remove(...themes);
          if (resolved) root.classList.add(resolved);
        } else if (attr.startsWith("data-")) {
          if (resolved) root.setAttribute(attr, resolved);
          else root.removeAttribute(attr);
        }
      });

      if (enableColorScheme) {
        const fallbackScheme = DEFAULT_THEMES.includes(defaultTheme) ? defaultTheme : null;
        root.style.colorScheme = DEFAULT_THEMES.includes(resolved)
          ? resolved
          : (fallbackScheme ?? "");
      }

      cleanup?.();
    },
    [attribute, defaultTheme, disableTransitionOnChange, enableColorScheme, enableSystem, themes],
  );

  const setTheme = useCallback(
    (value: string | ((prev: string) => string)) => {
      setThemeState((prev) => {
        const next = typeof value === "function" ? value(prev) : value;
        try {
          window.localStorage.setItem(storageKey, next);
        } catch {
          // Ignore storage errors (private mode, quota, etc.)
        }
        return next;
      });
    },
    [storageKey],
  );

  useEffect(() => {
    if (!enableSystem || typeof window === "undefined") return;
    const media = window.matchMedia(MEDIA_QUERY);
    const onChange = (event: MediaQueryListEvent) => {
      setSystemTheme(getSystemTheme(event));
      if (theme === "system" && !forcedTheme) {
        applyTheme("system");
      }
    };
    setSystemTheme(getSystemTheme(media));
    media.addEventListener("change", onChange);
    return () => media.removeEventListener("change", onChange);
  }, [applyTheme, enableSystem, forcedTheme, theme]);

  useEffect(() => {
    const onStorage = (event: StorageEvent) => {
      if (event.key !== storageKey) return;
      setThemeState(event.newValue || defaultTheme);
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, [defaultTheme, storageKey]);

  useEffect(() => {
    applyTheme(forcedTheme ?? theme);
  }, [applyTheme, forcedTheme, theme]);

  const resolvedTheme =
    (forcedTheme ?? theme) === "system" ? systemTheme : ((forcedTheme ?? theme) as ThemeMode);

  const contextValue = useMemo<UseThemeProps>(
    () => ({
      theme,
      setTheme,
      forcedTheme,
      resolvedTheme,
      themes: enableSystem ? [...themes, "system"] : themes,
      systemTheme: enableSystem ? systemTheme : undefined,
    }),
    [enableSystem, forcedTheme, resolvedTheme, setTheme, systemTheme, theme, themes],
  );

  return <ThemeContext.Provider value={contextValue}>{children}</ThemeContext.Provider>;
}

const fallbackTheme: UseThemeProps = {
  setTheme: () => {},
  themes: [],
};

export function useTheme(): UseThemeProps {
  return useContext(ThemeContext) ?? fallbackTheme;
}
