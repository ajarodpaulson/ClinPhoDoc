import React from "react";

import { View } from "react-native";
import MainList from "../../features/main-list/main-list";

export default function Index() {
  return (
    <View style={{ flex: 1 }}>
      <MainList />
    </View>
  );
}
