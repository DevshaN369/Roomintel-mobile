import { useTheme } from "@/constants/ThemeContext";
import { useAuthStore } from "@/src/store/useAuthStore";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { Alert, Dimensions, Image, KeyboardAvoidingView, Platform, ScrollView, Switch, Text, TextInput, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const { width } = Dimensions.get('window');
const isMobile = width < 768;

export default function ProfileScreen() {
    const router = useRouter();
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
        <View style={{ marginBottom: 16, width: width > 1024 ? '48%' : '100%' }}>
            <Text style={{ fontSize: 11, fontWeight: "700", color: colors.textSecondary, letterSpacing: 0.5, marginBottom: 8, textTransform: 'uppercase' }}>
                {label}
            </Text>
            <View style={{
                flexDirection: 'row',
                alignItems: 'center',
                backgroundColor: isDarkMode ? "#1F2937" : (isEditing && editable ? "white" : "#F8FAFC"),
                borderWidth: 1,
                borderColor: isEditing && editable ? "#2E3F66" : colors.border,
                borderRadius: 8,
                paddingHorizontal: 12,
                height: 48
            }}>
                <Ionicons name={icon} size={18} color={colors.textSecondary} />
                <TextInput
                    value={value}
                    editable={isEditing && editable}
                    onChangeText={onChangeText}
                    placeholderTextColor={colors.textSecondary}
                    style={{
                        flex: 1,
                        marginLeft: 10,
                        fontSize: 14,
                        color: colors.text,
                        fontWeight: '500'
                    }}
                />
            </View>
        </View>
    );

    const SettingItem = ({ icon, title, value, onValueChange, iconColor = "#2563EB" }: any) => (
        <View style={{
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
            paddingVertical: 12,
            borderBottomWidth: 1,
            borderBottomColor: colors.border
        }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                <View style={{
                    width: 36,
                    height: 36,
                    borderRadius: 10,
                    backgroundColor: isDarkMode ? "#374151" : "#EFF6FF",
                    alignItems: 'center',
                    justifyContent: 'center'
                }}>
                    <Ionicons name={icon} size={18} color={iconColor} />
                </View>
                <Text style={{ fontSize: 14, fontWeight: '600', color: colors.text }}>{title}</Text>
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
        <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }} edges={['top']}>
            <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                style={{ flex: 1 }}
            >
                <ScrollView
                    showsVerticalScrollIndicator={false}
                    contentContainerStyle={{ paddingBottom: 40 }}
                >
                    {/* Dark Header */}
                    <View style={{
                        backgroundColor: "#1E293B",
                        paddingHorizontal: isMobile ? 16 : 24,
                        paddingTop: 24,
                        paddingBottom: 60,
                        flexDirection: isMobile ? 'column' : 'row',
                        justifyContent: 'space-between',
                        alignItems: isMobile ? 'flex-start' : 'center',
                        gap: 16
                    }}>
                        <View style={{ flex: 1 }}>
                            <Text style={{ fontSize: isMobile ? 26 : 32, fontWeight: "800", color: "white" }}>
                                Welcome Back, <Text style={{ color: "#F1510C" }}>{user?.name?.split(' ')[0] || "Rahul"}</Text>
                            </Text>
                            <Text style={{ fontSize: 13, color: "#94A3B8", marginTop: 6, lineHeight: 18 }}>
                                Manage your bookings, check loyalty status, and update details.
                            </Text>
                        </View>
                        <TouchableOpacity
                            onPress={handleLogout}
                            style={{
                                flexDirection: 'row',
                                alignItems: 'center',
                                backgroundColor: 'white',
                                paddingHorizontal: 16,
                                paddingVertical: 10,
                                borderRadius: 8,
                                alignSelf: isMobile ? 'flex-start' : 'center'
                            }}
                        >
                            <Ionicons name="log-out" size={20} color="#EF4444" />
                            <Text style={{ marginLeft: 8, fontWeight: '700', color: '#EF4444', fontSize: 13 }}>LOGOUT</Text>
                        </TouchableOpacity>
                    </View>

                    <View style={{
                        paddingHorizontal: isMobile ? 16 : 24,
                        marginTop: -30,
                        flexDirection: width > 1024 ? 'row' : 'column',
                        gap: 24
                    }}>
                        {/* Profile Info Section (Centered if no sidebar) */}
                        <View style={{ flex: 1, maxWidth: width > 1200 ? 1000 : '100%', alignSelf: 'center', width: '100%' }}>
                            {/* Profile Header Card */}
                            <View style={{
                                backgroundColor: colors.card,
                                borderRadius: 16,
                                overflow: 'hidden',
                                shadowColor: "#000",
                                shadowOffset: { width: 0, height: 4 },
                                shadowOpacity: 0.1,
                                shadowRadius: 12,
                                elevation: 5,
                                marginBottom: 24,
                                flexDirection: isMobile ? 'column' : 'row',
                                alignItems: 'center',
                                padding: 24,
                                gap: 24
                            }}>
                                <View style={{ position: 'relative' }}>
                                    <Image
                                        source={{ uri: user?.avatar || "https://images.unsplash.com/photo-1544005313-94ddf0286df2?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&q=80" }}
                                        style={{ width: 100, height: 100, borderRadius: 50, borderWidth: 4, borderColor: isDarkMode ? "#374151" : "#F1F5F9" }}
                                    />
                                    <TouchableOpacity style={{
                                        position: 'absolute',
                                        bottom: 2,
                                        right: 2,
                                        backgroundColor: '#F1510C',
                                        width: 32,
                                        height: 32,
                                        borderRadius: 16,
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        borderWidth: 3,
                                        borderColor: colors.card
                                    }}>
                                        <Ionicons name="camera" size={16} color="white" />
                                    </TouchableOpacity>
                                </View>

                                <View style={{ flex: 1, alignItems: isMobile ? 'center' : 'flex-start' }}>
                                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                                        <Text style={{ fontSize: 24, fontWeight: '800', color: colors.text }}>{user?.name || "Rahul R"}</Text>
                                        <View style={{ backgroundColor: isDarkMode ? '#1E293B' : '#F1F5F9', paddingHorizontal: 12, paddingVertical: 4, borderRadius: 12 }}>
                                            <Text style={{ fontSize: 11, fontWeight: '700', color: '#F1510C', letterSpacing: 0.5 }}>ACTIVE</Text>
                                        </View>
                                    </View>
                                    <Text style={{ fontSize: 14, color: colors.textSecondary, marginTop: 4 }}>{user?.email || "rahulinfotech058@gmail.com"}</Text>

                                    <View style={{ flexDirection: 'row', gap: 24, marginTop: 16 }}>
                                        <View style={{ alignItems: isMobile ? 'center' : 'flex-start' }}>
                                            <Text style={{ fontSize: 18, fontWeight: '800', color: colors.text }}>2</Text>
                                            <Text style={{ fontSize: 11, color: colors.textSecondary, fontWeight: '600' }}>BOOKINGS</Text>
                                        </View>
                                        <View style={{ width: 1, backgroundColor: colors.border, height: '100%' }} />
                                        <View style={{ alignItems: isMobile ? 'center' : 'flex-start' }}>
                                            <Text style={{ fontSize: 18, fontWeight: '800', color: colors.text }}>5</Text>
                                            <Text style={{ fontSize: 11, color: colors.textSecondary, fontWeight: '600' }}>SAVED</Text>
                                        </View>
                                    </View>
                                </View>
                            </View>

                            {/* Detailed Info Form */}
                            <View style={{
                                backgroundColor: colors.card,
                                borderRadius: 16,
                                padding: isMobile ? 20 : 28,
                                shadowColor: "#000",
                                shadowOffset: { width: 0, height: 4 },
                                shadowOpacity: 0.1,
                                shadowRadius: 12,
                                elevation: 5,
                                marginBottom: 24
                            }}>
                                <View style={{
                                    flexDirection: isMobile ? 'column' : 'row',
                                    justifyContent: 'space-between',
                                    alignItems: isMobile ? 'flex-start' : 'center',
                                    marginBottom: 24,
                                    gap: 16
                                }}>
                                    <View>
                                        <Text style={{ fontSize: 20, fontWeight: '800', color: colors.text }}>Account Details</Text>
                                        <Text style={{ fontSize: 13, color: colors.textSecondary, marginTop: 2 }}>Securely manage your personal information.</Text>
                                    </View>

                                    {!isEditing ? (
                                        <TouchableOpacity
                                            onPress={() => setIsEditing(true)}
                                            style={{
                                                flexDirection: 'row',
                                                alignItems: 'center',
                                                backgroundColor: '#2E3F66',
                                                paddingHorizontal: 16,
                                                paddingVertical: 10,
                                                borderRadius: 8,
                                                width: isMobile ? '100%' : 'auto',
                                                justifyContent: 'center'
                                            }}
                                        >
                                            <Ionicons name="pencil" size={14} color="white" />
                                            <Text style={{ marginLeft: 8, color: 'white', fontWeight: '700', fontSize: 14 }}>Edit Info</Text>
                                        </TouchableOpacity>
                                    ) : (
                                        <View style={{ flexDirection: 'row', gap: 10, width: isMobile ? '100%' : 'auto' }}>
                                            <TouchableOpacity
                                                onPress={handleCancel}
                                                style={{
                                                    flex: isMobile ? 1 : 0,
                                                    paddingHorizontal: 16,
                                                    paddingVertical: 10,
                                                    borderRadius: 8,
                                                    borderWidth: 1,
                                                    borderColor: colors.border,
                                                    alignItems: 'center',
                                                    justifyContent: 'center'
                                                }}
                                            >
                                                <Text style={{ color: colors.text, fontWeight: '700', fontSize: 14 }}>Cancel</Text>
                                            </TouchableOpacity>
                                            <TouchableOpacity
                                                onPress={handleSaveChanges}
                                                style={{
                                                    flex: isMobile ? 1 : 0,
                                                    backgroundColor: '#F1510C',
                                                    paddingHorizontal: 16,
                                                    paddingVertical: 10,
                                                    borderRadius: 8,
                                                    alignItems: 'center',
                                                    justifyContent: 'center'
                                                }}
                                            >
                                                <Text style={{ color: 'white', fontWeight: '700', fontSize: 14 }}>Save</Text>
                                            </TouchableOpacity>
                                        </View>
                                    )}
                                </View>

                                <View style={{ height: 1, backgroundColor: colors.border, marginBottom: 24 }} />

                                <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' }}>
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
                            <View style={{
                                backgroundColor: colors.card,
                                borderRadius: 16,
                                padding: isMobile ? 20 : 28,
                                shadowColor: "#000",
                                shadowOffset: { width: 0, height: 4 },
                                shadowOpacity: 0.1,
                                shadowRadius: 12,
                                elevation: 5,
                            }}>
                                <Text style={{ fontSize: 18, fontWeight: '800', color: colors.text, marginBottom: 16 }}>Preferences</Text>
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
