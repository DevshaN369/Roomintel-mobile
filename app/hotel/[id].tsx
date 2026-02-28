import { useAuthStore } from "@/src/store/useAuthStore";
import { useMyWishListStore } from "@/src/store/useMyWishListstore";
import { getImageUrl } from "@/src/utils/imageHelper";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useLocalSearchParams, useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useCallback, useEffect, useRef, useState } from "react";
import {
    Dimensions,
    FlatList,
    Image,
    Modal,
    NativeScrollEvent,
    NativeSyntheticEvent,
    Pressable,
    ScrollView,
    Text,
    TouchableOpacity,
    View
} from "react-native";
import { useTheme } from "../../constants/ThemeContext";
import { siteService } from "../../src/api/siteServices";
import { useCurrency } from "../../src/hooks/useCurrency";

// Components
import CustomLoader from "../../src/components/common/CustomLoader";
import AboutTab from "../../src/components/hotel/AboutTab";
import BookingTab from "../../src/components/hotel/BookingTab";
import FAQTab from "../../src/components/hotel/FAQTab";
import GalleryTab from "../../src/components/hotel/GalleryTab";
import HotelBanner from "../../src/components/hotel/HotelBanner";
import InfoTab from "../../src/components/hotel/InfoTab";
import LocationTab from "../../src/components/hotel/LocationTab";
import ReviewTab from "../../src/components/hotel/ReviewTab";

const { width } = Dimensions.get("window");
const TABS = ["About", "Info", "Gallery", "Review", "FAQ", "Location"];
const PLACEHOLDER = "https://via.placeholder.com/800x500?text=No+Image";
interface FAQItem {
    question: string;
    answer: string;
}

interface Room {
    _id: string;
    name: string;
    slug?: string;
    location?: string;
    price: number;
    rating?: number;
    description?: string;
    category?: any;
    amenities?: string[];
    maxGuests?: number;
    maxAdults?: number;
    maxChildren?: number;
    baseAdults?: number;
    baseChildren?: number;
    extraAdultPrice?: number;
    extraChildPrice?: number;
    status?: string;
    images?: string[];
    previewImage?: string;
    image?: string;
    photo?: string;
    thumbnail?: string;
    size?: string;
    beds?: string;
    title?: string;
    reviewsCount?: number;
}

export default function HotelDetailsScreen() {
    const { id } = useLocalSearchParams();
    const router = useRouter();
    const { isDarkMode, colors } = useTheme();
    const { formatPrice, currencyIcon } = useCurrency();
    const [activeTab, setActiveTab] = useState("About");
    const [activeSlide, setActiveSlide] = useState(0);
    const [showBookingSheet, setShowBookingSheet] = useState(false);
    const [room, setRoom] = useState<Room | null>(null);
    const [loading, setLoading] = useState(true);
    const [bedConfig, setBedConfig] = useState<any[]>([]);
    const [faqs, setFaqs] = useState<FAQItem[]>([]);
    const [roomBanner, setRoomBanner] = useState<any>(null);
    const flatListRef = useRef<FlatList<any>>(null);

    const { user } = useAuthStore();
    const { wishlists, fetchWishlists, addWishList } = useMyWishListStore();

    const isWishlisted = room ? wishlists.some(w => (w.roomId?._id || w.roomId) === room._id) : false;

    const handleWishlistToggle = async () => {
        if (!user || !room) return;
        await addWishList({ userId: user._id || user.id, roomId: room._id });
        fetchWishlists({ userId: user._id || user.id });
    };

    useEffect(() => {
        if (user) {
            fetchWishlists({ userId: user._id || user.id });
        }
    }, [user]);

    useEffect(() => {
        if (id) {
            fetchRoomDetails();
            fetchBedConfig();
            fetchFaqs();
            // fetchRoomBanner();
        }
    }, [id]);

    const fetchBedConfig = async () => {
        try {
            const res = await siteService.getConfigBySlug('bed-types');
            if (res && (res.status === true || res.success === true) && res.data) {
                setBedConfig(res.data.configFields || []);
            }
        } catch (error) {
            console.error("Failed to fetch bed config on detail page", error);
        }
    };

    const fetchFaqs = async () => {
        try {
            const res = await siteService.getFaqs();
            if (res && (res.status === true || res.success === true) && res.data) {
                setFaqs(res.data || []);
            }
        } catch (error) {
            console.error("Failed to fetch FAQs on detail page", error);
        }
    };

    const fetchRoomBanner = async () => {
        try {
            const data = await siteService.getRoomBanner();
            console.log('uuuu', data);

            if (data.success && data.data) {
                setRoomBanner(data.data);
            }
        } catch (error) {
            console.error("Failed to fetch banner:", error);
        }

    };

    const fetchRoomDetails = async () => {
        try {
            setLoading(true);
            const response = await siteService.getRoomBySlug(id as string);
            const data = response?.data || response?.room || response;
            setRoom(data);
        } catch (error) {
            console.log("Error fetching room details:", error);
        } finally {
            setLoading(false);
        }
    };

    const buildImageList = useCallback((roomData: Room): string[] => {
        const list: string[] = [];
        const hero = roomData.previewImage || roomData.image || roomData.photo || roomData.thumbnail;
        if (hero) list.push(getImageUrl(hero));

        if (Array.isArray(roomData.images)) {
            roomData.images.forEach((img) => {
                const url = getImageUrl(img);
                if (url !== PLACEHOLDER && !list.includes(url)) list.push(url);
            });
        }
        if (list.length === 0) list.push(PLACEHOLDER);
        return list;
    }, []);

    const carouselImages = room ? buildImageList(room) : [PLACEHOLDER];

    const onScroll = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
        const slideSize = event.nativeEvent.layoutMeasurement.width;
        const index = event.nativeEvent.contentOffset.x / slideSize;
        const roundIndex = Math.round(index);
        setActiveSlide(roundIndex);
    };

    const scrollToImage = (index: number) => {
        flatListRef.current?.scrollToIndex({ index, animated: true });
    };

    const renderStars = (rating: number = 4.5) => {
        return [...Array(5)].map((_, i) => (
            <Ionicons
                key={i}
                name={i + 1 <= rating ? "star" : i + 0.5 <= rating ? "star-half" : "star-outline"}
                size={14}
                color="#fbbf24"
            />
        ));
    };

    if (loading) {
        return (
            <View style={{ flex: 1, backgroundColor: colors.bg }}>
                <StatusBar style={isDarkMode ? "light" : "dark"} translucent={true} />
                <CustomLoader message="Finding room details..." />
            </View>
        );
    }

    const amenities = room?.amenities && room.amenities.length > 0
        ? room.amenities.map((a: any, i: number) => ({
            name: typeof a === 'string' ? a : (a?.name || a?.title || a?.label || String(i + 1)),
            icon: "checkmark-circle" as const,
            key: i,
        }))
        : [
            { name: "Wi-Fi", icon: "wifi" as const, key: 0 },
            { name: "AC", icon: "snow" as const, key: 1 },
            { name: "Breakfast", icon: "cafe" as const, key: 2 },
        ];

    return (
        <View className="flex-1" style={{ backgroundColor: colors.bg }}>
            <StatusBar style="light" translucent={true} />
            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 100 }}>

                {/* Banner Carousel Component */}
                <HotelBanner
                    carouselImages={carouselImages}
                    flatListRef={flatListRef}
                    activeSlide={activeSlide}
                    onScroll={onScroll}
                    scrollToImage={scrollToImage}
                    isDarkMode={isDarkMode}
                    isWishlisted={isWishlisted}
                    onWishlistPress={handleWishlistToggle}
                    roomId={room?._id}
                    roomTitle={room?.name}
                />

                <View className="px-6 mt-6">
                    <View className="flex-row items-center justify-between mb-4">
                        <View>
                            <Text className="text-2xl font-black mb-1" style={{ color: colors.text, fontFamily: "Expressa-Serial" }}>
                                {room?.name || room?.title}
                            </Text>
                            <View className="flex-row items-center">
                                <Ionicons name="location-sharp" size={14} color={colors.secondary} />
                                <Text className="text-xs font-semibold ml-1" style={{ color: colors.textSecondary }}>
                                    {room?.location || "---"}
                                </Text>
                            </View>
                        </View>
                        <View className="items-end">
                            <View className="flex-row mb-1">
                                {renderStars(room?.rating || 4.5)}
                            </View>
                            <Text className="text-xs font-medium" style={{ color: colors.textSecondary }}>
                                ({room?.reviewsCount || "124"}) reviews
                            </Text>
                        </View>
                    </View>

                    {/* Room Banner Integration */}
                    {roomBanner && (
                        <TouchableOpacity
                            className="mb-6 rounded-2xl overflow-hidden shadow-lg h-32"
                            activeOpacity={0.9}
                        >
                            <Image
                                source={{ uri: getImageUrl(roomBanner.image || roomBanner.photo) }}
                                className="w-full h-full"
                                resizeMode="cover"
                            />
                            <LinearGradient
                                colors={["transparent", "rgba(0,0,0,0.7)"]}
                                className="absolute inset-0 justify-end p-4"
                            >
                                <Text className="text-white font-bold text-sm">{roomBanner.title || "Special Offer"}</Text>
                                {roomBanner.description && (
                                    <Text className="text-gray-200 text-[10px]" numberOfLines={1}>{roomBanner.description}</Text>
                                )}
                            </LinearGradient>
                        </TouchableOpacity>
                    )}



                    {/* Tabs Navigation */}
                    <View className="mt-4 mb-6" style={{ height: 45 }}>
                        <ScrollView
                            horizontal
                            showsHorizontalScrollIndicator={false}
                            contentContainerStyle={{ paddingHorizontal: 0 }}
                            style={{ borderBottomWidth: 1, borderBottomColor: colors.border }}
                        >
                            {TABS.map((tab) => (
                                <TouchableOpacity
                                    key={tab}
                                    onPress={() => setActiveTab(tab)}
                                    style={{
                                        marginRight: 24,
                                        paddingBottom: 12,
                                        position: 'relative',
                                        minWidth: 50,
                                        alignItems: 'center'
                                    }}
                                >
                                    <Text
                                        style={{
                                            fontSize: 14,
                                            fontWeight: 'bold',
                                            color: activeTab === tab ? colors.secondary : colors.textSecondary
                                        }}
                                    >
                                        {tab}
                                    </Text>
                                    {activeTab === tab && (
                                        <View
                                            style={{
                                                position: 'absolute',
                                                bottom: 0,
                                                left: 0,
                                                right: 0,
                                                height: 2,
                                                borderRadius: 2,
                                                backgroundColor: colors.secondary
                                            }}
                                        />
                                    )}
                                </TouchableOpacity>
                            ))}
                        </ScrollView>
                    </View>

                    {/* Tab Content */}
                    <View style={{ flex: 1 }}>
                        {activeTab === "About" && (
                            <AboutTab
                                description={room?.description || ""}
                                amenities={(room?.amenities || []).map((name, i) => ({ name, icon: "sparkles", key: i }))}
                                maxGuests={room?.maxGuests}
                                colors={colors}
                                roomSize={room?.size}
                                beds={room?.beds}
                                bedConfig={bedConfig}
                                baseAdults={room?.baseAdults}
                                baseChildren={room?.baseChildren}
                            />
                        )}
                        {activeTab === "Info" && <InfoTab colors={colors} />}
                        {activeTab === "Gallery" && (
                            <GalleryTab
                                carouselImages={carouselImages}
                                placeholder={PLACEHOLDER}
                                colors={colors}
                            />
                        )}
                        {activeTab === "Review" && (
                            <ReviewTab colors={colors} />
                        )}
                        {activeTab === "FAQ" && (
                            <FAQTab colors={colors} faqs={faqs} />
                        )}
                        {activeTab === "Location" && (
                            <LocationTab colors={colors} location={room?.location} />
                        )}
                    </View>
                </View>
            </ScrollView>

            {/* Bottom Bar */}
            <View
                className="absolute bottom-0 left-0 right-0 px-6 py-4 flex-row justify-between items-center border-t shadow-lg"
                style={{ backgroundColor: colors.card, borderColor: colors.border }}
            >
                <View>
                    <Text className="text-xs font-medium" style={{ color: colors.textSecondary }}>Price</Text>
                    <View className="flex-row items-center">
                        <Text className="text-2xl font-bold" style={{ color: colors.secondary }}>
                            {formatPrice(room?.price || 199)}
                        </Text>
                        <Text className="text-xs ml-1" style={{ color: colors.textSecondary }}>/night</Text>
                    </View>
                </View>
                <TouchableOpacity
                    className="bg-primary px-10 py-4 rounded-2xl shadow-md"
                    style={{ backgroundColor: colors.secondary }}
                    onPress={() => setShowBookingSheet(true)}
                >
                    <Text className="text-white font-bold text-base">Book Now</Text>
                </TouchableOpacity>
            </View>

            {/* Booking Bottom Sheet Modal */}
            <Modal
                visible={showBookingSheet}
                transparent={true}
                animationType="slide"
                onRequestClose={() => setShowBookingSheet(false)}
            >
                <Pressable
                    className="flex-1 bg-black/50 justify-end"
                    onPress={() => setShowBookingSheet(false)}
                >
                    <Pressable
                        className="bg-white rounded-t-[40px] overflow-hidden"
                        onPress={(e) => e.stopPropagation()}
                        style={{ height: '80%' }}
                    >
                        <View className="w-12 h-1.5 bg-gray-200 rounded-full self-center mt-4 mb-2" />
                        <ScrollView showsVerticalScrollIndicator={false} className="px-6 pb-10">
                            <View className="flex-row justify-between items-center mb-6 mt-2">
                                <Text className="text-2xl font-black text-[#283862]" style={{ fontFamily: "Expressa-Serial" }}>Select Options</Text>
                                <TouchableOpacity
                                    onPress={() => setShowBookingSheet(false)}
                                    className="w-10 h-10 bg-gray-100 rounded-full items-center justify-center"
                                >
                                    <Ionicons name="close" size={24} color="#283862" />
                                </TouchableOpacity>
                            </View>
                            <BookingTab colors={colors} room={room} slug={id as string} />
                        </ScrollView>
                    </Pressable>
                </Pressable>
            </Modal>
        </View>
    );
}
