import { useTheme } from '@/constants/ThemeContext';
import Footer from '@/src/components/common/Footer';
import { Ionicons } from '@expo/vector-icons';
import { DrawerActions } from '@react-navigation/native';
import { useNavigation } from 'expo-router';
import React, { useRef } from 'react';
import { Image, ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from "react-native-safe-area-context";

const AboutUs = () => {
    const { colors, isDarkMode } = useTheme();
    const navigation = useNavigation();
    const scrollViewRef = useRef<ScrollView>(null);

    const scrollToTop = () => {
        scrollViewRef.current?.scrollTo({ y: 0, animated: true });
    };

    return (
        <SafeAreaView className="flex-1" style={{ backgroundColor: colors.bg }} edges={['top']}>
            <View style={{ flexDirection: 'row', alignItems: 'center', padding: 16, backgroundColor: colors.card, borderBottomWidth: 1, borderBottomColor: colors.border }}>
                <TouchableOpacity onPress={() => navigation.dispatch(DrawerActions.openDrawer())}>
                    <Ionicons name="menu" size={28} color={colors.text} />
                </TouchableOpacity>
                <Text style={{ fontSize: 20, fontWeight: '800', marginLeft: 16, color: colors.text }}>About Us</Text>
            </View>

            <ScrollView ref={scrollViewRef} className="flex-1" showsVerticalScrollIndicator={false}>
                {/* Hero Section */}
                <View className="relative w-full h-64 mb-8">
                    <Image
                        source={{ uri: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?ixlib=rb-4.0.3&auto=format&fit=crop&w=1200&q=80' }}
                        className="w-full h-full"
                        resizeMode="cover"
                    />
                    <View className="absolute inset-0 bg-black/40 items-center justify-center p-6">
                        <Text className="text-white text-3xl font-extrabold text-center tracking-widest uppercase">Roomintel</Text>
                        <View className="h-1 w-20 bg-[#F1510C] mt-2" />
                    </View>
                </View>

                {/* Content Section */}
                <View className="px-6 mb-10">
                    <Text className="text-2xl font-bold mb-4" style={{ color: colors.text }}>Welcome to AvensStay</Text>
                    <Text className="text-base leading-6 mb-6" style={{ color: colors.textSecondary }}>
                        Our objective at AvensStay is to bring together our visitor's societies and spirits with our own, communicating enthusiasm and liberality in the food we share.
                    </Text>

                    <View className="p-6 rounded-2xl mb-8" style={{ backgroundColor: colors.card, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 4, elevation: 3 }}>
                        <Text className="text-lg font-bold mb-3" style={{ color: colors.text }}>Our Mission</Text>
                        <Text className="text-sm leading-5" style={{ color: colors.textSecondary }}>
                            To provide an unforgettable experience that combines luxury, comfort, and culture. We strive to make every guest feel at home while exploring the beauty of our surroundings.
                        </Text>
                    </View>

                    <Text className="text-xl font-bold mb-4" style={{ color: colors.text }}>Why Choose Us?</Text>
                    <View className="gap-y-4">
                        {[
                            { icon: 'star', title: 'Premium Service', desc: 'Excellence in every detail of your stay.' },
                            { icon: 'leaf', title: 'Eco-Friendly', desc: 'Sustainable practices for a greener future.' },
                            { icon: 'shield-checkmark', title: 'Safe & Secure', desc: 'Your safety is our top priority.' }
                        ].map((item, index) => (
                            <View key={index} className="flex-row items-start">
                                <View className="w-10 h-10 rounded-full bg-[#F1510C]/10 items-center justify-center mr-4">
                                    <Ionicons name={item.icon as any} size={20} color="#F1510C" />
                                </View>
                                <View className="flex-1">
                                    <Text className="text-base font-semibold" style={{ color: colors.text }}>{item.title}</Text>
                                    <Text className="text-sm" style={{ color: colors.textSecondary }}>{item.desc}</Text>
                                </View>
                            </View>
                        ))}
                    </View>
                </View>

                <Footer onScrollToTop={scrollToTop} />
            </ScrollView>
        </SafeAreaView>
    );
};

export default AboutUs;
