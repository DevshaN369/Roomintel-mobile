import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Text, View } from 'react-native';
import { useTheme } from '../../../constants/ThemeContext';

const amenities = [
    {
        icon: "wifi-outline",
        title: "High Speed Wifi",
        desc: "With our service you may enjoy the finest life in our resort."
    },
    {
        icon: "car-outline",
        title: "Pick & Drop Facility",
        desc: "With our service you may enjoy the finest life in our resort."
    },
    {
        icon: "tv-outline",
        title: "Smart TV",
        desc: "With our service you may enjoy the finest life in our resort."
    },
    {
        icon: "sunny-outline",
        title: "Swimming Pool",
        desc: "With our service you may enjoy the finest life in our resort."
    },
    {
        icon: "cafe-outline",
        title: "Breakfast Included",
        desc: "With our service you may enjoy the finest life in our resort."
    },
    {
        icon: "water-outline",
        title: "Shower Bathtub",
        desc: "With our service you may enjoy the finest life in our resort."
    }
];

const AmenitiesGrid = () => {
    const { colors } = useTheme();
    return (
        <View style={{ backgroundColor: colors.primary }} className="py-16 px-6">
            <View className="items-center mb-12">
                <View className="flex-row items-center gap-2 mb-4">
                    <View className="w-8 h-[1px] bg-[#c23535]" />
                    <Text className="text-[#c23535] text-xs font-bold tracking-[0.2em] uppercase">Amenities</Text>
                    <View className="w-8 h-[1px] bg-[#c23535]" />
                </View>
                <Text className="text-3xl font-bold text-white text-center" style={{ fontFamily: 'Georgia' }}>
                    Make Your Stay Memorable
                </Text>
            </View>

            <View className="flex-row flex-wrap justify-between">
                {amenities.map((item, index) => (
                    <View key={index} className="w-[48%] mb-10">
                        <View className="mb-4">
                            <Ionicons name={item.icon as any} size={40} color="#c23535" />
                        </View>
                        <Text className="text-white text-lg font-bold mb-2">{item.title}</Text>
                        <Text className="text-gray-300 text-xs leading-relaxed opacity-80">
                            {item.desc}
                        </Text>
                    </View>
                ))}
            </View>
        </View>
    );
};

export default AmenitiesGrid;
