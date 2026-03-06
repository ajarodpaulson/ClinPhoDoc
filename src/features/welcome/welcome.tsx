import AsyncStorage from "@react-native-async-storage/async-storage";
import CheckBox from "@react-native-community/checkbox";
import { router } from "expo-router";
import React from "react";
import { Pressable, ScrollView, View } from "react-native";
import { Text } from "react-native-paper";

import { useTheme } from "@react-navigation/native";

export default function Welcome() {
  const { colors } = useTheme();
  const [isConfirmed, setIsConfirmed] = React.useState(false);
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  
  const handleConfirm = async () => {
    if (!isConfirmed || isSubmitting) return;
    setIsSubmitting(true);
    try {
      await AsyncStorage.setItem("hasBeenWelcomed", "true");
      router.replace("/(core)/main-list");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{
          flexGrow: 1,
          gap: 16,
          paddingBottom: 24,
          paddingHorizontal: 24,
          paddingTop: 24,
        }}
      >
        <Text style={{ color: colors.text, fontSize: 22, fontWeight: "600" }}>
          Welcome Agreement
        </Text>
        <Text style={{ color: colors.text, fontSize: 16, lineHeight: 22 }}>
          By selecting &quot;Confirm,&quot; you agree to the following terms:
          {"\n"}
          {"\n"}
          No Responsibility: The developer is not responsible for any data loss,
          security breaches, or any issues arising from the use of this app.
          {"\n"}
          {"\n"}
          As-Is Software: This app is provided &quot;as-is.&quot; There are no
          guarantees that it will function perfectly or that &quot;auto-delete&quot;
          and &quot;reminders&quot; will always trigger as expected.
          {"\n"}
          {"\n"}
          User Liability: You are solely responsible for the security of your
          device and the privacy of any photos you take. You agree to hold the
          developer harmless from any claims or damages related to your use of
          this software.
          {"\n"}
          {"\n"}
          No Recovery: Photos deleted by the &quot;auto-delete&quot; feature or by
          manual deletion cannot be recovered by the developer.
        </Text>

        <View style={{ alignItems: "center", flexDirection: "row", gap: 12 }}>
          <CheckBox
            disabled={isSubmitting}
            value={isConfirmed}
            onValueChange={setIsConfirmed}
            tintColors={{ true: colors.primary, false: colors.border }}
          />
          <Text style={{ color: colors.text, fontSize: 16 }}>
            I agree to the terms above
          </Text>
        </View>

        <Pressable
          disabled={!isConfirmed || isSubmitting}
          onPress={handleConfirm}
          style={({ pressed }) => [
            {
              alignItems: "center",
              borderRadius: 10,
              paddingVertical: 12,
              backgroundColor: isConfirmed ? colors.success : colors.disabled,
              opacity: pressed ? 0.8 : 1,
            },
          ]}
        >
          <Text style={{ color: colors.text, fontSize: 16, fontWeight: "600" }}>
            Confirm
          </Text>
        </Pressable>
      </ScrollView>
    </View>
  );
}
