import { useTheme } from "@/constants/ThemeContext";
import CustomDrawerContent from "@/src/components/CustomDrawerContent";
import { Ionicons } from "@expo/vector-icons";
import { Drawer } from "expo-router/drawer";
import React from "react";

export default function DrawerLayout() {
    const { colors, isDarkMode } = useTheme();

    return (
        <Drawer
            drawerContent={(props) => <CustomDrawerContent {...props} />}
            screenOptions={{
                headerShown: false,
                drawerActiveBackgroundColor: isDarkMode ? "#2D3748" : "#EFF6FF",
                drawerActiveTintColor: "#2563EB",
                drawerInactiveTintColor: colors.textSecondary,
                drawerLabelStyle: {
                    marginLeft: -10,
                    fontSize: 15,
                    fontWeight: '600',
                },
                drawerStyle: {
                    width: 280,
                }
            }}
        >
            <Drawer.Screen
                name="(tabs)"
                options={{
                    drawerLabel: "Home",
                    title: "Home",
                    drawerIcon: ({ color }) => <Ionicons name="home-outline" size={22} color={color} />
                }}
            />
            <Drawer.Screen
                name="contact"
                options={{
                    drawerLabel: "Contact Us",
                    title: "Contact Us",
                    drawerIcon: ({ color }) => <Ionicons name="mail-outline" size={22} color={color} />
                }}
            />
            <Drawer.Screen
                name="about"
                options={{
                    drawerLabel: "About Us",
                    title: "About Us",
                    drawerIcon: ({ color }) => <Ionicons name="information-circle-outline" size={22} color={color} />
                }}
            />
            {/* Add more screens here if they are outside of tabs but inside drawer */}
        </Drawer>
    );
}
