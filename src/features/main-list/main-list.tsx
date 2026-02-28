import React from "react";

import Ionicons from "@expo/vector-icons/Ionicons";
import * as FileSystem from "expo-file-system";
import { Link, useFocusEffect } from "expo-router";
import { FlatList, Image, Pressable, Text, View } from "react-native";

import BottomBar from "./components/bottom-bar";

import { PhotoSet, PhotoSetMeta } from "@/types";
import { useTheme } from "@react-navigation/native";

export default function MainList() {
  const { colors } = useTheme();
  const [photoSets, setPhotoSets] = React.useState<PhotoSet[]>([]);
  const [status, setStatus] = React.useState<string | null>(null);

  // necessary to update the list when we pop camera-capture off nav stack
  useFocusEffect(
    React.useCallback(() => {
      // Load photos here
      const photosDir = new FileSystem.Directory(
        FileSystem.Paths.document,
        "photos",
      );
      if (!photosDir.exists) {
        photosDir.create();
      }
      const dirs = photosDir.list();
      setPhotoSets(
        dirs
          .map((dir) => {
            const metaFile = new FileSystem.File(dir, "meta.json");
            const meta: PhotoSetMeta = JSON.parse(metaFile.textSync());
            if (meta.photoCount === 0) {
              dir.delete();
              return null;
            }
            const thumbnailFile = new FileSystem.File(dir, "thumbnail.jpg");
            return {
              key: dir.name,
              thumbnailUri: thumbnailFile.uri,
              meta,
            };
          })
          .filter((item): item is PhotoSet => item !== null)
          .sort(
            (a, b) =>
              new Date(a.meta.createdAt).getTime() -
              new Date(b.meta.createdAt).getTime(),
          ),
      );
    }, []),
  );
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
        <FlatList
          data={photoSets}
          keyExtractor={(item) => item.key}
          style={{ flex: 1, width: "100%" }}
          contentContainerStyle={{
            gap: 12,
            justifyContent: "space-evenly",
            marginTop: 16,
            paddingBottom: 96,
            width: "100%",
          }}
          renderItem={({ item, index }) => {
            return (
              <View
                style={{
                  alignItems: "center",
                  flexDirection: "row",
                  gap: 12,
                  justifyContent: "flex-start",
                  width: "100%",
                }}
              >
                <Pressable onPress={() => {}}>
                  <Ionicons
                    name={
                      item.meta.isCharted
                        ? "radio-button-on"
                        : "radio-button-off"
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
                        {new Date(item.meta.createdAt).toLocaleString(
                          undefined,
                          {
                            month: "2-digit",
                            day: "2-digit",
                            hour: "2-digit",
                            minute: "2-digit",
                            hour12: false,
                          },
                        )}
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
            );
          }}
        />
        <BottomBar />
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
    </View>
  );
}
