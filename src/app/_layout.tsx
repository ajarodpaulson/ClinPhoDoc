import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import "react-native-reanimated";

import { GestureHandlerRootView } from "react-native-gesture-handler";
import { MenuProvider } from "react-native-popup-menu";
import {ErrorBoundary} from "react-error-boundary";
import { Portal } from "react-native-paper";
import { Provider as PaperProvider } from "react-native-paper";
import { ErrorScreenFallback } from "@/components/error-screen";
import AppThemeProvider from "@/components/theme-provider";
import { ToasterHost } from "@/components/toaster";
import { PhotoSetsProvider } from "@/features/main-list/photo-sets-context";
import WelcomeGate from "@/components/welcome-gate";

export default function RootLayout() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <ErrorBoundary FallbackComponent={ErrorScreenFallback}>
        <PaperProvider>
          <AppThemeProvider>
            <Portal.Host>
              <MenuProvider>
                <PhotoSetsProvider>
                  <WelcomeGate>
                    <Stack>
                      <Stack.Screen
                        name="welcome"
                        options={{ headerShown: true, title: "" }}
                      />
                      <Stack.Screen
                        name="(core)"
                        options={{ headerShown: false }}
                      />
                    </Stack>
                  </WelcomeGate>
                </PhotoSetsProvider>
              </MenuProvider>
              <ToasterHost />
            </Portal.Host>
            <StatusBar style="auto" />
          </AppThemeProvider>
        </PaperProvider>
      </ErrorBoundary>
    </GestureHandlerRootView>
  );
}
