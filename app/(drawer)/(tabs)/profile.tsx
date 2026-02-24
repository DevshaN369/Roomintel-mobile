import { useTheme } from "@/constants/ThemeContext";
import { useAuthStore } from "@/src/store/useAuthStore";
import { Ionicons } from "@expo/vector-icons";
import { DrawerActions } from "@react-navigation/native";
import { useNavigation, useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { Alert, Dimensions, Image, KeyboardAvoidingView, Platform, ScrollView, Switch, Text, TextInput, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const { width } = Dimensions.get('window');
const isMobile = width < 768;

export default function ProfileScreen() {
    const router = useRouter();
    const navigation = useNavigation();
    const { isDarkMode, toggleDarkMode, colors } = useTheme();
    const { user, logout, updateUser } = useAuthStore();
    const [notificationsEnabled, setNotificationsEnabled] = useState(true);

    // Editing state
    const [isEditing, setIsEditing] = useState(false);
    const [formData, setFormData] = useState({
        name: user?.name || "",
        phone: user?.phone || "+91 9876543210",
        location: user?.location || "Not provided"
    });

    useEffect(() => {
        if (user) {
            setFormData({
                name: user.name || "",
                phone: user.phone || "+91 9876543210",
                location: user.location || "Not provided"
            });
        }
    }, [user]);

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

    const handleSaveChanges = async () => {
        try {
            await updateUser({
                ...user,
                name: formData.name,
                phone: formData.phone,
                location: formData.location
            });
            setIsEditing(false);
            Alert.alert("Success", "Profile updated successfully!");
        } catch (error) {
            Alert.alert("Error", "Failed to update profile.");
        }
    };

    const handleCancel = () => {
        setFormData({
            name: user?.name || "",
            phone: user?.phone || "+91 9876543210",
            location: user?.location || "Not provided"
        });
        setIsEditing(false);
    };

    const InfoField = ({ label, value, icon, editable = true, onChangeText }: any) => (
        <View className={`mb-4 ${width > 1024 ? 'w-[48%]' : 'w-full'}`}>
            <Text
                className="text-[11px] font-bold mb-2 uppercase tracking-[0.5px]"
                style={{ color: colors.textSecondary }}
            >
                {label}
            </Text>
            <View
                className={`flex-row items-center border rounded-lg px-3 h-12 ${isDarkMode ? "bg-[#1F2937]" : (isEditing && editable ? "bg-white" : "bg-[#F8FAFC]")}`}
                style={{ borderColor: isEditing && editable ? "#2E3F66" : colors.border }}
            >
                <Ionicons name={icon} size={18} color={colors.textSecondary} />
                <TextInput
                    value={value}
                    editable={isEditing && editable}
                    onChangeText={onChangeText}
                    placeholderTextColor={colors.textSecondary}
                    className="flex-1 ml-2.5 text-sm font-medium"
                    style={{ color: colors.text }}
                />
            </View>
        </View>
    );

    const SettingItem = ({ icon, title, value, onValueChange, iconColor = "#2563EB" }: any) => (
        <View className="flex-row items-center justify-between py-3 border-b" style={{ borderBottomColor: colors.border }}>
            <View className="flex-row items-center gap-3">
                <View className={`w-9 h-9 rounded-xl items-center justify-center ${isDarkMode ? "bg-[#374151]" : "bg-[#EFF6FF]"}`}>
                    <Ionicons name={icon} size={18} color={iconColor} />
                </View>
                <Text className="text-sm font-semibold" style={{ color: colors.text }}>{title}</Text>
            </View>
            <Switch
                trackColor={{ false: isDarkMode ? "#4B5563" : "#D1D5DB", true: "#bfdbfe" }}
                thumbColor={value ? "#2563EB" : "#f4f3f4"}
                onValueChange={onValueChange}
                value={value}
            />
        </View>
    );

    return (
        <SafeAreaView className="flex-1" style={{ backgroundColor: colors.bg }} edges={['top']}>
            <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                className="flex-1"
            >
                <ScrollView
                    showsVerticalScrollIndicator={false}
                    contentContainerStyle={{ paddingBottom: 40 }}
                >
                    {/* Dark Header */}
                    <View
                        className="bg-[#1E293B] pb-[60px] pt-6"
                        style={{ paddingHorizontal: isMobile ? 16 : 24 }}
                    >
                        <View className={`flex-row justify-between  mb-2.5 ${isMobile ? 'flex-col items-start gap-4' : ''}`}>
                            <View className="flex-row items-center gap-3">
                                <TouchableOpacity
                                    onPress={() => navigation.dispatch(DrawerActions.openDrawer())}
                                    className="w-12 h-12 rounded-full bg-white/10 items-center justify-center"
                                >
                                    <Ionicons name="menu" size={26} color="white" />
                                </TouchableOpacity>
                                <View>
                                    <Text className="font-extrabold text-white" style={{ fontSize: isMobile ? 22 : 28 }}>
                                        Welcome Back, <Text className="text-[#F1510C]">{user?.name?.split(' ')[0] || "Rahul"}</Text>
                                    </Text>
                                    <Text className="text-[12px] text-[#94A3B8]">Manage your account details and settings.</Text>
                                </View>
                            </View>
                            <TouchableOpacity
                                onPress={handleLogout}
                                className="flex-row items-center bg-white px-4 py-2.5 rounded-lg"
                                style={{ alignSelf: isMobile ? 'flex-start' : 'center' }}
                            >
                                <Ionicons name="log-out" size={18} color="#EF4444" />
                                <Text className="ml-2 font-bold text-[#EF4444] text-[13px]">LOGOUT</Text>
                            </TouchableOpacity>
                        </View>
                    </View>

                    <View
                        className={`-mt-[30px] gap-6 ${width > 1024 ? 'flex-row' : 'flex-col'}`}
                        style={{ paddingHorizontal: isMobile ? 16 : 24 }}
                    >
                        {/* Profile Info Section */}
                        <View className="flex-1 w-full self-center" style={{ maxWidth: width > 1200 ? 1000 : '100%' }}>
                            {/* Profile Header Card */}
                            <View
                                className={`rounded-2xl shadow-lg elevation-5 mb-6 flex-row items-center p-6 gap-6 ${isMobile ? 'flex-col' : ''}`}
                                style={{ backgroundColor: colors.card }}
                            >
                                <View className="relative">
                                    <Image
                                        source={{ uri: user?.avatar || "https://images.unsplash.com/photo-1544005313-94ddf0286df2?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&q=80" }}
                                        className="w-[100px] h-[100px] rounded-[50px] border-4"
                                        style={{ borderColor: isDarkMode ? "#374151" : "#F1F5F9" }}
                                    />
                                    <TouchableOpacity
                                        className="absolute bottom-0.5 right-0.5 bg-[#F1510C] w-8 h-8 rounded-full items-center justify-center border-[3px]"
                                        style={{ borderColor: colors.card }}
                                    >
                                        <Ionicons name="camera" size={16} color="white" />
                                    </TouchableOpacity>
                                </View>

                                <View className={`flex-1 ${isMobile ? 'items-center' : 'items-start'}`}>
                                    <View className="flex-row items-center gap-3">
                                        <Text className="text-2xl font-extrabold" style={{ color: colors.text }}>{user?.name || "Rahul R"}</Text>
                                        <View className={`px-3 py-1 rounded-xl ${isDarkMode ? 'bg-[#1E293B]' : 'bg-[#F1F5F9]'}`}>
                                            <Text className="text-[11px] font-bold text-[#F1510C] tracking-[0.5px]">ACTIVE</Text>
                                        </View>
                                    </View>
                                    <Text className="text-sm mt-1" style={{ color: colors.textSecondary }}>{user?.email || "rahulinfotech058@gmail.com"}</Text>

                                    <View className="flex-row gap-6 mt-4">
                                        <View className={isMobile ? 'items-center' : 'items-start'}>
                                            <Text className="text-lg font-extrabold" style={{ color: colors.text }}>2</Text>
                                            <Text className="text-[11px] font-semibold" style={{ color: colors.textSecondary }}>BOOKINGS</Text>
                                        </View>
                                        <View className="w-[1px] h-full" style={{ backgroundColor: colors.border }} />
                                        <View className={isMobile ? 'items-center' : 'items-start'}>
                                            <Text className="text-lg font-extrabold" style={{ color: colors.text }}>5</Text>
                                            <Text className="text-[11px] font-semibold" style={{ color: colors.textSecondary }}>SAVED</Text>
                                        </View>
                                    </View>
                                </View>
                            </View>

                            {/* Detailed Info Form */}
                            <View
                                className="rounded-2xl shadow-lg elevation-5 mb-6"
                                style={{ backgroundColor: colors.card, padding: isMobile ? 20 : 28 }}
                            >
                                <View className={`flex-row justify-between items-center mb-6 gap-4 ${isMobile ? 'flex-col items-start' : ''}`}>
                                    <View>
                                        <Text className="text-xl font-extrabold" style={{ color: colors.text }}>Account Details</Text>
                                        <Text className="text-[13px] mt-0.5" style={{ color: colors.textSecondary }}>Securely manage your personal information.</Text>
                                    </View>

                                    {!isEditing ? (
                                        <TouchableOpacity
                                            onPress={() => setIsEditing(true)}
                                            className={`flex-row items-center bg-[#2E3F66] px-4 py-2.5 rounded-lg justify-center ${isMobile ? 'w-full' : ''}`}
                                        >
                                            <Ionicons name="pencil" size={14} color="white" />
                                            <Text className="ml-2 text-white font-bold text-sm">Edit Info</Text>
                                        </TouchableOpacity>
                                    ) : (
                                        <View className={`flex-row gap-2.5 ${isMobile ? 'w-full' : ''}`}>
                                            <TouchableOpacity
                                                onPress={handleCancel}
                                                className={`px-4 py-2.5 rounded-lg border items-center justify-center ${isMobile ? 'flex-1' : ''}`}
                                                style={{ borderColor: colors.border }}
                                            >
                                                <Text className="font-bold text-sm" style={{ color: colors.text }}>Cancel</Text>
                                            </TouchableOpacity>
                                            <TouchableOpacity
                                                onPress={handleSaveChanges}
                                                className={`bg-[#F1510C] px-4 py-2.5 rounded-lg items-center justify-center ${isMobile ? 'flex-1' : ''}`}
                                            >
                                                <Text className="text-white font-bold text-sm">Save</Text>
                                            </TouchableOpacity>
                                        </View>
                                    )}
                                </View>

                                <View className="h-[1px] mb-6" style={{ backgroundColor: colors.border }} />

                                <View className="flex-row flex-wrap justify-between">
                                    <InfoField
                                        label="Full Name"
                                        value={formData.name}
                                        icon="person-outline"
                                        onChangeText={(text: string) => setFormData({ ...formData, name: text })}
                                    />
                                    <InfoField
                                        label="Email Address"
                                        value={user?.email || "rahulinfotech058@gmail.com"}
                                        icon="mail-outline"
                                        editable={false}
                                    />
                                    <InfoField
                                        label="Phone Number"
                                        value={formData.phone}
                                        icon="call-outline"
                                        onChangeText={(text: string) => setFormData({ ...formData, phone: text })}
                                    />
                                    <InfoField
                                        label="Location / Address"
                                        value={formData.location}
                                        icon="location-outline"
                                        onChangeText={(text: string) => setFormData({ ...formData, location: text })}
                                    />
                                </View>
                            </View>

                            {/* App Settings Section */}
                            <View
                                className="rounded-2xl shadow-lg elevation-5"
                                style={{ backgroundColor: colors.card, padding: isMobile ? 20 : 28 }}
                            >
                                <Text className="text-lg font-extrabold mb-4" style={{ color: colors.text }}>Preferences</Text>
                                <SettingItem
                                    icon="notifications-outline"
                                    title="Push Notifications"
                                    value={notificationsEnabled}
                                    onValueChange={setNotificationsEnabled}
                                />
                                <SettingItem
                                    icon="moon-outline"
                                    title="Dark Mode"
                                    value={isDarkMode}
                                    onValueChange={toggleDarkMode}
                                    iconColor="#F59E0B"
                                />
                            </View>
                        </View>
                    </View>
                </ScrollView>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
}
