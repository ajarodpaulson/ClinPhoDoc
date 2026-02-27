import * as React from "react";
import { DefaultTheme, ThemeProvider } from "@react-navigation/native";

import { Colors } from "@/constants/theme";
import { useColorScheme } from "@/hooks/use-color-scheme";

type ThemeProviderProps = {
  children: React.ReactNode;
};

export default function AppThemeProvider({ children }: ThemeProviderProps) {
  const scheme = useColorScheme() ?? "light";
  const colors = Colors[scheme];

  const theme = {
    dark: scheme === "dark",
    colors: {
      ...colors,
      primary: colors.tint,
      card: colors.background,
      border: colors.icon,
      notification: colors.tint,
      success: colors.success,
      error: colors.error,
    },
    fonts: DefaultTheme.fonts,
  };

  return <ThemeProvider value={theme}>{children}</ThemeProvider>;
}
