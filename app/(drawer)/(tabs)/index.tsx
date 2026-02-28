import { useTheme } from '@/constants/ThemeContext';
import { Ionicons } from '@expo/vector-icons';
import { DrawerActions } from '@react-navigation/native';
import { useNavigation, useRouter } from 'expo-router';
import React, { useEffect, useRef } from 'react';
import { ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from "react-native-safe-area-context";
import { hotelLocationService } from '../../../src/api/hotelLocationService';
import Footer from '../../../src/components/common/Footer';
import { useCartStore } from '../../../src/store/useCartStore';

// Home Components
import AboutSection from '../../../src/components/home/AboutSection';
import AmenitiesGrid from '../../../src/components/home/AmenitiesGrid';
import BookingBar from '../../../src/components/home/BookingBar';
import HeroSlider from '../../../src/components/home/HeroSlider';
import RoomCarousel from '../../../src/components/home/RoomCarousel';
import SummerOffer from '../../../src/components/home/SummerOffer';
import TestimonialCarousel from '../../../src/components/home/TestimonialCarousel';

const Index = () => {
  const { colors } = useTheme();
  const router = useRouter();
  const navigation = useNavigation();
  const scrollViewRef = useRef<ScrollView>(null);
  const { fetchCart } = useCartStore();

  useEffect(() => {
    // Trigger requested APIs for site context
    const loadSiteData = async () => {
      try {
        await Promise.all([
          hotelLocationService.getActiveLocations(),
          fetchCart()
        ]);
      } catch (err) { }
    };
    loadSiteData();
  }, [fetchCart]);

  const scrollToTop = () => {
    scrollViewRef.current?.scrollTo({ y: 0, animated: true });
  };

  return (
    <SafeAreaView className="flex-1" style={{ backgroundColor: colors.bg }} edges={['top']}>
      <ScrollView ref={scrollViewRef} className="flex-1" showsVerticalScrollIndicator={false}>
        {/* Custom Header */}
        <View style={{ flexDirection: 'row', alignItems: 'center', padding: 16, backgroundColor: colors.bg, elevation: 2, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 4, zIndex: 10 }}>
          <TouchableOpacity onPress={() => navigation.dispatch(DrawerActions.openDrawer())}>
            <Ionicons name="menu" size={28} color={colors.text} />
          </TouchableOpacity>
          <Text style={{ fontSize: 24, fontWeight: '800', marginLeft: 16, color: colors.text }}>Roomintel</Text>
        </View>

        {/* Hero Section */}
        <HeroSlider />

        {/* Booking Bar */}
        <BookingBar />

        {/* About Section */}
        <AboutSection />

        {/* Room Carousel */}
        <RoomCarousel />

        {/* Amenities Grid */}
        <AmenitiesGrid />

        {/* Summer Offer */}
        <SummerOffer />

        {/* Testimonials */}
        <TestimonialCarousel />

        <Footer onScrollToTop={scrollToTop} />
      </ScrollView>
    </SafeAreaView>
  );
}

export default Index;