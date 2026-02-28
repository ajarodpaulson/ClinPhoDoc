import React from "react";

import { PhotoSetMeta } from "@/types";
import Fontisto from "@expo/vector-icons/Fontisto";
import { useHeaderHeight } from "@react-navigation/elements";
import { useTheme } from "@react-navigation/native";
import * as FileSystem from "expo-file-system";
import { Stack, useLocalSearchParams, useNavigation } from "expo-router";
import { Image, Pressable, View, useWindowDimensions } from "react-native";
import { Gallery } from "react-native-zoom-toolkit";

type PhotoItem = {
  key: string;
  uri: string;
};

export default function ImageDetail() {
  const { photoSetRn } = useLocalSearchParams<{ photoSetRn?: string }>();
  const navigation = useNavigation();
  const { height, width } = useWindowDimensions();
  const headerHeight = useHeaderHeight();
  const { colors } = useTheme();
  const availableHeight = Math.max(height - headerHeight, 0);

  const [photos, setPhotos] = React.useState<PhotoItem[]>([]);
  const [currentIndex, setCurrentIndex] = React.useState(0);
  const [isLoading, setIsLoading] = React.useState(true);
  const [hasError, setHasError] = React.useState(false);
  const [isCharted, setIsCharted] = React.useState(false);
  const [title, setTitle] = React.useState("");
  const [type, setType] = React.useState("");

  const parsePhotoTimestamp = (name: string) => {
    const match = /^photo-(\d+)\.jpg$/.exec(name);
    return match ? Number(match[1]) : Number.POSITIVE_INFINITY;
  };

  const handleMarkCharted = React.useCallback(() => {
    if (!photoSetRn) return;
    try {
      const photosDir = new FileSystem.Directory(
        FileSystem.Paths.document,
        "photos",
        photoSetRn,
      );
      if (!photosDir.exists) return;

      const metaFile = new FileSystem.File(photosDir, "meta.json");
      const meta: PhotoSetMeta = JSON.parse(metaFile.textSync());
      meta.isCharted = !isCharted;
      metaFile.write(JSON.stringify(meta));
      setIsCharted(!isCharted);
      setIsCharted((prev) => {
        console.log(prev);
        return prev;
      });
    } catch (error) {
      setHasError(true);
    }
  }, [photoSetRn, isCharted]);

  React.useLayoutEffect(() => {
    navigation.setOptions({
      headerRight: () => (
        <Pressable
          onPress={handleMarkCharted}
          style={({ pressed }) => [
            {
              paddingHorizontal: 8,
              paddingVertical: 6,
              borderRadius: 999,
            },
            pressed && { opacity: 0.7 },
          ]}
        >
          <Fontisto
            name={isCharted ? "checkbox-active" : "checkbox-passive"}
            size={24}
            color={colors.text}
          />
        </Pressable>
      ),
    });
  }, [colors.text, handleMarkCharted, isCharted, navigation]);

  React.useEffect(() => {
    setIsLoading(true);
    setHasError(false);

    if (!photoSetRn) {
      setPhotos([]);
      setCurrentIndex(0);
      setHasError(true);
      setIsLoading(false);
      return;
    }

    try {
      const photosDir = new FileSystem.Directory(
        FileSystem.Paths.document,
        "photos",
        photoSetRn,
      );

      if (!photosDir.exists) {
        setPhotos([]);
        setCurrentIndex(0);
        setIsCharted(false);
        setHasError(true);
        setIsLoading(false);
        return;
      }

      const metaFile = new FileSystem.File(photosDir, "meta.json");
      if (metaFile.exists) {
        const meta: PhotoSetMeta = JSON.parse(metaFile.textSync());
        setIsCharted(Boolean(meta.isCharted));
        setTitle(meta.identifier ?? "");
        setType(meta.type ?? meta.description ?? "");
      } else {
        setIsCharted(false);
      }

      const entries = photosDir.list();
      const files = entries.filter(
        (entry) => entry instanceof FileSystem.File,
      ) as FileSystem.File[];
      const jpgs = files.filter(
        (file) => file.extension.toLowerCase() === ".jpg",
      );
      const thumbnail = jpgs.find((file) => file.name === "thumbnail.jpg");
      const rest = jpgs
        .filter((file) => /^photo-\d+\.jpg$/.test(file.name))
        .sort(
          (a, b) => parsePhotoTimestamp(a.name) - parsePhotoTimestamp(b.name),
        );
      const ordered = [...(thumbnail ? [thumbnail] : []), ...rest];

      setPhotos(ordered.map((file) => ({ key: file.name, uri: file.uri })));
      setCurrentIndex(0);
      setHasError(ordered.length === 0);
    } catch (error) {
      setPhotos([]);
      setCurrentIndex(0);
      setIsCharted(false);
      setHasError(true);
    } finally {
      setIsLoading(false);
    }
  }, [photoSetRn]);

  const renderItem = React.useCallback(
    (item: PhotoItem, _index: number) => {
      return (
        <Image
          source={{ uri: item.uri }}
          style={{
            width,
            height: availableHeight,
            resizeMode: "contain",
          }}
        />
      );
    },
    [width, availableHeight],
  );

  const keyExtractor = React.useCallback(
    (item: PhotoItem, _index: number) => item.key,
    [],
  );

  const handleIndexChange = React.useCallback((index: number) => {
    setCurrentIndex(index);
  }, []);

  if (isLoading) {
    return <View style={{ backgroundColor: "#000", flex: 1 }} />;
  }

  if (hasError) {
    return <ErrorScreen />;
  }

  return (
    <View
      style={{
        backgroundColor: "#000",
        flex: 1,
      }}
    >
      <Stack.Screen options={{ title: title + (type ? `—${type}` : "") }} />
      <Gallery
        data={photos}
        renderItem={renderItem}
        keyExtractor={keyExtractor}
        maxScale={4}
        onIndexChange={handleIndexChange}
      />
      <View
        style={{
          alignItems: "center",
          bottom: 24,
          left: 0,
          position: "absolute",
          right: 0,
          width: "100%",
        }}
      >
        <View style={{ alignItems: "center", flexDirection: "row" }}>
          {photos.map((photo, index) => {
            const isActive = index === currentIndex;
            const size = isActive ? 10 : 6;
            return (
              <View
                key={photo.key}
                style={{
                  backgroundColor: "rgba(255, 255, 255, 0.9)",
                  borderRadius: size / 2,
                  height: size,
                  marginHorizontal: 4,
                  opacity: isActive ? 1 : 0.6,
                  width: size,
                }}
              />
            );
          })}
        </View>
      </View>
    </View>
  );
}
