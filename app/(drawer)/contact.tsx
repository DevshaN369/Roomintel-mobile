import { useTheme } from "@/constants/ThemeContext";
import { Ionicons } from "@expo/vector-icons";
import { DrawerActions } from "@react-navigation/native";
import { useNavigation } from "expo-router";
import React, { useState } from "react";
import {
    ImageBackground,
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    Text,
    TextInput,
    TouchableOpacity,
    View
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function ContactScreen() {
    const { colors, isDarkMode } = useTheme();
    const navigation = useNavigation();
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        phone: '',
        subject: '',
        message: ''
    });

    return (
        <SafeAreaView className="flex-1" style={{ backgroundColor: colors.bg }} edges={['top']}>
            <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                className="flex-1"
            >
                <ScrollView showsVerticalScrollIndicator={false}>
                    {/* Hero Header */}
                    <ImageBackground
                        source={{ uri: "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80" }}
                        className="h-[250px] w-full"
                    >
                        <View className="flex-1 bg-black/40 items-center justify-center pt-5">
                            <TouchableOpacity
                                onPress={() => navigation.dispatch(DrawerActions.openDrawer())}
                                className="absolute top-5 left-5 w-10 h-10 rounded-full bg-white/20 items-center justify-center"
                            >
                                <Ionicons name="menu" size={28} color="white" />
                            </TouchableOpacity>
                            <Text className="text-3xl font-extrabold text-white tracking-widest mb-2.5">Contact Us</Text>
                        </View>
                    </ImageBackground>

                    {/* Main Content Card */}
                    <View className="mx-4 rounded-3xl p-6 shadow-xl -mt-10 elevation-10" style={{ backgroundColor: colors.card }}>
                        <View className="flex-row items-center mb-3">
                            <View className="w-5 h-[2px] bg-[#F1510C] mr-2" />
                            <Text className="text-[#F1510C] text-xs font-extrabold tracking-widest">GET IN TOUCH</Text>
                        </View>

                        <Text className="text-2xl font-extrabold leading-8 mb-4" style={{ color: colors.text }}>Drop a message for any query</Text>
                        <Text className="text-sm leading-5 mb-6" style={{ color: colors.textSecondary }}>
                            Our objective at AvensStay is to bring together our visitor's societies and spirits with our own, communicating enthusiasm and liberality in the food we share.
                        </Text>

                        {/* Form */}
                        <View className="gap-3">
                            <TextInput
                                placeholder="Your Name *"
                                placeholderTextColor={colors.textSecondary}
                                className="h-[52px] border rounded-lg px-4 text-sm"
                                style={{ borderColor: colors.border, color: colors.text }}
                                value={formData.name}
                                onChangeText={(text) => setFormData({ ...formData, name: text })}
                            />
                            <TextInput
                                placeholder="Your Email *"
                                placeholderTextColor={colors.textSecondary}
                                className="h-[52px] border rounded-lg px-4 text-sm"
                                style={{ borderColor: colors.border, color: colors.text }}
                                keyboardType="email-address"
                                value={formData.email}
                                onChangeText={(text) => setFormData({ ...formData, email: text })}
                            />
                            <TextInput
                                placeholder="Phone Number"
                                placeholderTextColor={colors.textSecondary}
                                className="h-[52px] border rounded-lg px-4 text-sm"
                                style={{ borderColor: colors.border, color: colors.text }}
                                keyboardType="phone-pad"
                                value={formData.phone}
                                onChangeText={(text) => setFormData({ ...formData, phone: text })}
                            />
                            <TextInput
                                placeholder="Subject"
                                placeholderTextColor={colors.textSecondary}
                                className="h-[52px] border rounded-lg px-4 text-sm"
                                style={{ borderColor: colors.border, color: colors.text }}
                                value={formData.subject}
                                onChangeText={(text) => setFormData({ ...formData, subject: text })}
                            />
                            <TextInput
                                placeholder="Write a message *"
                                placeholderTextColor={colors.textSecondary}
                                className="h-[120px] border rounded-lg px-4 pt-4 text-sm"
                                style={{ borderColor: colors.border, color: colors.text, textAlignVertical: 'top' }}
                                multiline
                                numberOfLines={4}
                                value={formData.message}
                                onChangeText={(text) => setFormData({ ...formData, message: text })}
                            />

                            <TouchableOpacity className="bg-[#BD3B3B] h-[52px] rounded-lg items-center justify-center mt-3">
                                <Text className="text-white text-sm font-bold tracking-widest">SEND A MESSAGE</Text>
                            </TouchableOpacity>
                        </View>

                        <View className="h-[1px] my-8" style={{ backgroundColor: colors.border }} />

                        {/* Info Section */}
                        <View className="gap-2">
                            <Text className="text-lg font-bold" style={{ color: colors.text }}>AvensStay —</Text>
                            <Text className="text-sm" style={{ color: colors.textSecondary }}>contact@avensstay.com</Text>

                            <Text className="text-lg font-bold mt-6" style={{ color: colors.text }}>Reception Phone No. —</Text>
                            <View className="flex-row items-center mt-2">
                                <Ionicons name="call" size={16} color="#F1510C" />
                                <Text className="text-[#F1510C] text-[15px] font-bold ml-2">+1 (555) 123-4567</Text>
                            </View>

                            <View className="mt-3 gap-1">
                                <Text className="text-sm font-semibold" style={{ color: colors.textSecondary }}>Check in: 2:00 PM</Text>
                                <Text className="text-sm font-semibold" style={{ color: colors.textSecondary }}>Check out: 11:00 AM</Text>
                            </View>
                        </View>
                    </View>

                    <View className="h-10" />
                </ScrollView>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
}
