import { useTheme } from '@/constants/ThemeContext';
import { useRouter } from 'expo-router';
import React, { useEffect } from 'react';
import { ActivityIndicator, Dimensions, FlatList, ImageBackground, Text, TouchableOpacity, View } from 'react-native';
import { useSliderStore } from '../../store/useSliderStore';

const { width } = Dimensions.get('window');

const SAMPLE_SLIDES = [
    {
        image: "https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?q=80&w=1920&auto=format&fit=crop",
        title: "The Grand Tradition of Luxury",
        subtitle: "Experience the timeless elegance and refined hospitality of our heritage resort.",
        buttonName: "Discover Excellence",
        buttonUrl: "/rooms"
    },
    {
        image: "https://images.unsplash.com/photo-1566073771259-6a8506099945?q=80&w=1920&auto=format&fit=crop",
        title: "Sanctuary for the Soul",
        subtitle: "Immerse yourself in a world of serenity where classic architecture meets natural beauty.",
        buttonName: "Explore Suites",
        buttonUrl: "/rooms"
    },
    {
        image: "https://images.unsplash.com/photo-1550966841-3ee7adac1668?q=80&w=1920&auto=format&fit=crop",
        title: "A Masterpiece of Fine Dining",
        subtitle: "Savor gourmet traditions in our grand dining hall, where every meal is a celebration.",
        buttonName: "Book a Table",
        buttonUrl: "/rooms"
    }
];

const HeroSlider = () => {
    const { slides, fetchActiveSlides, loading } = useSliderStore();
    const { colors } = useTheme();
    const router = useRouter();
    const flatListRef = React.useRef<FlatList>(null);
    const [activeIndex, setActiveIndex] = React.useState(0);

    useEffect(() => {
        fetchActiveSlides();
    }, [fetchActiveSlides]);

    const displaySlides = slides.length > 0 ? slides : SAMPLE_SLIDES;

    // Auto-scroll logic
    useEffect(() => {
        if (loading || displaySlides.length <= 1) return;

        const interval = setInterval(() => {
            const nextIndex = (activeIndex + 1) % displaySlides.length;
            flatListRef.current?.scrollToIndex({
                index: nextIndex,
                animated: true,
            });
            setActiveIndex(nextIndex);
        }, 5000);

        return () => clearInterval(interval);
    }, [activeIndex, displaySlides.length, loading]);

    if (loading) {
        return (
            <View className="h-[500px] items-center justify-center">
                <ActivityIndicator size="large" color={colors.primary} />
            </View>
        );
    }

    const renderItem = ({ item }: { item: any }) => (
        <View style={{ width }} className="h-[470px]">
            <ImageBackground
                source={{ uri: item.image }}
                className="flex-1 justify-center items-center px-10"
                resizeMode="cover"
            >
                <View className="absolute inset-0 bg-black/30" />
                <View className="z-10 items-center">
                    <Text className="text-white text-4xl font-bold text-center mb-3 leading-tight" style={{ fontFamily: 'Georgia' }}>
                        {item.title}
                    </Text>
                    <Text className="text-white text-lg text-center mb-5 opacity-95 leading-relaxed tracking-wide">
                        {item.subtitle}
                    </Text>
                    <TouchableOpacity
                        onPress={() => router.push(item.buttonUrl as any)}
                        className="bg-white px-10 py-4 mt-3 rounded-full shadow-2xl"
                        style={{ elevation: 10 }}
                    >
                        <Text className="text-[#222] font-black uppercase tracking-[0.2em] text-[13px]">
                            {item.buttonName || "View Rooms"}
                        </Text>
                    </TouchableOpacity>
                </View>
            </ImageBackground>
        </View>
    );

    return (
        <View className="h-[470px] w-full overflow-hidden">
            <FlatList
                ref={flatListRef}
                data={displaySlides}
                renderItem={renderItem}
                horizontal
                pagingEnabled
                showsHorizontalScrollIndicator={false}
                keyExtractor={(_, index) => index.toString()}
                onMomentumScrollEnd={(e) => {
                    const index = Math.round(e.nativeEvent.contentOffset.x / width);
                    setActiveIndex(index);
                }}
                getItemLayout={(_, index) => ({
                    length: width,
                    offset: width * index,
                    index,
                })}
            />
        </View>
    );
};

export default HeroSlider;
