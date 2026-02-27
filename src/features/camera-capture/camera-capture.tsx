import { CameraView, useCameraPermissions } from "expo-camera";
import * as FileSystem from "expo-file-system";
import { useNavigation } from "expo-router";
import * as React from "react";
import { Pressable, Text, View } from "react-native";
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import CameraPermissionDialog from "./components/camera-permission-dialog";
import { useTheme } from "@react-navigation/native";
import AddDetailsDialog from "./components/add-details-dialog";
import { PhotoSetMeta } from "@/types";

export default function CameraCapture() {
  const navigation = useNavigation();
  const { colors } = useTheme();

  const [permission, requestPermission] = useCameraPermissions();
  const cameraRef = React.useRef<React.ElementRef<typeof CameraView>>(null);
  const [isSaving, setIsSaving] = React.useState(false);
  const [status, setStatus] = React.useState<string | null>(null);
  const dateOfFirstCapture = React.useRef<string | null>(null);
  const photoCount = React.useRef(0);
  const [isDetailModalShowing, setIsDetailModalShowing] = React.useState(false);
  const [identifier, setIdentifier] = React.useState("");
  const [description, setDescription] = React.useState("");

  React.useLayoutEffect(() => {
    navigation.setOptions({
      headerRight: () => (
        <Pressable
          onPress={() => {setIsDetailModalShowing(true)}}
          style={({ pressed }) => [
            { paddingHorizontal: 8, paddingVertical: 6 },
            pressed && { opacity: 0.7 },
          ]}
        >
          <MaterialCommunityIcons name="pencil-plus-outline" size={24} color={colors.text} />
        </Pressable>
      ),
    });
  }, [colors.text, navigation]);

  const handleConfirmDetails = React.useCallback(() => {
    setIsDetailModalShowing(false);
  }, []);

  const handleCapture = React.useCallback(async () => {
    if (!dateOfFirstCapture.current) {
      dateOfFirstCapture.current = new Date().toISOString();
    }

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

      const dirName = dateOfFirstCapture.current.replace(/[:.]/g, "-");
      const photosDir = new FileSystem.Directory(
        FileSystem.Paths.document,
        "photos",
        dirName,
      );

      // First capture in this session — create dir + meta
      if (!photosDir.exists) {
        photosDir.create();
        const metaFile = new FileSystem.File(photosDir, "meta.json");
        const meta: PhotoSetMeta = {
          createdAt: dateOfFirstCapture.current,
          isCharted: false,
          photoCount: 0,
        };
        if (identifier.trim()) meta.identifier = identifier.trim();
        if (description.trim()) meta.description = description.trim();
        metaFile.write(JSON.stringify(meta));
      }

      // First photo becomes the thumbnail, rest get timestamped names
      const filename =
        photoCount.current === 0 ? "thumbnail.jpg" : `photo-${Date.now()}.jpg`;
      photoCount.current += 1;

      const destination = new FileSystem.File(photosDir, filename);
      const source = new FileSystem.File(photo.uri);
      source.move(destination);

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
  }, [description, identifier, isSaving]);

  React.useEffect(() => {
    if (!dateOfFirstCapture.current) return;
    if (photoCount.current === 0) return;

    const dirName = dateOfFirstCapture.current.replace(/[:.]/g, "-");
    const photosDir = new FileSystem.Directory(
      FileSystem.Paths.document,
      "photos",
      dirName,
    );
    const metaFile = new FileSystem.File(photosDir, "meta.json");
    const meta: PhotoSetMeta = metaFile.exists
      ? JSON.parse(metaFile.textSync())
      : {
          createdAt: dateOfFirstCapture.current,
          isCharted: false,
          photoCount: photoCount.current,
        };

    meta.identifier = identifier;
    meta.description = description;
    metaFile.write(JSON.stringify(meta));
  }, [description, identifier]);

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
        description={description}
        onChangeIdentifier={setIdentifier}
        onChangeDescription={setDescription}
        onCancel={() => setIsDetailModalShowing(false)}
        onConfirm={handleConfirmDetails}
      />
    </View>
  );
}
