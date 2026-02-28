import { useTheme } from "@/constants/ThemeContext";
import { Ionicons } from "@expo/vector-icons";
import React from "react";
import { Image, Text, TouchableOpacity, View } from "react-native";
import { useCurrency } from "../../hooks/useCurrency";

interface RoomCardProps {
    title: string;
    price: string;
    description: string;
    image: string;
    size: string;
    beds: string;
    guests: string;
    baseAdults?: number;
    baseChildren?: number;
    badge?: "NEW ARRIVAL" | "5.0 RATING";
    viewType?: "grid" | "list";
    onPress?: () => void;
    isWishlisted?: boolean;
    onWishlistPress?: () => void;
    onSharePress?: () => void;
}

export default function RoomCard({
    title,
    price,
    description,
    image,
    size,
    beds,
    guests,
    baseAdults,
    baseChildren,
    badge,
    viewType = "list",
    onPress,
    isWishlisted = false,
    onWishlistPress,
    onSharePress
}: RoomCardProps) {
    const { colors, isDarkMode } = useTheme();
    const { formatPrice } = useCurrency();
    const isGrid = viewType === "grid";

    return (
        <View
            className={`mb-4 overflow-hidden border ${isGrid ? 'mx-1 rounded-xl' : 'w-full rounded-2xl'}`}
            style={{
                flex: isGrid ? 1 : 0,
                maxWidth: isGrid ? '50%' : '100%',
                backgroundColor: colors.card,
                borderColor: colors.border,
                shadowColor: "#000",
                shadowOffset: { width: 0, height: 4 },
                shadowOpacity: 0.08,
                shadowRadius: 10,
                elevation: 4
            }}
        >
            {/* Image Section */}
            <View className={`relative ${isGrid ? 'h-40' : 'h-52'} w-full`}>
                <Image
                    source={{ uri: image }}
                    className="h-full w-full"
                    resizeMode="cover"
                />

                {/* Badges */}
                {badge && (
                    <View className="absolute top-3 left-3 px-2 py-1 rounded-md bg-white/95 shadow-sm flex-row items-center">
                        <Ionicons
                            name={badge === "NEW ARRIVAL" ? "sparkles" : "star"}
                            size={isGrid ? 10 : 12}
                            color="#C83737"
                        />
                        <Text className={`${isGrid ? 'text-[8px]' : 'text-[10px]'} font-bold text-[#191D23] ml-1 uppercase tracking-tight`}>
                            {isGrid && badge === "NEW ARRIVAL" ? "New" : badge}
                        </Text>
                    </View>
                )}

                {/* Action Icons */}
                <View className="absolute top-3 right-3 flex-col gap-2">
                    <TouchableOpacity
                        onPress={onWishlistPress}
                        className={`${isGrid ? 'w-8 h-8' : 'w-10 h-10'} rounded-full bg-white/95 items-center justify-center shadow-md`}
                    >
                        <Ionicons
                            name={isWishlisted ? "heart" : "heart-outline"}
                            size={isGrid ? 16 : 20}
                            color={isWishlisted ? "#C83737" : "#64748B"}
                        />
                    </TouchableOpacity>

                    <TouchableOpacity
                        onPress={onSharePress}
                        className={`${isGrid ? 'w-8 h-8' : 'w-10 h-10'} rounded-full bg-white/95 items-center justify-center shadow-md`}
                    >
                        <Ionicons name="share-social-outline" size={isGrid ? 16 : 20} color="#64748B" />
                    </TouchableOpacity>
                </View>
            </View>

            {/* Content Section */}
            <View className={isGrid ? "p-4" : "p-5"}>
                <Text
                    className={`${isGrid ? "text-[15px]" : "text-[18px]"} font-extrabold mb-1`}
                    style={{ color: colors.text }}
                    numberOfLines={1}
                >
                    {title}
                </Text>

                <View className="flex-row items-baseline mb-3">
                    <Text className={`${isGrid ? "text-[17px]" : "text-[22px]"} font-black text-[#C83737]`}>{formatPrice(price)}</Text>
                    <Text className={`${isGrid ? "text-[10px]" : "text-[12px]"} font-semibold text-[#64748B] ml-1`}>/ night</Text>
                </View>

                {!isGrid && (
                    <Text
                        className="text-xs leading-5 mb-5"
                        style={{ color: colors.textSecondary }}
                        numberOfLines={2}
                    >
                        {description}
                    </Text>
                )}

                {/* Amenities Row */}
                <View
                    className={`flex-row flex-wrap items-center ${isGrid ? "gap-y-2 gap-x-3 mb-4" : "border-t border-b py-4 mb-6 gap-x-5"}`}
                    style={{ borderColor: colors.border }}
                >
                    {/* Size */}
                    <View className="flex-row items-center">
                        <Ionicons name="scan-outline" size={isGrid ? 12 : 16} color="#64748B" />
                        <Text className={`ml-1.5 ${isGrid ? 'text-[10px]' : 'text-[12px]'} font-bold`} style={{ color: colors.textSecondary }}>
                            {size}
                        </Text>
                    </View>

                    {/* Beds */}
                    {beds && !beds.toLowerCase().includes('unknown') && (
                        <View className="flex-row items-center">
                            <Ionicons name="bed-outline" size={isGrid ? 12 : 16} color="#64748B" />
                            <Text className={`ml-1.5 ${isGrid ? 'text-[10px]' : 'text-[12px]'} font-bold`} numberOfLines={1} style={{ color: colors.textSecondary }}>
                                {beds}
                            </Text>
                        </View>
                    )}

                    {/* Guests */}
                    <View className="flex-row items-center">
                        <Ionicons name="people-outline" size={isGrid ? 12 : 16} color="#64748B" />
                        <Text className={`ml-1.5 ${isGrid ? 'text-[10px]' : 'text-[12px]'} font-bold`} style={{ color: colors.textSecondary }}>
                            {guests}
                        </Text>
                    </View>
                </View>

                {/* Action Button */}
                <TouchableOpacity
                    className={`bg-[#C83737] rounded-xl ${isGrid ? "py-2.5" : "py-4"} flex-row items-center justify-center active:opacity-90 shadow-sm`}
                    onPress={onPress}
                >
                    <Text className={`text-white font-black ${isGrid ? "text-[12px]" : "text-sm"} uppercase tracking-widest`}>
                        {isGrid ? "View" : "Reserve Now"}
                    </Text>
                    {isGrid && <Ionicons name="arrow-forward" size={12} color="white" style={{ marginLeft: 6 }} />}
                </TouchableOpacity>
            </View>
        </View>
    );
}
