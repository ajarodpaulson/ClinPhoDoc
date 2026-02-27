import { Entypo } from "@expo/vector-icons";
import { StyleSheet, Text, View } from "react-native";
import {
  Menu,
  MenuOption,
  MenuOptions,
  MenuTrigger,
  renderers,
} from "react-native-popup-menu";

import { useTheme } from "@react-navigation/native";
import BottomBar from "./bottom-bar";

type ListMenuProps = {
  showBottomBar?: boolean;
};

export default function ListMenu({ showBottomBar = false }: ListMenuProps) {
  const { colors } = useTheme();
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
          <MenuOption onSelect={() => alert(`Delete`)}>
            <Text style={{ color: "red" }}>Delete</Text>
          </MenuOption>
          <MenuOption
            onSelect={() => alert(`Not called`)}
            disabled={true}
            text="Disabled"
          />
        </MenuOptions>
      </Menu>
      {showBottomBar ? <BottomBar /> : null}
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
