import { useFonts } from "expo-font";
import { Stack, useRouter } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { StatusBar } from "expo-status-bar";
import { useEffect } from "react";
import { Image, View } from "react-native";
import { ThemeProvider, useTheme } from "../constants/ThemeContext";
import "../global.css";
import { useAuthStore } from "../src/store/useAuthStore";

// Prevent the splash screen from auto-hiding before asset loading is complete.
SplashScreen.preventAutoHideAsync();

// Inner layout that has access to ThemeContext
function AppLayout() {
  const { isDarkMode } = useTheme();
  const { isLoggedIn, loadFromStorage, loading } = useAuthStore();
  const router = useRouter();

  useEffect(() => {
    loadFromStorage();
  }, []);

  useEffect(() => {
    if (!loading && isLoggedIn) {
      router.replace("/(drawer)/(tabs)");
    }
  }, [isLoggedIn, loading]);

  return (
    <>
      <StatusBar style={isDarkMode ? "light" : "dark"} />
      <Stack screenOptions={{ headerShown: false }} />
    </>
  );
}

export default function RootLayout() {
  const [loaded, error] = useFonts({
    "Expressa-Serial": require("../assets/fonts/Expressa-Serial-Regular.ttf"),
  });

  useEffect(() => {
    if (loaded || error) {
      SplashScreen.hideAsync();
    }
  }, [loaded, error]);

  if (!loaded && !error) {
    return (
      <View style={{ flex: 1, backgroundColor: "#ffffff", alignItems: "center", justifyContent: "center" }}>
        <Image
          source={require("../assets/images/icon.png")}
          style={{ width: 120, height: 120, borderRadius: 24 }}
          resizeMode="contain"
        />
      </View>
    );
  }

  return (
    <ThemeProvider>
      <AppLayout />
    </ThemeProvider>
  );
}
