import { Ionicons } from '@expo/vector-icons';
import React, { useEffect } from 'react';
import { ActivityIndicator, Dimensions, FlatList, Text, View } from 'react-native';
import { useTheme } from '../../../constants/ThemeContext';
import { useTestimonialStore } from '../../store/useTestimonialStore';

const { width } = Dimensions.get('window');

const SAMPLE_TESTIMONIALS = [
    {
        _id: "s1",
        reviewerName: "James Anderson",
        ratings: "5",
        reviews: "An absolutely stunning experience. The attention to detail and the quality of service at Greenview Resort is truly world-class. Can't wait to return!"
    },
    {
        _id: "s2",
        reviewerName: "Sarah Mitchell",
        ratings: "5",
        reviews: "The perfect escape from the city. The rooms are incredibly comfortable and the natural surroundings are just peaceful. Highly recommended for couples."
    },
    {
        _id: "s3",
        reviewerName: "Michael Chen",
        ratings: "4",
        reviews: "Delicious food, great amenities, and very friendly staff. The pool area is especially beautiful at sunset. A solid 5-star experience overall."
    }
];

const TestimonialCarousel = () => {
    const { testimonials, fetchTestimonial, loading } = useTestimonialStore();
    const { colors } = useTheme();

    useEffect(() => {
        fetchTestimonial();
    }, [fetchTestimonial]);

    if (loading) {
        return (
            <View style={{ backgroundColor: colors.bg }} className="h-[300px] items-center justify-center">
                <ActivityIndicator size="large" color="#c23535" />
            </View>
        );
    }

    const displayTestimonials = testimonials.length > 0 ? testimonials : SAMPLE_TESTIMONIALS;

    const renderItem = ({ item }: { item: any }) => (
        <View style={{ width: width - 40, backgroundColor: colors.card, borderColor: colors.border }} className="p-8 rounded-3xl shadow-sm border mx-5 mb-10 h-[320px] justify-between">
            <View>
                <View className="flex-row justify-between items-start mb-6">
                    <View className="flex-row gap-1">
                        {[1, 2, 3, 4, 5].map((star) => (
                            <Ionicons key={star} name="star" size={14} color={star <= parseInt(item.ratings) ? "#c23535" : colors.tabInactive} />
                        ))}
                    </View>
                    <Ionicons name="chatbubble-ellipses-outline" size={30} color="#c23535" className="opacity-20" />
                </View>
                <Text style={{ color: colors.textSecondary }} className="text-base italic leading-relaxed">
                    "{item.reviews}"
                </Text>
            </View>
            <View className="flex-row items-center gap-4 mt-6">
                <View style={{ backgroundColor: colors.inputBg }} className="w-12 h-12 rounded-xl items-center justify-center">
                    <Ionicons name="person" size={24} color={colors.textSecondary} />
                </View>
                <View>
                    <Text style={{ color: colors.text }} className="font-bold uppercase text-xs tracking-tight">
                        {item.reviewerName}
                    </Text>
                    <Text className="text-[#c23535] text-[10px] font-bold uppercase tracking-widest">
                        Verified Guest
                    </Text>
                </View>
            </View>
        </View>
    );

    return (
        <View style={{ backgroundColor: colors.bg }} className="py-16">
            <View className="px-6 mb-10">
                <View className="flex-row items-center gap-4 mb-4">
                    <View className="w-12 h-[2px] bg-[#c23535]" />
                    <Text className="text-[#c23535] text-xs font-bold tracking-[0.2em] uppercase">Testimonials</Text>
                </View>
                <Text style={{ color: colors.text, fontFamily: 'Georgia' }} className="text-3xl font-bold">
                    What Our Guest Says
                </Text>
            </View>

            <FlatList
                data={displayTestimonials}
                renderItem={renderItem}
                horizontal
                pagingEnabled
                showsHorizontalScrollIndicator={false}
                keyExtractor={(item) => item._id}
            />
        </View>
    );
};

export default TestimonialCarousel;
