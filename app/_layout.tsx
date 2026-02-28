import { useFonts } from "expo-font";
import { Stack, useRootNavigationState, useRouter, useSegments } from "expo-router";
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
  const segments = useSegments();
  const navigationState = useRootNavigationState();

  useEffect(() => {
    loadFromStorage();
  }, []);

  useEffect(() => {
    // Wait for the navigation to be ready
    if (loading || !navigationState?.key) return;

    const inAuthGroup = segments[0] === 'auth';

    if (isLoggedIn && (inAuthGroup || segments.length < 1)) {
      // Direct to private area if logged in but still in auth screens or on landing
      router.replace("/(drawer)/(tabs)");
    } else if (!isLoggedIn && !inAuthGroup && segments.length > 0) {
      // Direct to sign-in if not logged in and not on an auth screen
      router.replace("/auth/sign-in");
    }
  }, [isLoggedIn, loading, segments, navigationState?.key]);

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
