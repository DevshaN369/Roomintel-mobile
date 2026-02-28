import { useTheme } from "@/constants/ThemeContext";
import { useAuthStore } from "@/src/store/useAuthStore";
import { Ionicons } from "@expo/vector-icons";
import { DrawerContentScrollView } from "@react-navigation/drawer";
import { usePathname, useRouter } from "expo-router";
import React, { useState } from "react";
import { Alert, Image, Text, TouchableOpacity, View } from "react-native";

export default function CustomDrawerContent(props: any) {
    const { colors, isDarkMode, toggleDarkMode } = useTheme();
    const { user, logout } = useAuthStore();
    const router = useRouter();
    const pathname = usePathname();

    const handleLogout = () => {
        Alert.alert(
            "Logout",
            "Are you sure you want to logout?",
            [
                { text: "No", style: "cancel" },
                {
                    text: "Yes",
                    onPress: async () => {
                        await logout();
                        router.replace('/auth/sign-in');
                    }
                }
            ]
        );
    };

    const DrawerItem = ({ label, icon, route, isActive }: any) => (
        <TouchableOpacity
            onPress={() => {
                router.push(route);
                props.navigation.closeDrawer();
            }}
            className={`flex-row items-center p-3 rounded-xl mb-1 ${isActive ? (isDarkMode ? "bg-[#2D3748]" : "bg-[#EFF6FF]") : "bg-transparent"}`}
        >
            <Ionicons
                name={icon}
                size={22}
                color={isActive ? "#2563EB" : colors.textSecondary}
            />
            <Text
                className={`ml-3 text-[15px] ${isActive ? "font-bold" : "font-semibold"}`}
                style={{ color: isActive ? "#2563EB" : colors.text }}
            >
                {label}
            </Text>
        </TouchableOpacity>
    );

    const getInitials = (name: string) => {
        if (!name || name === "User" || name === "Guest" || name === "Premium Member") return "";
        return name.trim().charAt(0).toUpperCase();
    };

    const [imageError, setImageError] = useState(false);
    const avatarSource = user?.avatar ? (user.avatar.startsWith('http') ? user.avatar : `https://api.roomintel.com/uploads/${user.avatar}`) : null;

    const renderPlaceholder = () => {
        const initials = getInitials(user?.name || "");
        return (
            <View
                className="w-[60px] h-[60px] rounded-[30px] border-2 items-center justify-center"
                style={{
                    backgroundColor: colors.card,
                    borderColor: colors.primary
                }}
            >
                {initials ? (
                    <Text
                        className="text-2xl font-black"
                        style={{ color: colors.primary }}
                    >{initials}</Text>
                ) : (
                    <Ionicons name="person" size={28} color={colors.primary} />
                )}
            </View>
        );
    };

    return (
        <View className="flex-1" style={{ backgroundColor: colors.bg }}>
            <DrawerContentScrollView {...props} contentContainerStyle={{ paddingTop: 0 }}>
                {/* Header Section */}
                <View className="p-6 bg-[#1E293B] rounded-[20px] my-10 ">
                    {/* Header Top Bar */}
                    <View className="flex-row justify-between items-center mb-5">
                        <TouchableOpacity
                            onPress={() => props.navigation.closeDrawer()}
                            className="w-9 h-9 rounded-full bg-white/10 items-center justify-center"
                        >
                            <Ionicons name="close" size={22} color="white" />
                        </TouchableOpacity>

                        <TouchableOpacity
                            onPress={toggleDarkMode}
                            className="w-9 h-9 rounded-full bg-white/10 items-center justify-center"
                        >
                            <Ionicons
                                name={isDarkMode ? "sunny" : "moon"}
                                size={20}
                                color={isDarkMode ? "#FBBF24" : "white"}
                            />
                        </TouchableOpacity>
                    </View>

                    <View className="flex-col items-center gap-4">
                        {avatarSource && !imageError ? (
                            <Image
                                source={{ uri: avatarSource }}
                                className="w-[60px] h-[60px] rounded-[30px] border-2 border-white"
                                onError={() => setImageError(true)}
                            />
                        ) : renderPlaceholder()}
                        <View className="items-center">
                            <Text className="text-lg font-extrabold text-white" numberOfLines={1}>
                                {user?.name || "Rahul R"}
                            </Text>
                            <Text className="text-xs text-[#94A3B8]" numberOfLines={1}>
                                {user?.email || "rahul@example.com"}
                            </Text>
                        </View>
                    </View>
                </View>

                {/* Navigation Items */}
                <View className="px-3">
                    <DrawerItem
                        label="Home"
                        icon="home-outline"
                        route="/(drawer)/(tabs)"
                        isActive={pathname === "/" || pathname === "/home"}
                    />
                    <DrawerItem
                        label="Rooms"
                        icon="bed-outline"
                        route="/(drawer)/(tabs)/rooms"
                        isActive={pathname === "/rooms"}
                    />
                    <DrawerItem
                        label="Saved Places"
                        icon="heart-outline"
                        route="/(drawer)/(tabs)/saved"
                        isActive={pathname === "/saved"}
                    />
                    <DrawerItem
                        label="Profile"
                        icon="person-outline"
                        route="/(drawer)/(tabs)/profile"
                        isActive={pathname === "/profile"}
                    />
                    <DrawerItem
                        label="Contact Us"
                        icon="mail-outline"
                        route="/(drawer)/contact"
                        isActive={pathname === "/contact"}
                    />

                    <View className="h-[1px] my-3 mx-2" style={{ backgroundColor: colors.border }} />

                    <Text
                        className="text-[12px] font-bold ml-3 mb-2 uppercase tracking-[1px]"
                        style={{ color: colors.textSecondary }}
                    >
                        Support
                    </Text>

                    <DrawerItem
                        label="About Us"
                        icon="information-circle-outline"
                        route="/(drawer)/about"
                        isActive={pathname === "/about"}
                    />
                    <DrawerItem
                        label="Help & Support"
                        icon="help-circle-outline"
                        route="/support"
                        isActive={pathname === "/support"}
                    />
                    <DrawerItem
                        label="Privacy Policy"
                        icon="shield-checkmark-outline"
                        route="/privacy"
                        isActive={pathname === "/privacy"}
                    />
                </View>
            </DrawerContentScrollView>

            {/* Bottom Section */}
            <View className="p-5 border-t" style={{ borderTopColor: colors.border }}>
                <TouchableOpacity
                    onPress={handleLogout}
                    className={`flex-row items-center p-3 rounded-xl ${isDarkMode ? "bg-[#374151]" : "bg-[#FEF2F2]"}`}
                >
                    <Ionicons name="log-out-outline" size={22} color="#EF4444" />
                    <Text className="ml-3 font-bold text-[#EF4444] text-[15px]">Logout</Text>
                </TouchableOpacity>
            </View>
        </View>
    );
}
