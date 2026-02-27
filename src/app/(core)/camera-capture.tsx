import { View } from "react-native";
import CameraCapture from "../../features/camera-capture/camera-capture";

export default function Index() {
  return (
    <View style={{ flex: 1 }}>
      <CameraCapture />
    </View>
  );
}
