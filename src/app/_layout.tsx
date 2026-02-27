import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import "react-native-reanimated";

import { GestureHandlerRootView } from "react-native-gesture-handler";
import { MenuProvider } from "react-native-popup-menu";
import {ErrorBoundary} from "react-error-boundary";
import { ErrorScreenFallback } from "@/components/error-screen";
import AppThemeProvider from "@/components/theme-provider";

export default function RootLayout() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <ErrorBoundary FallbackComponent={ErrorScreenFallback}>
        <AppThemeProvider>
          <MenuProvider>
            <Stack>
              <Stack.Screen name="(core)" options={{ headerShown: false }} />
            </Stack>
          </MenuProvider>
          <StatusBar style="auto" />
        </AppThemeProvider>
      </ErrorBoundary>
    </GestureHandlerRootView>
  );
}
