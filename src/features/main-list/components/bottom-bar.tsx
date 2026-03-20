import Ionicons from "@expo/vector-icons/Ionicons";
import { useTheme } from "@react-navigation/native";
import { useRouter } from "expo-router";
import React from "react";
import { Pressable, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export default function BottomBar() {
  const { colors } = useTheme();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const paddingBottom = Math.max(8, insets.bottom + 8);

  return (
    <View
      style={{
        flexDirection: "row",
        justifyContent: "flex-end",
        backgroundColor: colors.background,
        borderTopColor: colors.tint,
        borderTopWidth: 1,
        bottom: 0,
        elevation: 4,
        left: 0,
        minHeight: 64,
        paddingBottom,
        paddingHorizontal: 16,
        paddingTop: 12,
        position: "absolute",
        right: 0,
        zIndex: 10,
      }}
    >
      <Pressable
        onPress={() => router.push("/camera-capture")}
        style={({ pressed }) => [
          {
            alignItems: "center",
            backgroundColor: colors.icon,
            borderRadius: 24,
            height: 48,
            justifyContent: "center",
            width: 48,
          },
          pressed && { opacity: 0.85, transform: [{ scale: 0.98 }] },
        ]}
      >
        <Ionicons name="camera" size={22} color="#fff" />
      </Pressable>
    </View>
  );
}
