import React from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Redirect } from "expo-router";

export default function WelcomeGate({
  children,
}: {
  children: React.ReactNode;
}) {
  const [status, setStatus] = React.useState<
    "checking" | "welcome" | "ready"
  >("checking");

  React.useEffect(() => {
    const check = async () => {
      const value = await AsyncStorage.getItem("hasBeenWelcomed");
      setStatus(value === "true" ? "ready" : "welcome");
    };
    check();
  }, []);

  if (status === "checking") return null;
  if (status === "welcome") return <Redirect href="/(welcome)/splash" />;
  if (status === "ready") return <>{children}</>;
}
