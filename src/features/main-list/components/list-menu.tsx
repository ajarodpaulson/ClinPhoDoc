import { Entypo } from "@expo/vector-icons";
import { Alert, StyleSheet, Text, View } from "react-native";
import {
  Menu,
  MenuOption,
  MenuOptions,
  MenuTrigger,
  renderers,
} from "react-native-popup-menu";

import photoSetStorage from "@/util/storage/photo-sets";

import { useTheme } from "@react-navigation/native";
import BottomBar from "./bottom-bar";
import { usePhotoSetsRefresh } from "../photo-sets-context";

type ListMenuProps = {
  showBottomBar?: boolean;
};

export default function ListMenu({ showBottomBar = false }: ListMenuProps) {
  const { colors } = useTheme();
  const { bumpRefresh } = usePhotoSetsRefresh();

  const handleDeleteAll = async () => {
    await photoSetStorage.deleteAllPhotoSets();
    bumpRefresh();
  };

  return (
    <View style={[styles.container, showBottomBar && styles.containerFull]}>
      <Menu
        renderer={renderers.Popover}
        rendererProps={{ placement: "bottom", preferredPlacement: "bottom" }}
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
        <MenuOptions>
          <MenuOption onSelect={() => alert(`Save`)} text="Save" />
          <MenuOption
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
          >
            <Text style={{ color: colors.error }}>Delete all</Text>
          </MenuOption>
          <MenuOption
            onSelect={() => alert(`Not called`)}
            disabled={true}
            text="Disabled"
          />
        </MenuOptions>
      </Menu>
      {showBottomBar && <BottomBar />}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: "relative",
  },
  containerFull: {
    flex: 1,
  },
});
