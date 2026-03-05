import React from "react";
import { Pressable } from "react-native";
import Animated, {
    Easing,
    useAnimatedStyle,
    useSharedValue,
    withTiming,
} from "react-native-reanimated";

type AnimatedCircleToggleProps = {
  checked: boolean;
  onToggle: (nextChecked: boolean) => void;
  size?: number;
  color: string;
  hitSlop?: number;
};

export default function AnimatedCircleToggle({
  checked,
  onToggle,
  size = 24,
  color,
  hitSlop = 8,
}: AnimatedCircleToggleProps) {
  const [pendingChecked, setPendingChecked] = React.useState<boolean | null>(
    null,
  );
  const timeoutRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  const isMountedRef = React.useRef(true);

  const displayChecked = pendingChecked ?? checked;

  const progress = useSharedValue(checked ? 1 : 0);

  React.useEffect(() => {
    progress.value = withTiming(displayChecked ? 1 : 0, {
      duration: displayChecked ? 140 : 120,
      easing: Easing.out(Easing.cubic),
    });
  }, [displayChecked, progress]);

  const outerStyle = useAnimatedStyle(() => ({
    transform: [{ scale: 1 + 0.06 * progress.value }],
  }));

  const innerStyle = useAnimatedStyle(() => ({
    opacity: progress.value,
    transform: [{ scale: progress.value }],
  }));

  const innerSize = size * 0.55;

  const handlePress = () => {
    const nextChecked = !displayChecked;
    setPendingChecked(nextChecked);

    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }

    timeoutRef.current = setTimeout(() => {
      onToggle(nextChecked);
      if (isMountedRef.current) {
        setPendingChecked(null);
      }
      timeoutRef.current = null;
    }, 200);
  };

  React.useEffect(() => {
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  return (
    <Pressable
      onPress={handlePress}
      hitSlop={{
        top: hitSlop,
        bottom: hitSlop,
        left: hitSlop,
        right: hitSlop,
      }}
    >
      <Animated.View
        style={[
          {
            width: size,
            height: size,
            borderRadius: size / 2,
            borderWidth: 2,
            borderColor: color,
            alignItems: "center",
            justifyContent: "center",
          },
          outerStyle,
        ]}
      >
        <Animated.View
          style={[
            {
              width: innerSize,
              height: innerSize,
              borderRadius: innerSize / 2,
              backgroundColor: color,
            },
            innerStyle,
          ]}
        />
      </Animated.View>
    </Pressable>
  );
}
