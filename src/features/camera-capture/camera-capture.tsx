import { PhotoSetMeta } from "@/types";
import MaterialCommunityIcons from "@expo/vector-icons/MaterialCommunityIcons";
import { useTheme } from "@react-navigation/native";
import { CameraView, useCameraPermissions } from "expo-camera";
import * as FileSystem from "expo-file-system";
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
  const photoSetCreatedAt = React.useMemo(() => new Date().toISOString(), []);
  const dateOfPhotoSetInit = React.useMemo(
    () => photoSetCreatedAt.replace(/[:.]/g, "-"),
    [photoSetCreatedAt],
  );
  const photoCount = React.useRef(0);
  const [isDetailModalShowing, setIsDetailModalShowing] = React.useState(false);
  const [identifier, setIdentifier] = React.useState("");
  const [type, setType] = React.useState("");
  const [notes, setNotes] = React.useState("");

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
    const photosDir = new FileSystem.Directory(
      FileSystem.Paths.document,
      "photos",
      dateOfPhotoSetInit,
    );
    if (!photosDir.exists) {
      photosDir.create();
    }
    const metaFile = new FileSystem.File(photosDir, "meta.json");
    const meta: PhotoSetMeta = metaFile.exists
      ? JSON.parse(metaFile.textSync())
      : {
          createdAt: photoSetCreatedAt,
          isCharted: false,
          photoCount: photoCount.current,
        };
    const trimmedIdentifier = identifier.trim();
    if (trimmedIdentifier) {
      meta.identifier = trimmedIdentifier;
    } else {
      delete meta.identifier;
    }
    const trimmedType = type.trim();
    if (trimmedType) {
      meta.type = trimmedType;
    } else {
      delete meta.type;
    }
    delete meta.description;
    metaFile.write(JSON.stringify(meta));

    const trimmedNotes = notes.trim();
    const notesFile = new FileSystem.File(photosDir, "notes.txt");
    if (trimmedNotes) {
      notesFile.write(trimmedNotes);
    } else if (notesFile.exists) {
      notesFile.delete();
    }
  }, [dateOfPhotoSetInit, identifier, notes, photoSetCreatedAt, type]);

  const handleCapture = React.useCallback(async () => {
    if (isSaving) return;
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

      const photosDir = new FileSystem.Directory(
        FileSystem.Paths.document,
        "photos",
        dateOfPhotoSetInit,
      );

      // First capture in this session — create dir + meta
      if (!photosDir.exists) {
        photosDir.create();
        const metaFile = new FileSystem.File(photosDir, "meta.json");
        const meta: PhotoSetMeta = {
          createdAt: photoSetCreatedAt,
          isCharted: false,
          photoCount: 0,
        };
        metaFile.write(JSON.stringify(meta));
      }

      // First photo becomes the thumbnail, rest get timestamped names
      const filename =
        photoCount.current === 0 ? "thumbnail.jpg" : `photo-${Date.now()}.jpg`;

      const destination = new FileSystem.File(photosDir, filename);
      const source = new FileSystem.File(photo.uri);
      source.move(destination);
      photoCount.current += 1;

      // Update the photo count in meta.json
      const metaFile = new FileSystem.File(photosDir, "meta.json");
      const meta = JSON.parse(metaFile.textSync());
      meta.photoCount = photoCount.current;
      metaFile.write(JSON.stringify(meta));

      setStatus("Saved to app storage.");
    } catch (error) {
      setStatus("Failed to save photo.");
    } finally {
      setIsSaving(false);
    }
  }, [dateOfPhotoSetInit, isSaving, photoSetCreatedAt]);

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
      <Stack.Screen options={{ title: identifier + (type ? `—${type}` : "") }} />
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
