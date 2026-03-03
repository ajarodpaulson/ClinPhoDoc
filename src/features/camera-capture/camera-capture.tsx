import { PhotoSetMeta } from "@/types";
import { registerForPushNotificationsAsync } from "@/util/notification/register-push-notifications";
import photoSetStorage from "@/util/storage/photo-sets";
import MaterialCommunityIcons from "@expo/vector-icons/MaterialCommunityIcons";
import { useTheme } from "@react-navigation/native";
import { CameraView, useCameraPermissions } from "expo-camera";
import * as Notifications from "expo-notifications";
import { Stack, useNavigation } from "expo-router";
import * as React from "react";
import { Pressable, Text, View } from "react-native";
import AddDetailsDialog from "./components/add-details-dialog";
import CameraPermissionDialog from "./components/camera-permission-dialog";

export default function CameraCapture() {
  const navigation = useNavigation();
  const { colors } = useTheme();

  const [permission, requestPermission] = useCameraPermissions();
  const cameraRef = React.useRef<React.ElementRef<typeof CameraView>>(null);
  const [isSaving, setIsSaving] = React.useState(false);
  const [status, setStatus] = React.useState<string | null>(null);
  const [dirName, setDirName] = React.useState<string | null>(null);
  const [isDetailModalShowing, setIsDetailModalShowing] = React.useState(false);
  const [identifier, setIdentifier] = React.useState("");
  const [type, setType] = React.useState("");
  const [notes, setNotes] = React.useState("");

  React.useEffect(() => {
    const id = photoSetStorage.createPhotoSetDir();
    setDirName(id);

    const scheduleNotification = async () => {
      const result = await registerForPushNotificationsAsync();
      if (result === "granted") {
        const notificationId = await Notifications.scheduleNotificationAsync({
          content: {
            title: "ClinPhoDoc",
            body: "You have uncharted photos!",
            interruptionLevel: "timeSensitive",
          },
          trigger: {
            type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
            seconds: 3600,
          },
        });
        photoSetStorage.updatePhotoSetMeta(id, { notificationId });
      }
    };
    scheduleNotification();
  }, []);

  React.useLayoutEffect(() => {
    navigation.setOptions({
      headerRight: () => (
        <Pressable
          onPress={() => {
            setIsDetailModalShowing(true);
          }}
          style={({ pressed }) => [
            { paddingHorizontal: 8, paddingVertical: 6 },
            pressed && { opacity: 0.7 },
          ]}
        >
          <MaterialCommunityIcons
            name="pencil-plus-outline"
            size={24}
            color={colors.text}
          />
        </Pressable>
      ),
    });
  }, [colors.text, navigation]);

  const handleConfirmDetails = React.useCallback(() => {
    setIsDetailModalShowing(false);
    if (!dirName) return;
    const updatedMeta: Partial<PhotoSetMeta> = {};
    const trimmedIdentifier = identifier.trim();
    updatedMeta.identifier = trimmedIdentifier;
    const trimmedType = type.trim();
    updatedMeta.type = trimmedType;
    photoSetStorage.updatePhotoSetMeta(dirName, updatedMeta);
    const trimmedNotes = notes.trim();
    photoSetStorage.updatePhotoSetNotes(dirName, trimmedNotes);
  }, [dirName, identifier, notes, type]);

  const handleCapture = React.useCallback(async () => {
    if (!dirName || isSaving) return;
    setStatus(null);
    if (!cameraRef.current) {
      setStatus("Camera not ready yet.");
      return;
    }
    try {
      setIsSaving(true);
      setStatus("Saving...");
      const photo = await cameraRef.current.takePictureAsync({ quality: 1 });
      if (!photo?.uri) {
        setStatus("Capture failed.");
        return;
      }

      photoSetStorage.addPhotoToPhotoSetDir({
        dirName,
        currentFilename: photo.uri,
      });
      setStatus("Saved to app storage.");
    } catch (error) {
      setStatus("Failed to save photo.");
    } finally {
      setIsSaving(false);
    }
  }, [dirName, isSaving]);

  if (!permission) {
    return (
      <View style={{ alignItems: "center", flex: 1, justifyContent: "center" }}>
        <Text>Requesting camera permission...</Text>
      </View>
    );
  }

  if (!permission.granted) {
    return <CameraPermissionDialog onRequestPermission={requestPermission} />;
  }

  return (
    <View style={{ flex: 1 }}>
      <Stack.Screen
        options={{ title: identifier + (type ? `—${type}` : "") }}
      />
      <CameraView ref={cameraRef} style={{ flex: 1 }} facing="back" />
      <View
        style={{
          alignItems: "center",
          bottom: 32,
          left: 0,
          position: "absolute",
          right: 0,
        }}
      >
        <Pressable
          disabled={isSaving}
          onPress={handleCapture}
          style={({ pressed }) => [
            {
              alignItems: "center",
              backgroundColor: "#ffffff",
              borderRadius: 36,
              height: 72,
              justifyContent: "center",
              width: 72,
            },
            pressed && { opacity: 0.85, transform: [{ scale: 0.98 }] },
            isSaving && { opacity: 0.6 },
          ]}
        >
          <View
            style={{
              backgroundColor: "#111111",
              borderRadius: 28,
              height: 56,
              width: 56,
            }}
          />
        </Pressable>
      </View>
      {status ? (
        <View
          style={{
            alignItems: "center",
            left: 16,
            position: "absolute",
            right: 16,
            top: 48,
          }}
        >
          <Text
            style={{
              backgroundColor: "rgba(0, 0, 0, 0.7)",
              borderRadius: 12,
              color: "#ffffff",
              overflow: "hidden",
              paddingHorizontal: 12,
              paddingVertical: 6,
            }}
          >
            {status}
          </Text>
        </View>
      ) : null}
      <AddDetailsDialog
        visible={isDetailModalShowing}
        identifier={identifier}
        type={type}
        notes={notes}
        onChangeIdentifier={setIdentifier}
        onChangeType={setType}
        onChangeNotes={setNotes}
        onCancel={() => setIsDetailModalShowing(false)}
        onConfirm={handleConfirmDetails}
      />
    </View>
  );
}
