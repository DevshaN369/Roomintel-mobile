import { useRouter } from 'expo-router';
import React from 'react';
import { Image, Text, TouchableOpacity, View } from 'react-native';
import { useTheme } from '../../../constants/ThemeContext';

const AboutSection = () => {
    const { colors } = useTheme();
    const router = useRouter();

    return (
        <View style={{ backgroundColor: colors.bg }} className="py-12">
            <View className="px-6 mb-12">
                <View className="flex-row items-center gap-2 mb-4">
                    <View className="w-12 h-[2px] bg-[#c23535]" />
                    <Text className="text-[#c23535] text-xs font-bold tracking-[0.2em] uppercase">
                        Welcome to Greenview Resort
                    </Text>
                </View>

                <Text style={{ fontFamily: 'Georgia', color: colors.text }} className="text-3xl font-bold leading-tight mb-6">
                    Where luxury meets nature, and every moment is refined
                </Text>

                <Text style={{ color: colors.textSecondary }} className="text-sm leading-relaxed mb-8">
                    At Greenview Resort, our goal is to create a memorable experience where comfort, nature, and heartfelt hospitality come together. We believe in welcoming every guest not just as a visitor, but as part of our extended family—sharing warmth, care, and unforgettable moments.
                </Text>

                <View className="flex-row items-center gap-4">
                    <TouchableOpacity
                        onPress={() => router.push('/about' as any)}
                        className="bg-[#c23535] px-6 py-3 rounded-md"
                    >
                        <Text className="text-white font-bold uppercase tracking-widest text-xs">Discover More</Text>
                    </TouchableOpacity>
                    <Text style={{ color: colors.textSecondary }} className="text-2xl font-cursive italic opacity-60">Greenview Resort</Text>
                </View>
            </View>

            <View className="h-[300px] w-full px-4">
                <Image
                    source={{ uri: "https://images.unsplash.com/photo-1571896349842-33c89424de2d?q=80&w=1920&auto=format&fit=crop" }}
                    className="w-full h-full rounded-2xl"
                    resizeMode="cover"
                />
            </View>

            <View className="mx-6 mt-8 p-8 rounded-2xl shadow-lg" style={{ backgroundColor: colors.primary }}>
                <Text className="text-white text-xl font-medium leading-snug mb-4">
                    A Luxurious Way to Meet with nature. The comfort and the needs of our guests come before all else here.
                </Text>
                <Text className="text-gray-300 text-sm mb-6">
                    We have varieties of rooms and suites according to your needs.
                </Text>
                <TouchableOpacity
                    onPress={() => router.push('/rooms' as any)}
                    className="bg-[#c23535] px-6 py-3 rounded-md w-fit"
                >
                    <Text className="text-white font-bold uppercase tracking-widest text-xs">View Rooms</Text>
                </TouchableOpacity>
            </View>
        </View>
    );
};

export default AboutSection;
