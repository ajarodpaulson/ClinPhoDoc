import { Stack } from "expo-router";

import ListMenu from "../../features/main-list/components/list-menu";

export default function RootLayout() {
  return (
    <Stack>
      <Stack.Screen
        name="main-list"
        options={{
          title: "ClinPhoDoc",
          headerRight: () => <ListMenu />,
        }}
      />
      <Stack.Screen
        name="image-detail/[photoSetRn]"
        options={{
          title: "",
          headerBackButtonDisplayMode: "minimal",
          headerBackTitle: "",
        }}
      />
      <Stack.Screen
        name="camera-capture"
        options={{
          title: "",
          headerBackButtonDisplayMode: "minimal",
          headerBackTitle: "",
        }}
      />
      <Stack.Screen
        name="instructions"
        options={{
          title: "Instructions",
          headerBackButtonDisplayMode: "minimal",
          headerBackTitle: "",
        }}
      />
    </Stack>
  );
}
