import React from "react";
import { StyleSheet, View } from "react-native";
import { useTheme } from "@react-navigation/native";
import { Snackbar, Portal } from "react-native-paper";
import { useSafeAreaInsets } from "react-native-safe-area-context";

type ToastStatus = "SUCCESS" | "ERROR";

type ToastPayload = {
  message: string;
  status: ToastStatus;
};

let showToastHandler: (payload: ToastPayload) => void = () => {};

const showToast = (message: string, status: ToastStatus = "ERROR") => {
  showToastHandler({ message, status });
};

const ToasterHost = () => {
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();
  const [visible, setVisible] = React.useState(false);
  const [payload, setPayload] = React.useState<ToastPayload | null>(null);


  const handleDismiss = React.useCallback(() => {
    setVisible(false);
  }, []);

  React.useEffect(() => {
    showToastHandler = (next) => {
      setPayload(next);
      setVisible(true);
    };

    return () => {
      showToastHandler = () => {};
    };
  }, []);

  const backgroundColor =
    payload?.status === "SUCCESS" ? colors.success : colors.error;

  return (
    <Portal>
      <View pointerEvents="box-none" style={StyleSheet.absoluteFillObject}>
        <Snackbar
          visible={visible}
          onDismiss={handleDismiss}
          style={{
            backgroundColor,
            marginBottom: Math.max(16, insets.bottom + 12),
            marginHorizontal: 16,
            zIndex: 10000,
          }}
          action={{
            label: "✕",
            onPress: handleDismiss,
            textColor: colors.text,
          }}
        >
          {payload?.message ?? ""}
        </Snackbar>
      </View>
    </Portal>
  );
};

export { showToast, ToasterHost };
export type { ToastStatus };
