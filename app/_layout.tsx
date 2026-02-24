import '../global.css';
import { Stack } from "expo-router";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { COLORS } from "../src/utils/constants";

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: COLORS.BG_DARK },
          animation: "slide_from_right",
        }}
      >
        <Stack.Screen name="index" options={{ title: "Home" }} />
        <Stack.Screen name="camera" options={{ title: "Camera" }} />
        <Stack.Screen name="detection" options={{ title: "Detection" }} />
        <Stack.Screen name="measurement" options={{ title: "Measurements" }} />
      </Stack>
    </SafeAreaProvider>
  );
}
