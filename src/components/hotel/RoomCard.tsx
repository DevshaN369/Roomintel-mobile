import { useTheme } from "@/constants/ThemeContext";
import { Ionicons } from "@expo/vector-icons";
import React from "react";
import { Image, Text, TouchableOpacity, View } from "react-native";

interface RoomCardProps {
    title: string;
    price: string;
    description: string;
    image: string;
    size: string;
    beds: string;
    guests: string;
    badge?: "NEW ARRIVAL" | "5.0 RATING";
}

export default function RoomCard({ title, price, description, image, size, beds, guests, badge }: RoomCardProps) {
    const { colors, isDarkMode } = useTheme();

    return (
        <View
            className="rounded-2xl shadow-lg elevation-5 mb-6 overflow-hidden"
            style={{ backgroundColor: colors.card }}
        >
            {/* Image Section */}
            <View className="relative h-60 w-full">
                <Image
                    source={{ uri: image }}
                    className="h-full w-full"
                    resizeMode="cover"
                />

                {/* Badges */}
                <View className="absolute top-4 left-4 flex-row gap-2">
                    {badge && (
                        <View className={`px-3 py-1.5 rounded-full flex-row items-center ${badge === "NEW ARRIVAL" ? "bg-[#1E293B]" : "bg-[#FBBF24]"}`}>
                            <Ionicons
                                name={badge === "NEW ARRIVAL" ? "sparkles" : "star"}
                                size={12}
                                color="white"
                            />
                            <Text className="text-[10px] font-bold text-white ml-1 tracking-wider">
                                {badge}
                            </Text>
                        </View>
                    )}
                </View>

                {/* Wishlist & Share Buttons */}
                <View className="absolute top-4 right-4 gap-2">
                    <TouchableOpacity className="w-9 h-9 rounded-full bg-white items-center justify-center shadow-md">
                        <Ionicons name="heart-outline" size={18} color="#EF4444" />
                    </TouchableOpacity>
                    <TouchableOpacity className="w-9 h-9 rounded-full bg-white items-center justify-center shadow-md">
                        <Ionicons name="share-social-outline" size={18} color="#1E293B" />
                    </TouchableOpacity>
                </View>
            </View>

            {/* Content Section */}
            <View className="p-5">
                <View className="flex-row justify-between items-start mb-2">
                    <Text
                        className="text-lg font-extrabold uppercase flex-1 mr-2"
                        style={{ color: colors.text }}
                    >
                        {title}
                    </Text>
                    <View className="items-end">
                        <Text className="text-[10px] font-bold text-[#94A3B8] uppercase">Starting At</Text>
                        <Text className="text-xl font-extrabold text-[#F1510C]">₹{price}</Text>
                    </View>
                </View>

                <Text
                    className="text-xs leading-5 mb-6"
                    style={{ color: colors.textSecondary }}
                    numberOfLines={2}
                >
                    {description}
                </Text>

                {/* Amenities */}
                <View className="flex-row items-center border-t border-b py-4 mb-6" style={{ borderColor: colors.border }}>
                    <View className="flex-row items-center flex-1">
                        <Ionicons name="scan-outline" size={16} color="#F1510C" />
                        <Text className="ml-2 text-[10px] font-bold uppercase" style={{ color: colors.text }}>{size}</Text>
                    </View>
                    <View className="flex-row items-center flex-1">
                        <Ionicons name="bed-outline" size={16} color="#F1510C" />
                        <Text className="ml-2 text-[10px] font-bold uppercase" style={{ color: colors.text }}>{beds}</Text>
                    </View>
                    <View className="flex-row items-center flex-1">
                        <Ionicons name="people-outline" size={16} color="#F1510C" />
                        <Text className="ml-2 text-[10px] font-bold uppercase" style={{ color: colors.text }}>{guests}</Text>
                    </View>
                </View>

                {/* Reserve Now Button */}
                <TouchableOpacity
                    className="bg-[#C83737] rounded-lg py-4 flex-row items-center justify-center"
                >
                    <Text className="text-white font-extrabold text-sm uppercase tracking-widest">Reserve Now</Text>
                    <Ionicons name="arrow-forward" size={16} color="white" className="ml-2" />
                </TouchableOpacity>
            </View>
        </View>
    );
}
