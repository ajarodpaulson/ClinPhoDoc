import React from "react";
import { Text, View } from "react-native";
import { useTheme } from "@react-navigation/native";

export default function Instructions() {
  const { colors } = useTheme();

  return (
    <View
      style={{
        flex: 1,
        gap: 12,
        paddingHorizontal: 16,
        paddingTop: 16,
        backgroundColor: colors.background,
      }}
    >
      <Text
        style={{
          color: colors.text,
          fontSize: 22,
          fontWeight: "600",
        }}
      >
        How to use ClinPhoDoc
      </Text>
      <Text style={{ color: colors.text, fontSize: 16 }}>
        1. Tap the camera button to capture a set of photos.
      </Text>
      <Text style={{ color: colors.text, fontSize: 16 }}>
        2. Optionally add a title, type, and notes for the photo set.
      </Text>
      <Text style={{ color: colors.text, fontSize: 16 }}>
        3. Photo sets are saved automatically.
      </Text>
      <Text style={{ color: colors.text, fontSize: 16 }}>
        4. All photo sets are visible in the main list (scroll down for charted
        sets).
      </Text>
      <Text style={{ color: colors.text, fontSize: 16 }}>
        5. Any photo set not marked as charted or deleted within an hour will
        send a notification.
      </Text>
      <Text style={{ color: colors.text, fontSize: 16 }}>
        6. Swipe left on a set to delete if needed. Or, delete all photos using the menu.
      </Text>
    </View>
  );
}
