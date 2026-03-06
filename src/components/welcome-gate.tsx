import AsyncStorage from "@react-native-async-storage/async-storage";
import { usePathname, useRouter } from "expo-router";
import React from "react";

export default function WelcomeGate({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const [status, setStatus] = React.useState<"checking" | "ready">("checking");

  React.useEffect(() => {
    const check = async () => {
      const value = await AsyncStorage.getItem("hasBeenWelcomed");
      if (value !== "true" && pathname !== "/welcome") {
        router.replace("/welcome");
      }
      setStatus("ready");
    };
    check();
  }, [pathname, router]);

  if (status === "checking") return null;

  return <>{children}</>;
}
