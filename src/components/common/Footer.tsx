import { useTheme } from '@/constants/ThemeContext';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { Image, Text, TextInput, TouchableOpacity, View } from 'react-native';

interface FooterProps {
    onScrollToTop?: () => void;
}

const Footer = ({ onScrollToTop }: FooterProps) => {
    const { colors, isDarkMode } = useTheme();
    const router = useRouter();
    const [email, setEmail] = useState('');

    const galleryImages = [
        require('@/assets/images/gallery/image-1.avif'),
        require('@/assets/images/gallery/image-2.jpg'),
        require('@/assets/images/gallery/image-3.jpg'),
        require('@/assets/images/rooms/room-1.jpg'),
        require('@/assets/images/rooms/room-2.jpg'),
        require('@/assets/images/rooms/room-3.jpg'),
    ];

    const quickLinks = [
        { label: 'About Us', route: '/(drawer)/about' },
        { label: 'Rooms', route: '/(drawer)/(tabs)/rooms' },
        { label: 'Gallery', route: '/(drawer)/(tabs)/index' },
        { label: 'Contact Us', route: '/(drawer)/contact' },
    ];

    return (
        <View className="py-10 px-6" style={{ backgroundColor: colors.card }}>
            {/* Gallery Grid */}
            <View className="flex-row flex-wrap justify-between mb-12">
                {galleryImages.map((img, index) => (
                    <View key={index} className="w-[48%] aspect-square mb-4 rounded-xl overflow-hidden">
                        <Image source={img} className="w-full h-full" resizeMode="cover" />
                    </View>
                ))}
            </View>

            {/* Branding */}
            <View className="mb-10">
                <Text className="text-xl font-bold mb-8" style={{ color: colors.text }}>Bookadzone</Text>

                {/* Contact Info */}
                <View className="gap-y-4">
                    <View className="flex-row items-start">
                        <Text className="font-bold w-20" style={{ color: colors.text }}>Tel :</Text>
                        <Text className="flex-1" style={{ color: colors.textSecondary }}>+086181 24702</Text>
                    </View>
                    <View className="flex-row items-start">
                        <Text className="font-bold w-20" style={{ color: colors.text }}>Email :</Text>
                        <Text className="flex-1" style={{ color: colors.textSecondary }}>info@avensstay.com</Text>
                    </View>
                    <View className="flex-row items-start">
                        <Text className="font-bold w-20" style={{ color: colors.text }}>Location :</Text>
                        <Text className="flex-1" style={{ color: colors.textSecondary }}>
                            2nd Main Right, near Kaimara, Laxmipura, Karnataka 577131-086181 24702
                        </Text>
                    </View>
                </View>
            </View>

            {/* Quick Links */}
            <View className="mb-12">
                <Text className="text-2xl font-serif font-bold mb-6" style={{ color: colors.text }}>Quick Links</Text>
                <View className="gap-y-4">
                    {quickLinks.map((link, index) => (
                        <TouchableOpacity key={index} onPress={() => router.push(link.route as any)}>
                            <Text className="text-base" style={{ color: colors.textSecondary }}>{link.label}</Text>
                        </TouchableOpacity>
                    ))}
                </View>
            </View>

            {/* Newsletter */}
            <View className="mb-12">
                <Text className="text-2xl font-serif font-bold mb-4 leading-8" style={{ color: colors.text }}>
                    Sign up for our newsletter to receive special offers, news and events.
                </Text>
                <View className="flex-row items-center border rounded-lg h-14 px-4" style={{ backgroundColor: colors.inputBg, borderColor: colors.border }}>
                    <TextInput
                        placeholder="Enter your email address"
                        placeholderTextColor={colors.textSecondary}
                        value={email}
                        onChangeText={setEmail}
                        className="flex-1"
                        style={{ color: colors.text }}
                        keyboardType="email-address"
                        autoCapitalize="none"
                    />
                    <TouchableOpacity>
                        <Ionicons name="arrow-forward" size={20} color={colors.textSecondary} />
                    </TouchableOpacity>
                </View>
            </View>

            {/* Footer Bottom */}
            <View className="pt-8 border-t flex-row justify-between items-center" style={{ borderColor: colors.border }}>
                <Text className="text-xs text-center flex-1 px-4" style={{ color: colors.textSecondary }}>
                    © Copyright Room Intel. All right reserved.
                </Text>

                <TouchableOpacity
                    onPress={onScrollToTop}
                    className="w-10 h-10 rounded-full items-center justify-center "
                    style={{ backgroundColor: colors.secondary }}
                >
                    <Ionicons name="arrow-up" size={20} color="white" />
                </TouchableOpacity>
            </View>
        </View>
    );
};

export default Footer;
