import React from "react";

import Ionicons from "@expo/vector-icons/Ionicons";
import * as FileSystem from "expo-file-system";
import { Link, useFocusEffect } from "expo-router";
import { FlatList, Image, Pressable, Text, View } from "react-native";
import ReanimatedSwipeable from "react-native-gesture-handler/ReanimatedSwipeable";

import BottomBar from "./components/bottom-bar";

import { PhotoSet, PhotoSetMeta } from "@/types";
import photoSetStorage from "@/util/storage/photo-sets";
import { useTheme } from "@react-navigation/native";
import ErrorScreen from "@/components/error-screen";

export default function MainList() {
  const { colors } = useTheme();
  const [photoSets, setPhotoSets] = React.useState<PhotoSet[]>([]);
  const [isChartedOpen, setIsChartedOpen] = React.useState(false);
  const [hasError, setHasError] = React.useState(false);

  const unchartedSets = React.useMemo(
    () => photoSets.filter((item) => !item.meta.isCharted),
    [photoSets],
  );
  const chartedSets = React.useMemo(
    () => photoSets.filter((item) => item.meta.isCharted),
    [photoSets],
  );

  const handleMarkCharted = React.useCallback(
    (photoSetRn: string, nextIsCharted: boolean) => {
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
        meta.isCharted = nextIsCharted;
        metaFile.write(JSON.stringify(meta));

        setPhotoSets((prev) =>
          prev.map((photoSet) =>
            photoSet.key === photoSetRn
              ? {
                  ...photoSet,
                  meta: { ...photoSet.meta, isCharted: nextIsCharted },
                }
              : photoSet,
          ),
        );
      } catch (error) {
        setHasError(true);
      }
    },
    [],
  );

  const handleDelete = React.useCallback(async (photoSetKey: string) => {
    if (!photoSetKey) return;
    try {
      await photoSetStorage.deletePhotoSetDir(photoSetKey);
      setPhotoSets((prev) =>
        prev.filter((photoSet) => photoSet.key !== photoSetKey),
      );
    } catch (error) {
      setHasError(true);
    }
  }, []);

  const renderPhotoSetItem = React.useCallback(
    ({ item }: { item: PhotoSet }) => {
      return (
        <ReanimatedSwipeable
          overshootRight={false}
          renderRightActions={() => (
            <Pressable
              onPress={() => handleDelete(item.key)}
              style={{
                alignItems: "center",
                backgroundColor: colors.error,
                height: "100%",
                justifyContent: "center",
                minWidth: 64,
                paddingHorizontal: 16,
              }}
            >
              <Ionicons name="trash" size={20} color={colors.text} />
            </Pressable>
          )}
        >
          <View
            style={{
              alignItems: "center",
              flexDirection: "row",
              gap: 12,
              justifyContent: "flex-start",
              width: "100%",
            }}
          >
            <Pressable
              onPress={() => handleMarkCharted(item.key, !item.meta.isCharted)}
            >
              <Ionicons
                name={
                  item.meta.isCharted ? "radio-button-on" : "radio-button-off"
                }
                size={24}
                color={colors.text}
              />
            </Pressable>
            <Link
              href={{
                pathname: `/(core)/image-detail/${item.key}`,
              }}
              asChild
            >
              <Pressable
                style={{
                  alignItems: "center",
                  flex: 1,
                  flexDirection: "row",
                  minWidth: 0,
                }}
              >
                <View style={{ flex: 1, gap: 2 }}>
                  <Text
                    style={{
                      color: colors.text,
                      fontSize: 20,
                    }}
                  >
                    {item.meta.identifier ?? "No title provided"}
                  </Text>
                  <Text
                    style={{
                      color: colors.textSecondary,
                      fontSize: 16,
                    }}
                  >
                    {new Date(item.meta.createdAt).toLocaleString(undefined, {
                      month: "2-digit",
                      day: "2-digit",
                      hour: "2-digit",
                      minute: "2-digit",
                      hour12: false,
                    })}
                  </Text>
                  <Text
                    style={{
                      color: colors.textSecondary,
                      fontSize: 16,
                    }}
                  >
                    {item.meta.type ??
                      item.meta.description ??
                      "No type provided"}
                  </Text>
                </View>
                <Image
                  src={item.thumbnailUri}
                  style={{ height: 56, width: 56 }}
                />
              </Pressable>
            </Link>
          </View>
        </ReanimatedSwipeable>
      );
    },
    [
      colors.error,
      colors.text,
      colors.textSecondary,
      handleDelete,
      handleMarkCharted,
    ],
  );

  const keyExtractor = React.useCallback((item: PhotoSet) => item.key, []);

  // necessary to update the list when we pop camera-capture off nav stack
  useFocusEffect(
    React.useCallback(() => {
      const loadPhotoSets = async () => {
        try {
          const photosDir = new FileSystem.Directory(
            FileSystem.Paths.document,
            "photos",
          );
          if (!photosDir.exists) {
            photosDir.create();
          }
          const dirs = photosDir.list();
          await photoSetStorage.cleanupEmptyPhotoSets(dirs);
          const cleanedDirs = photosDir.list();
          setPhotoSets(
            cleanedDirs
              .map((dir) => {
                const metaFile = new FileSystem.File(dir, "meta.json");
                const meta: PhotoSetMeta = JSON.parse(metaFile.textSync());
                const thumbnailFile = new FileSystem.File(dir, "thumbnail.jpg");
                return {
                  key: dir.name,
                  thumbnailUri: thumbnailFile.uri,
                  meta,
                };
              })
              .sort(
                (a, b) =>
                  new Date(a.meta.createdAt).getTime() -
                  new Date(b.meta.createdAt).getTime(),
              ),
          );
        } catch (error) {
          setHasError(true);
        }
      };
      loadPhotoSets();
    }, []),
  );

   if (hasError) {
      return <ErrorScreen />;
    }

  return (
    <View style={{ flex: 1 }}>
      <View
        style={{
          alignItems: "stretch",
          flex: 1,
          justifyContent: "flex-start",
          paddingBottom: 0,
          paddingHorizontal: 24,
          paddingTop: 24,
        }}
      >
        {
            unchartedSets.length === 0 &&
               <Text
                  style={{
                    color: colors.textSecondary,
                    fontSize: 16,
                    fontWeight: "400",
                  }}
                >
                  All photos are charted on
                </Text>
        }
        <FlatList
          data={unchartedSets}
          keyExtractor={keyExtractor}
          style={{ flex: 1, width: "100%" }}
          contentContainerStyle={{
            gap: 12,
            justifyContent: "space-evenly",
            marginTop: 16,
            paddingBottom: 96,
            width: "100%",
          }}
          renderItem={renderPhotoSetItem}
          ListFooterComponent={
            <View style={{ marginTop: 16, width: "100%" }}>
              <Pressable
                hitSlop={{ top: 8, bottom: 8, left: 0, right: 0 }}
                onPress={() => setIsChartedOpen((prev) => !prev)}
                style={({ pressed }) => [
                  {
                    alignItems: "center",
                    flexDirection: "row",
                    justifyContent: "space-between",
                    paddingHorizontal: 4,
                    paddingVertical: 12,
                  },
                  pressed && { opacity: 0.7 },
                ]}
              >
                <Text
                  style={{
                    color: colors.text,
                    fontSize: 18,
                    fontWeight: "600",
                  }}
                >
                  Completed
                </Text>
                <Ionicons
                  name={isChartedOpen ? "chevron-up" : "chevron-down"}
                  size={20}
                  color={colors.text}
                />
              </Pressable>
              {isChartedOpen && (
                <FlatList
                  data={chartedSets}
                  keyExtractor={keyExtractor}
                  renderItem={renderPhotoSetItem}
                  scrollEnabled={false}
                  contentContainerStyle={{
                    gap: 12,
                    paddingBottom: 8,
                    paddingTop: 8,
                    width: "100%",
                  }}
                />
              )}
            </View>
          }
        />
        <BottomBar />
      </View>
    </View>
  );
}
