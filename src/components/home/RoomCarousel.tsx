import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Dimensions, FlatList, Image, Text, TouchableOpacity, View } from 'react-native';
import { useTheme } from '../../../constants/ThemeContext';
import { useCurrency } from '../../hooks/useCurrency';
import { useAccommodationStore } from '../../store/accommodationStore';
import { getImageUrl } from '../../utils/imageHelper';

const { width } = Dimensions.get('window');
const CARD_WIDTH = width * 0.8;

const RoomCarousel = () => {
    const { accommodations, fetchAccommodations, isLoading } = useAccommodationStore();
    const { formatPrice } = useCurrency();
    const { colors } = useTheme();
    const router = useRouter();
    const [activeIndex, setActiveIndex] = useState(0);

    useEffect(() => {
        fetchAccommodations();
    }, [fetchAccommodations]);

    if (isLoading) {
        return (
            <View style={{ backgroundColor: colors.bg }} className="h-[400px] items-center justify-center">
                <ActivityIndicator size="large" color="#c23535" />
            </View>
        );
    }

    const renderItem = ({ item, index }: { item: any, index: number }) => {
        const isActive = index === activeIndex;
        return (
            <TouchableOpacity
                onPress={() => router.push(`/rooms/${item._id}` as any)}
                activeOpacity={0.9}
                style={{ width: CARD_WIDTH, backgroundColor: colors.card, borderColor: colors.border }}
                className={`mx-2 rounded-2xl overflow-hidden shadow-xl mb-6 border ${isActive ? 'scale-100' : 'scale-95 opacity-80'}`}
            >
                <View className="h-[250px]">
                    <Image
                        source={{ uri: getImageUrl(item.image) }}
                        className="w-full h-full"
                        resizeMode="cover"
                    />
                    <View style={{ backgroundColor: colors.card + 'E6' }} className="absolute top-4 left-4 px-3 py-1 rounded-full shadow-sm">
                        <Text className="text-[#c23535] font-bold text-xs">
                            {formatPrice(item.price)} / Night
                        </Text>
                    </View>
                </View>
                <View className="p-5">
                    <Text style={{ color: colors.text, fontFamily: 'Georgia' }} className="text-xl font-bold mb-3">
                        {item.title}
                    </Text>
                    <View style={{ borderTopColor: colors.border }} className="flex-row items-center gap-4 border-t pt-4">
                        <View className="flex-row items-center gap-1">
                            <Ionicons name="bed-outline" size={18} color={colors.textSecondary} />
                            <Text style={{ color: colors.textSecondary }} className="text-xs">{item.beds || 1} Beds</Text>
                        </View>
                        <View className="flex-row items-center gap-1">
                            <Ionicons name="water-outline" size={18} color={colors.textSecondary} />
                            <Text style={{ color: colors.textSecondary }} className="text-xs">{item.bathroom || 1} Bath</Text>
                        </View>
                        <View className="flex-row items-center gap-1">
                            <Ionicons name="expand-outline" size={18} color={colors.textSecondary} />
                            <Text style={{ color: colors.textSecondary }} className="text-xs">45 m²</Text>
                        </View>
                    </View>
                </View>
            </TouchableOpacity>
        );
    };

    return (
        <View style={{ backgroundColor: colors.bg }} className="py-12">
            <View className="px-6 mb-8 text-center items-center">
                <View className="flex-row items-center gap-2 mb-2">
                    <View className="w-8 h-[1px] bg-[#c23535]" />
                    <Text className="text-[#c23535] text-xs font-bold tracking-[0.2em] uppercase">Accommodation</Text>
                    <View className="w-8 h-[1px] bg-[#c23535]" />
                </View>
                <Text style={{ color: colors.text, fontFamily: 'Georgia' }} className="text-3xl font-bold text-center">
                    Our Rooms & Suites
                </Text>
            </View>

            <FlatList
                data={accommodations}
                renderItem={renderItem}
                horizontal
                showsHorizontalScrollIndicator={false}
                keyExtractor={(item) => item._id}
                contentContainerStyle={{ paddingHorizontal: width * 0.1 }}
                snapToInterval={CARD_WIDTH + 16}
                decelerationRate="fast"
                onMomentumScrollEnd={(e) => {
                    const index = Math.round(e.nativeEvent.contentOffset.x / (CARD_WIDTH + 16));
                    setActiveIndex(index);
                }}
            />

            {accommodations[activeIndex] && (
                <View className="px-8 mt-4 text-center items-center">
                    <Text style={{ color: colors.textSecondary }} className="text-center text-sm leading-relaxed italic">
                        {accommodations[activeIndex].description?.length > 100
                            ? accommodations[activeIndex].description.substring(0, 100) + '...'
                            : accommodations[activeIndex].description}
                    </Text>
                </View>
            )}
        </View>
    );
};

export default RoomCarousel;
