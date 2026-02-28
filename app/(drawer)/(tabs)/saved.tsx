import CustomLoader from "@/src/components/common/CustomLoader";
import ShareModal from "@/src/components/common/ShareModal";
import { useAuthStore } from "@/src/store/useAuthStore";
import { useMyWishListStore } from "@/src/store/useMyWishListstore";
import { getImageUrl } from "@/src/utils/imageHelper";
import { Ionicons } from "@expo/vector-icons";
import { DrawerActions } from "@react-navigation/native";
import { LinearGradient } from "expo-linear-gradient";
import { useNavigation, useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import { Alert, FlatList, Image, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useTheme } from "../../../constants/ThemeContext";
import { useCurrency } from "../../../src/hooks/useCurrency";

export default function SavedScreen() {
    const router = useRouter();
    const navigation = useNavigation();
    const { isDarkMode, colors } = useTheme();
    const { formatPrice } = useCurrency();
    const { wishlists, fetchWishlists, isLoading, removeWishlist } = useMyWishListStore();
    const { user } = useAuthStore();

    const [shareData, setShareData] = useState<{ id: string, title: string } | null>(null);
    const [isShareVisible, setIsShareVisible] = useState(false);

    useEffect(() => {
        if (user) {
            fetchWishlists({ userId: user._id || user.id });
        }
    }, [user]);

    const handleRemoveWishlist = async (id: string) => {
        Alert.alert(
            "Remove Saved Room",
            "Are you sure you want to remove this room from your saved list?",
            [
                { text: "Cancel", style: "cancel" },
                {
                    text: "Remove",
                    style: "destructive",
                    onPress: async () => {
                        await removeWishlist(id);
                        if (user) fetchWishlists({ userId: user._id || user.id });
                    }
                }
            ]
        );
    };

    const renderSavedItem = ({ item }: { item: any }) => {
        const room = item.roomId;
        if (!room) return null;

        return (
            <View
                className="bg-white rounded-[32px] overflow-hidden shadow-2xl shadow-gray-200 border border-gray-50 mb-6"
            >
                <View className="relative h-64">
                    <Image
                        source={{ uri: getImageUrl(room.previewImage || (room.images && room.images[0])) }}
                        className="w-full h-full"
                    />
                    <LinearGradient
                        colors={['transparent', 'rgba(30, 41, 59, 0.7)']}
                        className="absolute inset-0"
                    />

                    <View className="absolute top-6 right-6 flex-row gap-3">
                        <TouchableOpacity
                            onPress={() => setShareData({ id: room.slug || room._id, title: room.name })}
                            className="bg-white/20 backdrop-blur-md p-3 rounded-2xl border border-white/30"
                        >
                            <Ionicons name="share-social" size={20} color="white" />
                        </TouchableOpacity>
                        <TouchableOpacity
                            onPress={() => handleRemoveWishlist(item._id)}
                            className="bg-white/20 backdrop-blur-md p-3 rounded-2xl border border-white/30"
                        >
                            <Ionicons name="trash" size={20} color="white" />
                        </TouchableOpacity>
                    </View>

                    <View className="absolute bottom-6 left-6 right-6">
                        <Text className="text-white text-2xl font-black shadow-sm" style={{ fontFamily: "Expressa-Serial" }}>
                            {room.name || "Luxury Suite"}
                        </Text>
                        <View className="flex-row items-center mt-2">
                            <Ionicons name="star" size={14} color="#fbbf24" />
                            <Text className="text-gray-300 text-xs font-bold ml-1 uppercase tracking-tighter">
                                {room.rating || 5.0} • {room.location?.name || "Premium Stay"}
                            </Text>
                        </View>
                    </View>
                </View>

                <View className="p-6 flex-row items-center justify-between">
                    <View>
                        <Text className="text-[10px] text-gray-400 font-black uppercase tracking-widest mb-1">Price starting from</Text>
                        <Text className="text-xl font-black text-[#F1510C]">{formatPrice(room.price || 0)}</Text>
                    </View>
                    <TouchableOpacity
                        onPress={() => router.push(`/hotel/${room.slug || room._id}`)}
                        className="bg-[#1E293B] px-8 py-4 rounded-2xl shadow-lg shadow-blue-900/10"
                    >
                        <Text className="text-white font-black uppercase tracking-widest text-[10px]">View Details</Text>
                    </TouchableOpacity>
                </View>
            </View>
        );
    };

    if (isLoading && wishlists.length === 0) {
        return (
            <SafeAreaView className="flex-1" style={{ backgroundColor: colors.bg }} edges={['top']}>
                <View className="px-6 pt-4 pb-2 flex-row items-center">
                    <TouchableOpacity onPress={() => navigation.dispatch(DrawerActions.openDrawer())}>
                        <Ionicons name="menu" size={28} color={colors.text} />
                    </TouchableOpacity>
                    <Text className="text-3xl font-bold ml-4" style={{ color: colors.text }}>Saved</Text>
                </View>
                <CustomLoader message="Checking your favorites..." />
            </SafeAreaView>
        );
    }

    return (
        <SafeAreaView className="flex-1" style={{ backgroundColor: colors.bg }} edges={['top']}>
            <View className="px-6 pt-4 pb-2 flex-row items-center mb-4">
                <TouchableOpacity onPress={() => navigation.dispatch(DrawerActions.openDrawer())}>
                    <Ionicons name="menu" size={28} color={colors.text} />
                </TouchableOpacity>
                <View className="ml-4">
                    <Text className="text-3xl font-black" style={{ color: colors.text }}>Saved</Text>
                    <Text className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">
                        {wishlists.length} exquisite selections
                    </Text>
                </View>
            </View>

            <FlatList
                data={wishlists}
                renderItem={renderSavedItem}
                keyExtractor={(item) => item._id}
                contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 100 }}
                showsVerticalScrollIndicator={false}
                ListEmptyComponent={
                    <View className="flex-1 justify-center items-center mt-20 p-10">
                        <View className="w-24 h-24 bg-gray-50 rounded-full items-center justify-center mb-6">
                            <Ionicons name="heart-outline" size={48} color="#CBD5E1" />
                        </View>
                        <Text className="text-[#1E293B] font-black text-xl text-center">Your Collection is Empty</Text>
                        <Text className="text-gray-400 font-bold mt-2 text-center text-sm px-6">
                            Start exploring our exquisite rooms and save your favorites here.
                        </Text>
                        <TouchableOpacity
                            onPress={() => router.push('/')}
                            className="mt-8 bg-blue-50 px-10 py-4 rounded-2xl border border-blue-100"
                        >
                            <Text className="text-blue-600 font-black uppercase tracking-widest text-[10px]">Explore Rooms</Text>
                        </TouchableOpacity>
                    </View>
                }
            />

            <ShareModal
                isVisible={!!shareData}
                onClose={() => setShareData(null)}
                roomId={shareData?.id}
                roomTitle={shareData?.title}
                isDarkMode={isDarkMode}
            />
        </SafeAreaView>
    );
}
