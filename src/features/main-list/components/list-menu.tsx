import { Entypo } from "@expo/vector-icons";
import { Alert, View } from "react-native";
import {
  Menu,
  MenuOption,
  MenuOptions,
  MenuTrigger,
  renderers,
} from "react-native-popup-menu";

import photoSetStorage from "@/util/storage/photo-sets";

import { useTheme } from "@react-navigation/native";
import { useRouter } from "expo-router";
import { usePhotoSetsRefresh } from "../photo-sets-context";
import BottomBar from "./bottom-bar";

type ListMenuProps = {
  showBottomBar?: boolean;
};

export default function ListMenu({ showBottomBar = false }: ListMenuProps) {
  const { colors } = useTheme();
  const router = useRouter();
  const { bumpRefresh } = usePhotoSetsRefresh();

  const handleDeleteAll = async () => {
    await photoSetStorage.deleteAllPhotoSets();
    bumpRefresh();
  };

  return (
    <View
      style={[{ position: "relative" }, showBottomBar && { flex: 1 }]}
    >
      <Menu
        renderer={renderers.Popover}
        rendererProps={{
          placement: "bottom",
          preferredPlacement: "bottom",
          anchorStyle: {
            backgroundColor: colors.background,
            borderWidth: 1,
            borderColor: colors.tint,
          },
        }}
      >
        <MenuTrigger>
          <View
            style={{
              width: 40,
              height: 40,
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Entypo
              name="dots-three-horizontal"
              size={24}
              color={colors.text}
            />
          </View>
        </MenuTrigger>
        <MenuOptions
          optionsContainerStyle={{
            minWidth: 100,
            paddingVertical: 8,
            paddingHorizontal: 8,
            alignItems: "center",
            backgroundColor: colors.background,
            borderWidth: 1,
            borderColor: colors.tint,
          }}
        >
          <MenuOption
            customStyles={{
              optionText: { fontSize: 24, color: colors.text },
            }}
            onSelect={() => router.push("/instructions")}
            text="Instructions"
          ></MenuOption>
          <MenuOption
            customStyles={{
              optionText: { fontSize: 24, color: colors.error },
            }}
            onSelect={() =>
              Alert.alert(
                "Are you sure?",
                "This will permanently remove all photos.",
                [
                  { text: "Cancel", style: "cancel" },
                  {
                    text: "Delete all",
                    style: "destructive",
                    onPress: handleDeleteAll,
                  },
                ],
              )
            }
            text="Delete all"
          ></MenuOption>
        </MenuOptions>
      </Menu>
      {showBottomBar && <BottomBar />}
    </View>
  );
}
