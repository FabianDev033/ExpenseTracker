import { Pressable, Text } from "react-native";

type AppButtonProps = {
  title: string;
  onPress: () => void;
  disabled?: boolean;
};

export default function AppButton({
  title,
  onPress,
  disabled = false,
}: AppButtonProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      className={`min-h-12 items-center justify-center rounded-xl bg-primary px-5 py-3 ${
        disabled ? "opacity-60" : "active:opacity-80"
      }`}
    >
      <Text className="font-lato font-light text-base text-white">{title}</Text>
    </Pressable>
  );
}
