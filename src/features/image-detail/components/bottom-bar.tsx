import Ionicons from "@expo/vector-icons/Ionicons";
import { useRouter } from "expo-router";
import React from "react";
import { Platform, Pressable, View } from "react-native";
import { Button, Text } from "react-native-paper";

export default function BottomBar() {
  const router = useRouter();
  const paddingBottom = Platform.OS === "ios" ? 20 : 8;
  const [value, setValue] = React.useState(0);

  return (
    <View
      style={{
        flexDirection: "row",
        justifyContent: "space-between",
        backgroundColor: "#fff",
        borderTopColor: "#e6e6e6",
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
      <Button
      onPress={() => setValue((prev) => prev + 5)}
      >
        <Text>
            {value}
        </Text>
      </Button>
      <Pressable
        onPress={() => router.push("/camera-capture")}
        style={({ pressed }) => [
          {
            alignItems: "center",
            backgroundColor: "#736e16",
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
