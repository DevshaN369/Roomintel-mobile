import { useTheme } from "@/constants/ThemeContext";
import { useCartStore } from "@/src/store/useCartStore";
import { useContactUsStore } from "@/src/store/useContactUsStore";
import { Ionicons } from "@expo/vector-icons";
import { DrawerActions } from "@react-navigation/native";
import { useNavigation } from "expo-router";
import React, { useEffect, useState, useCallback } from "react";
import {
    ActivityIndicator,
    Alert,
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
    const { colors } = useTheme();
    const navigation = useNavigation();

    const {
        isSubmitting,
        isSubmitted,
        submitContactForm,
        resetSubmission,
        fetchSettings,
        contact
    } = useContactUsStore();

    const { fetchCart } = useCartStore();

    const [formData, setFormData] = useState({
        name: '',
        email: '',
        phone: '',
        subject: '',
        message: ''
    });

    const [errors, setErrors] = useState<Record<string, string>>({});

    useEffect(() => {
        fetchSettings();
        fetchCart();
        return () => resetSubmission(); // Reset when leaving the screen
    }, []);

    const validate = () => {
        let newErrors: Record<string, string> = {};
        if (!formData.name.trim()) newErrors.name = "Name is required";
        if (!formData.email.trim()) {
            newErrors.email = "Email is required";
        } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
            newErrors.email = "Email is invalid";
        }
        if (!formData.message.trim()) newErrors.message = "Message is required";

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = async () => {
        const isValid = validate();
        if (!isValid) return;

        try {
            const result = await submitContactForm(formData);
            if (!result.success) {
                Alert.alert("Error", result.message || "Failed to send message. Please try again.");
            }
        } catch (error) {
            Alert.alert("Error", "An unexpected error occurred. Please try again.");
        }
    };

    const handleSendAnother = useCallback(() => {
        setFormData({
            name: '',
            email: '',
            phone: '',
            subject: '',
            message: ''
        });
        setErrors({});
        resetSubmission();
    }, [resetSubmission]);

    return (
        <SafeAreaView className="flex-1" style={{ backgroundColor: colors.bg }} edges={['top']}>
            <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : undefined}
                className="flex-1"
            >
                <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ flexGrow: 1 }}>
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
                    <View className="mx-4 rounded-3xl p-6 shadow-xl -mt-10 mb-10 elevation-10" style={{ backgroundColor: colors.card }}>
                        <View className="flex-row items-center mb-3">
                            <View className="w-5 h-[2px] bg-[#F1510C] mr-2" />
                            <Text className="text-[#F1510C] text-xs font-extrabold tracking-widest">GET IN TOUCH</Text>
                        </View>

                        <Text className="text-2xl font-extrabold leading-8 mb-4" style={{ color: colors.text }}>Drop a message for any query</Text>
                        <Text className="text-sm leading-5 mb-6" style={{ color: colors.textSecondary }}>
                            Our objective at AvensStay is to bring together our visitor's societies and spirits with our own, communicating enthusiasm and liberality in the food we share.
                        </Text>

                        {isSubmitted ? (
                            <View className="items-center py-10">
                                <View className="w-20 h-20 rounded-full bg-green-100 items-center justify-center mb-6">
                                    <Ionicons name="checkmark-circle" size={50} color="#10b981" />
                                </View>
                                <Text className="text-xl font-bold mb-4 text-center" style={{ color: colors.text }}>Thank you! Your inquiry has been received.</Text>
                                <TouchableOpacity
                                    onPress={handleSendAnother}
                                    className="bg-[#BD3B3B] px-8 h-[52px] rounded-lg items-center justify-center mt-4"
                                >
                                    <Text className="text-white text-sm font-bold tracking-widest">SEND ANOTHER MESSAGE</Text>
                                </TouchableOpacity>
                            </View>
                        ) : (
                            /* Form */
                            <View className="gap-3">
                                <View>
                                    <TextInput
                                        placeholder="Your Name *"
                                        placeholderTextColor={colors.textSecondary}
                                        className="h-[52px] border rounded-lg px-4 text-sm"
                                        style={{ borderColor: errors.name ? '#ef4444' : colors.border, color: colors.text }}
                                        value={formData.name}
                                        onChangeText={(text) => {
                                            setFormData(prev => ({ ...prev, name: text }));
                                            if (errors.name) setErrors(prev => ({ ...prev, name: '' }));
                                        }}
                                    />
                                    {errors.name ? <Text className="text-[#ef4444] text-[10px] mt-1 ml-1">{errors.name}</Text> : null}
                                </View>

                                <View>
                                    <TextInput
                                        placeholder="Your Email *"
                                        placeholderTextColor={colors.textSecondary}
                                        className="h-[52px] border rounded-lg px-4 text-sm"
                                        style={{ borderColor: errors.email ? '#ef4444' : colors.border, color: colors.text }}
                                        keyboardType="email-address"
                                        autoCapitalize="none"
                                        value={formData.email}
                                        onChangeText={(text) => {
                                            setFormData(prev => ({ ...prev, email: text }));
                                            if (errors.email) setErrors(prev => ({ ...prev, email: '' }));
                                        }}
                                    />
                                    {errors.email ? <Text className="text-[#ef4444] text-[10px] mt-1 ml-1">{errors.email}</Text> : null}
                                </View>

                                <View>
                                    <TextInput
                                        placeholder="Phone Number"
                                        placeholderTextColor={colors.textSecondary}
                                        className="h-[52px] border rounded-lg px-4 text-sm"
                                        style={{ borderColor: colors.border, color: colors.text }}
                                        keyboardType="phone-pad"
                                        value={formData.phone}
                                        onChangeText={(text) => setFormData(prev => ({ ...prev, phone: text }))}
                                    />
                                </View>

                                <View>
                                    <TextInput
                                        placeholder="Subject"
                                        placeholderTextColor={colors.textSecondary}
                                        className="h-[52px] border rounded-lg px-4 text-sm"
                                        style={{ borderColor: colors.border, color: colors.text }}
                                        value={formData.subject}
                                        onChangeText={(text) => setFormData(prev => ({ ...prev, subject: text }))}
                                    />
                                </View>

                                <View>
                                    <TextInput
                                        placeholder="Write a message *"
                                        placeholderTextColor={colors.textSecondary}
                                        className="h-[120px] border rounded-lg px-4 pt-4 text-sm"
                                        style={{ borderColor: errors.message ? '#ef4444' : colors.border, color: colors.text, textAlignVertical: 'top' }}
                                        multiline
                                        numberOfLines={4}
                                        value={formData.message}
                                        onChangeText={(text) => {
                                            setFormData(prev => ({ ...prev, message: text }));
                                            if (errors.message) setErrors(prev => ({ ...prev, message: '' }));
                                        }}
                                    />
                                    {errors.message ? <Text className="text-[#ef4444] text-[10px] mt-1 ml-1">{errors.message}</Text> : null}
                                </View>

                                <View className="flex-row gap-3 mt-3">
                                    <TouchableOpacity
                                        onPress={() => navigation.goBack()}
                                        className="flex-1 h-[52px] rounded-lg items-center justify-center border border-gray-300"
                                        disabled={isSubmitting}
                                    >
                                        <Text className="text-gray-500 text-sm font-bold tracking-widest">CANCEL</Text>
                                    </TouchableOpacity>
                                    <TouchableOpacity
                                        onPress={handleSubmit}
                                        className="bg-[#BD3B3B] flex-1 h-[52px] rounded-lg items-center justify-center"
                                        disabled={isSubmitting}
                                    >
                                        {isSubmitting ? (
                                            <ActivityIndicator color="white" />
                                        ) : (
                                            <Text className="text-white text-sm font-bold tracking-widest">SEND MESSAGE</Text>
                                        )}
                                    </TouchableOpacity>
                                </View>
                            </View>
                        )}

                        <View className="h-[1px] my-8" style={{ backgroundColor: colors.border }} />

                        {/* Info Section */}
                        <View className="gap-2">
                            <Text className="text-lg font-bold" style={{ color: colors.text }}>{contact?.companyName || 'AvensStay'} —</Text>
                            <Text className="text-sm" style={{ color: colors.textSecondary }}>{contact?.contactEmail || 'contact@avensstay.com'}</Text>

                            <Text className="text-lg font-bold mt-6" style={{ color: colors.text }}>Reception Phone No. —</Text>
                            <View className="flex-row items-center mt-2">
                                <Ionicons name="call" size={16} color="#F1510C" />
                                <Text className="text-[#F1510C] text-[15px] font-bold ml-2">{contact?.contactPhone || '+1 (555) 123-4567'}</Text>
                            </View>

                            <View className="mt-3 gap-1">
                                <Text className="text-sm font-semibold" style={{ color: colors.textSecondary }}>Check in: {contact?.checkIn || '2:00 PM'}</Text>
                                <Text className="text-sm font-semibold" style={{ color: colors.textSecondary }}>Check out: {contact?.checkOut || '11:00 AM'}</Text>
                            </View>
                        </View>
                    </View>
                </ScrollView>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
}
