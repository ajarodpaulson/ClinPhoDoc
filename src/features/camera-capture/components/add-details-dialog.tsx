import React from "react";

import { useTheme } from "@react-navigation/native";
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  Text,
  TextInput,
  View,
} from "react-native";

type Props = {
  visible: boolean;
  identifier: string;
  type: string;
  notes: string;
  onChangeIdentifier: (value: string) => void;
  onChangeType: (value: string) => void;
  onChangeNotes: (value: string) => void;
  onConfirm: () => void;
  onCancel: () => void;
};

export default function AddDetailsDialog({
  visible,
  identifier,
  type,
  notes,
  onChangeIdentifier,
  onChangeType,
  onChangeNotes,
  onConfirm,
  onCancel,
}: Props) {
  const { colors } = useTheme();

  return (
    <Modal transparent visible={visible} animationType="fade">
      <Pressable
        onPress={onCancel}
        style={{
          backgroundColor: "rgba(0, 0, 0, 0.5)",
          flex: 1,
        }}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : "height"}
          style={{
            flex: 1,
            justifyContent: "center",
            paddingHorizontal: 24,
          }}
        >
          <Pressable
            onPress={() => {}}
            style={{
              backgroundColor: colors.card,
              borderColor: colors.border,
              borderRadius: 12,
              borderWidth: 1,
              padding: 16,
            }}
          >
            <Text
              style={{
                color: colors.text,
                fontSize: 18,
                fontWeight: "600",
                marginBottom: 12,
              }}
            >
              Add Details
            </Text>

            <Text
              style={{
                color: colors.textSecondary,
                fontSize: 14,
                marginBottom: 6,
              }}
            >
              Identifier
            </Text>
            <TextInput
              value={identifier}
              onChangeText={onChangeIdentifier}
              placeholder="e.g., Bed 15"
              placeholderTextColor={colors.textSecondary}
              style={{
                borderColor: colors.border,
                borderRadius: 8,
                borderWidth: 1,
                color: colors.text,
                marginBottom: 12,
                paddingHorizontal: 12,
                paddingVertical: 8,
              }}
            />
            <Text
              style={{
                color: colors.textSecondary,
                fontSize: 14,
                marginBottom: 6,
              }}
            >
              Type
            </Text>
            <TextInput
              value={type}
              onChangeText={onChangeType}
              placeholder="e.g., Receival"
              placeholderTextColor={colors.textSecondary}
              style={{
                borderColor: colors.border,
                borderRadius: 8,
                borderWidth: 1,
                color: colors.text,
                marginBottom: 12,
                paddingHorizontal: 12,
                paddingVertical: 8,
              }}
            />

            <Text
              style={{
                color: colors.textSecondary,
                fontSize: 14,
                marginBottom: 6,
              }}
            >
              Notes
            </Text>
            <TextInput
              value={notes}
              onChangeText={onChangeNotes}
              placeholder="e.g., ETT 22cm ATT"
              placeholderTextColor={colors.textSecondary}
              multiline
              style={{
                borderColor: colors.border,
                borderRadius: 8,
                borderWidth: 1,
                color: colors.text,
                marginBottom: 16,
                minHeight: 80,
                paddingHorizontal: 12,
                paddingVertical: 10,
                textAlignVertical: "top",
                maxHeight: 120,
              }}
            />
            <View
              style={{
                alignItems: "center",
                flexDirection: "row",
                justifyContent: "space-between",
              }}
            >
              <Pressable
                onPress={onCancel}
                style={({ pressed }) => [
                  {
                    alignItems: "center",
                    borderColor: colors.error,
                    borderRadius: 8,
                    borderWidth: 1,
                    paddingHorizontal: 16,
                    paddingVertical: 10,
                  },
                  pressed && { opacity: 0.8 },
                ]}
              >
                <Text
                  style={{
                    color: colors.error,
                    fontSize: 16,
                    fontWeight: "600",
                  }}
                >
                  Cancel
                </Text>
              </Pressable>
              <Pressable
                onPress={onConfirm}
                style={({ pressed }) => [
                  {
                    alignItems: "center",
                    backgroundColor: colors.success,
                    borderRadius: 8,
                    paddingHorizontal: 16,
                    paddingVertical: 10,
                  },
                  pressed && { opacity: 0.85 },
                ]}
              >
                <Text
                  style={{
                    color: "#ffffff",
                    fontSize: 16,
                    fontWeight: "600",
                  }}
                >
                  Confirm
                </Text>
              </Pressable>
            </View>
          </Pressable>
        </KeyboardAvoidingView>
      </Pressable>
    </Modal>
  );
}
