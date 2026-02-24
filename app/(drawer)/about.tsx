import { useTheme } from '@/constants/ThemeContext';
import Footer from '@/src/components/common/Footer';
import { Ionicons } from '@expo/vector-icons';
import { DrawerActions } from '@react-navigation/native';
import { useNavigation } from 'expo-router';
import React, { useRef } from 'react';
import { Image, ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from "react-native-safe-area-context";

const AboutUs = () => {
    const { colors } = useTheme();
    const navigation = useNavigation();
    const scrollViewRef = useRef<ScrollView>(null);

    const scrollToTop = () => {
        scrollViewRef.current?.scrollTo({ y: 0, animated: true });
    };

    return (
        <SafeAreaView className="flex-1" style={{ backgroundColor: colors.bg }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', padding: 16 }}>
                <TouchableOpacity onPress={() => navigation.dispatch(DrawerActions.openDrawer())}>
                    <Ionicons name="menu" size={28} color={colors.text} />
                </TouchableOpacity>
                <Text style={{ fontSize: 24, fontWeight: '800', marginLeft: 16, color: colors.text }}>About Us</Text>
            </View>

            <ScrollView ref={scrollViewRef} className="flex-1 ">
                <View className="mb-6 rounded-2xl overflow-hidden px-2">
                    <Image
                        source={{ uri: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?ixlib=rb-4.0.3&auto=format&fit=crop&w=1200&q=80' }}
                        className="w-full h-52"
                        resizeMode="cover"
                    />
                </View>

                <Text className="text-2xl font-bold mb-4 px-2" style={{ color: colors.text }}>Welcome to Roomintel</Text>
                <Footer onScrollToTop={scrollToTop} />
            </ScrollView>

        </SafeAreaView>
    );
};

export default AboutUs;
