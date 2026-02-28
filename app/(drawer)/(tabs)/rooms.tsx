import { useTheme } from "@/constants/ThemeContext";
import { siteService } from "@/src/api/siteServices";
import CustomLoader from "@/src/components/common/CustomLoader";
import ShareModal from "@/src/components/common/ShareModal";
import FilterSidebar from "@/src/components/hotel/FilterSidebar";
import RoomCard from "@/src/components/hotel/RoomCard";
import { useAuthStore } from "@/src/store/useAuthStore";
import { useMyWishListStore } from "@/src/store/useMyWishListstore";
import { useRoomStore } from "@/src/store/useRoomStore";
import { getImageUrl } from "@/src/utils/imageHelper";
import { Ionicons } from "@expo/vector-icons";
import { DrawerActions } from "@react-navigation/native";
import { useNavigation, useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  FlatList,
  Modal,
  Text,
  TextInput,
  TouchableOpacity,
  TouchableWithoutFeedback,
  View
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const SORT_OPTIONS = [
  { label: "Date: Newest First", value: "newest" },
  { label: "Price: Low to High", value: "price_low" },
  { label: "Price: High to Low", value: "price_high" }
];



const RoomsScreen = () => {
  const router = useRouter();
  const navigation = useNavigation();
  const { colors, isDarkMode } = useTheme();

  const [isFilterVisible, setIsFilterVisible] = useState(false);
  const [isSortDropdownVisible, setIsSortDropdownVisible] = useState(false);
  const [selectedSort, setSelectedSort] = useState(SORT_OPTIONS[0]);
  const [viewType, setViewType] = useState<"grid" | "list">("grid");
  const [activeFilters, setActiveFilters] = useState({
    categories: [] as string[],
    sizes: [] as string[],
    beds: [] as string[],
    adults: [] as string[],
    maxPrice: 10000,
  });

  const [shareData, setShareData] = useState<{ id: string, title: string } | null>(null);
  const [isShareVisible, setIsShareVisible] = useState(false);
  const [bedConfig, setBedConfig] = useState<any[]>([]);

  const { fetchRooms, rooms, loading, error } = useRoomStore();
  const { user } = useAuthStore();
  const { wishlists, fetchWishlists, addWishList } = useMyWishListStore();

  const handleWishlistToggle = async (roomId: string) => {
    if (!user) {
      // Maybe navigate to login or show alert
      return;
    }
    await addWishList({ userId: user._id || user.id, roomId });
    fetchWishlists({ userId: user._id || user.id }); // Refresh wishlist
  };

  const handleSharePress = (id: string, title: string) => {
    setShareData({ id, title });
    setIsShareVisible(true);
  };

  const filteredRooms = rooms.filter(room => {
    // Price Filter
    const roomPrice = Number(room.price) || 0;
    if (roomPrice > activeFilters.maxPrice) return false;

    // Category Filter
    if (activeFilters.categories.length > 0) {
      const roomType = (room.title || room.name || "").toLowerCase();
      const matchesCategory = activeFilters.categories.some(cat =>
        roomType.includes(cat.toLowerCase())
      );
      if (!matchesCategory) return false;
    }

    // Size Filter
    if (activeFilters.sizes.length > 0) {
      const roomSize = parseInt(room.size || "0");
      const matchesSize = activeFilters.sizes.some(size =>
        roomSize >= parseInt(size)
      );
      if (!matchesSize) return false;
    }

    // Beds Filter
    if (activeFilters.beds.length > 0) {
      const roomType = (room.title || room.name || "").toLowerCase();
      const roomBeds = parseInt(String(room.beds || "0"));
      const matchesBeds = activeFilters.beds.some(b => {
        if (b === 'king') return roomType.includes('king');
        if (b === 'double') return roomType.includes('double');
        return roomBeds >= parseInt(b);
      });
      if (!matchesBeds) return false;
    }

    // Adults Filter
    if (activeFilters.adults.length > 0) {
      const roomAdults = room.adults || room.maxAdults || 2;
      const matchesAdults = activeFilters.adults.some(a =>
        roomAdults >= parseInt(a)
      );
      if (!matchesAdults) return false;
    }

    return true;
  });

  const sortedRooms = [...filteredRooms].sort((a, b) => {
    if (selectedSort.value === "price_low") return a.price - b.price;
    if (selectedSort.value === "price_high") return b.price - a.price;
    return 0; // default newest/none
  });

  const displayRooms = sortedRooms.map((room) => {
    const title = room.title || room.name || "Room";
    const price = String(room.price ?? 0);
    const description = room.description || "";

    const rawImage =
      (Array.isArray(room.images) && room.images[0]) ||
      room.previewImage ||
      room.image ||
      room.photo ||
      room.thumbnail;

    const image = getImageUrl(rawImage);

    // 1. Process Size: Match {room.size} with fallback unit
    let sizeDisplay = room.size ? String(room.size) : "45";
    if (!sizeDisplay.toLowerCase().includes('m')) {
      sizeDisplay = `${sizeDisplay} m²`;
    }

    // 2. Process Beds mapping and aggregation
    let bedDisplay = "1 Bed";
    if (typeof room.beds === 'string' && room.beds.trim() !== "") {
      const bedIds = room.beds.split(',').map((s: string) => s.trim());
      const counts: { [key: string]: number } = {};

      bedIds.forEach(id => {
        const match = bedConfig.find((c: any) => (c._id || c.id || "").toString() === id);
        const label = match ? match.value : id;

        if (label && !label.toLowerCase().includes('unknown')) {
          counts[label] = (counts[label] || 0) + 1;
        }
      });

      if (Object.keys(counts).length > 0) {
        bedDisplay = Object.entries(counts)
          .map(([label, count]) => {
            const hasBedWord = label.toLowerCase().includes('bed');
            if (count > 1) {
              const baseLabel = hasBedWord ? label : `${label} Bed`;
              return `${count} ${baseLabel}${baseLabel.toLowerCase().endsWith('s') ? '' : 's'}`;
            }
            return hasBedWord ? label : `${label} Bed`;
          })
          .join(', ');
      }
    }

    // 3. Process Guests: Show only the primary guest count as per feedback (e.g., "4 Guests")
    const guestsDisplay = `${room.baseAdults || 2} Guests`;

    const routeId = room.slug || room._id || String(room.id || "");
    const realRoomId = room._id || room.id;
    const isWishlisted = wishlists.some(w => (w.roomId?._id || w.roomId) === realRoomId);

    return {
      id: routeId || String(Math.random()),
      routeId,
      realRoomId,
      title,
      price,
      description,
      image,
      size: sizeDisplay,
      beds: bedDisplay,
      guests: guestsDisplay,
      baseAdults: room.baseAdults,
      baseChildren: room.baseChildren,
      isWishlisted,
    };
  });

  useEffect(() => {
    fetchRooms();
    fetchBedConfig();
    if (user) {
      fetchWishlists({ userId: user._id || user.id });
    }
  }, [fetchRooms, user]);

  const fetchBedConfig = async () => {
    try {
      const res = await siteService.getConfigBySlug('bed-types');
      if (res && (res.status === true || res.success === true) && res.data) {
        setBedConfig(res.data.configFields || []);
      }
    } catch (error) {
      console.error("Failed to fetch bed config", error);
    }
  };

  return (
    <SafeAreaView className="flex-1" style={{ backgroundColor: colors.bg }} edges={['top']}>
      {/* Header / Search Bar */}
      <View className="px-4 py-4 flex-row items-center gap-3">
        <TouchableOpacity
          onPress={() => navigation.dispatch(DrawerActions.openDrawer())}
          className="w-10 h-10 rounded-full shadow-sm items-center justify-center border"
          style={{ backgroundColor: colors.card, borderColor: colors.border }}
        >
          <Ionicons name="menu" size={24} color={colors.text} />
        </TouchableOpacity>

        <View
          className="flex-1 h-12 flex-row items-center px-4 rounded-full border"
          style={{ backgroundColor: colors.card, borderColor: colors.border }}
        >
          <Ionicons name="search" size={20} color="#94A3B8" />
          <TextInput
            placeholder="Search rooms..."
            placeholderTextColor="#94A3B8"
            className="flex-1 ml-2 text-sm font-medium"
            style={{ color: colors.text }}
          />
        </View>

        <TouchableOpacity
          onPress={() => setIsFilterVisible(true)}
          className="w-10 h-10 rounded-full bg-[#C83737] items-center justify-center shadow-lg"
        >
          <Ionicons name="options-outline" size={24} color="white" />
          {Object.entries(activeFilters).some(([key, value]) => {
            if (key === 'maxPrice') return (value as number) < 10000;
            return Array.isArray(value) && value.length > 0;
          }) && (
              <View className="absolute -top-1 -right-1 bg-blue-500 w-4 h-4 rounded-full border-2 border-white items-center justify-center" />
            )}
        </TouchableOpacity>
      </View>

      {/* List Header */}
      <View className="px-4 py-2 flex-row justify-between items-center bg-[#F8FAFC]" style={{ backgroundColor: isDarkMode ? "#1E293B" : "#F8FAFC" }}>
        <Text className="text-sm font-extrabold" style={{ color: colors.text }}>
          {displayRooms.length} Rooms Found
        </Text>

        <View className="flex-row items-center gap-2">
          <Text className="text-xs font-bold" style={{ color: colors.textSecondary }}>Sort By</Text>

          <View className="relative">
            <TouchableOpacity
              onPress={() => setIsSortDropdownVisible(true)}
              className="flex-row items-center bg-white border px-3 py-1.5 rounded-lg"
              style={{ backgroundColor: colors.card, borderColor: colors.border }}
            >
              <Text className="text-xs font-bold mr-1" style={{ color: colors.text }}>{selectedSort.label}</Text>
              <Ionicons name="chevron-down" size={14} color={colors.text} />
            </TouchableOpacity>

            {/* Dropdown Backdrop & Menu */}
            <Modal
              visible={isSortDropdownVisible}
              transparent={true}
              animationType="fade"
              onRequestClose={() => setIsSortDropdownVisible(false)}
            >
              <TouchableWithoutFeedback onPress={() => setIsSortDropdownVisible(false)}>
                <View className="flex-1 bg-black/5 items-end justify-start pr-4 pt-[115px]">
                  <View
                    className="w-48 bg-white rounded-xl shadow-2xl border"
                    style={{ backgroundColor: isDarkMode ? "#1E293B" : "white", borderColor: colors.border }}
                  >
                    {SORT_OPTIONS.map((option, index) => (
                      <TouchableOpacity
                        key={option.value}
                        className={`p-4 ${index !== SORT_OPTIONS.length - 1 ? "border-b" : ""}`}
                        style={{ borderBottomColor: colors.border }}
                        onPress={() => {
                          setSelectedSort(option);
                          setIsSortDropdownVisible(false);
                        }}
                      >
                        <Text
                          className={`text-xs ${selectedSort.value === option.value ? "font-bold text-[#C83737]" : "font-medium"}`}
                          style={{ color: selectedSort.value === option.value ? "#C83737" : colors.text }}
                        >
                          {option.label}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                </View>
              </TouchableWithoutFeedback>
            </Modal>
          </View>

          <View className="flex-row rounded-lg p-0.5" style={{ backgroundColor: isDarkMode ? "#334155" : "#E2E8F0" }}>
            <TouchableOpacity
              onPress={() => setViewType("grid")}
              className={`p-1.5 rounded-md ${viewType === "grid" ? "bg-[#C83737]" : "bg-transparent"}`}
            >
              <Ionicons name="grid" size={16} color={viewType === "grid" ? "white" : "#64748B"} />
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => setViewType("list")}
              className={`p-1.5 rounded-md ${viewType === "list" ? "bg-[#C83737]" : "bg-transparent"}`}
            >
              <Ionicons name="list" size={16} color={viewType === "list" ? "white" : "#64748B"} />
            </TouchableOpacity>
          </View>
        </View>
      </View>

      {/* Rooms List */}
      <View className="flex-1">
        {loading && displayRooms.length === 0 ? (
          <CustomLoader message="Finding your perfect room..." />
        ) : displayRooms.length === 0 ? (
          <View className="flex-1 items-center justify-center">
            <Text style={{ color: colors.textSecondary }}>
              No rooms match these filters.
            </Text>
            <TouchableOpacity
              onPress={() => setActiveFilters({ categories: [], sizes: [], beds: [], adults: [], maxPrice: 10000 })}
              className="mt-4 px-6 py-2 bg-[#C83737] rounded-full"
            >
              <Text className="text-white font-bold">Clear Filters</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <FlatList
            key={viewType}
            data={displayRooms}
            numColumns={viewType === "grid" ? 2 : 1}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => (
              <RoomCard
                title={item.title}
                price={item.price}
                description={item.description}
                image={item.image}
                size={item.size}
                beds={item.beds}
                guests={item.guests}
                baseAdults={item.baseAdults}
                baseChildren={item.baseChildren}
                viewType={viewType}
                isWishlisted={item.isWishlisted}
                onWishlistPress={() => handleWishlistToggle(item.realRoomId)}
                onSharePress={() => handleSharePress(item.id, item.title)}
                onPress={() => {
                  if (item.routeId) {
                    router.push(`/hotel/${item.routeId}`);
                  }
                }}
              />
            )}
            columnWrapperStyle={viewType === "grid" ? { justifyContent: 'flex-start' } : undefined}
            contentContainerStyle={{
              paddingHorizontal: viewType === "grid" ? 12 : 16,
              paddingVertical: 16,
              paddingBottom: 60
            }}
            showsVerticalScrollIndicator={false}
          />
        )}
      </View>

      {/* Filter Sidebar Modal */}
      <FilterSidebar
        isVisible={isFilterVisible}
        onClose={() => setIsFilterVisible(false)}
        onApply={setActiveFilters}
        initialFilters={activeFilters}
      />

      <ShareModal
        isVisible={isShareVisible}
        onClose={() => setIsShareVisible(false)}
        roomId={shareData?.id}
        roomTitle={shareData?.title}
        isDarkMode={isDarkMode}
      />
    </SafeAreaView>
  );
}

export default RoomsScreen;