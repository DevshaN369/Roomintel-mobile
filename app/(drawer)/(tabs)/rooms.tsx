import { useTheme } from "@/constants/ThemeContext";
import FilterSidebar from "@/src/components/hotel/FilterSidebar";
import RoomCard from "@/src/components/hotel/RoomCard";
import { Ionicons } from "@expo/vector-icons";
import { DrawerActions } from "@react-navigation/native";
import { useNavigation, useRouter } from "expo-router";
import React, { useState } from "react";
import { FlatList, Modal, Text, TextInput, TouchableOpacity, TouchableWithoutFeedback, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const ROOMS_DATA = [
  {
    id: "1",
    title: "QUEEN BED ROOM",
    price: "5700",
    description: "Experience comfort and calm in our thoughtfully designed resort rooms. Each room offers ample space, modern interiors, and...",
    image: "https://images.unsplash.com/photo-1590490360182-c33d57733427?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&q=80",
    size: "45 M²",
    beds: "2 DOUBLE BED",
    guests: "0 GUESTS",
    badge: "NEW ARRIVAL" as const
  },
  {
    id: "2",
    title: "KING SIZE",
    price: "10000",
    description: "Light, open, and sunny, this room features a bold accent wall in my favorite color, with sunlight warming the space. It's my personal...",
    image: "https://images.unsplash.com/photo-1618773928121-c32242e63f39?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&q=80",
    size: "100 M²",
    beds: "1 KING BED",
    guests: "0 GUESTS",
    badge: "5.0 RATING" as const
  },
  {
    id: "3",
    title: "LUXURY ROOM",
    price: "466",
    description: "Our objective at Bluebell is to bring together our visitor's societies and spirits with our own, communicating enthusiasm and liberality I...",
    image: "https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&q=80",
    size: "34 M²",
    beds: "1 KING BED",
    guests: "1 GUESTS",
    badge: "NEW ARRIVAL" as const
  },
  {
    id: "4",
    title: "DELUXE SEA VIEW ROOM",
    price: "455",
    description: "Our objective at Bluebell is to bring together our visitor's societies and spirits with our own, communicating enthusiasm and liberality I...",
    image: "https://images.unsplash.com/photo-1566665797739-1674de7a421a?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&q=80",
    size: "45 M²",
    beds: "2 DOUBLE BED",
    guests: "6 GUESTS",
    badge: "5.0 RATING" as const
  }
];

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
        </TouchableOpacity>
      </View>

      {/* List Header */}
      <View className="px-4 py-2 flex-row justify-between items-center bg-[#F8FAFC]" style={{ backgroundColor: isDarkMode ? "#1E293B" : "#F8FAFC" }}>
        <Text className="text-sm font-extrabold" style={{ color: colors.text }}>
          {ROOMS_DATA.length} Rooms Available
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
        <FlatList
          data={ROOMS_DATA}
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
              badge={item.badge}
            />
          )}
          contentContainerStyle={{ padding: 16, paddingBottom: 40 }}
          showsVerticalScrollIndicator={false}
        />
      </View>

      {/* Filter Sidebar Modal */}
      <FilterSidebar
        isVisible={isFilterVisible}
        onClose={() => setIsFilterVisible(false)}
      />
    </SafeAreaView>
  );
}

export default RoomsScreen;