import { useTheme } from "@/constants/ThemeContext";
import { Ionicons } from "@expo/vector-icons";
import React, { useState } from "react";
import { Modal, ScrollView, Text, TouchableOpacity, View } from "react-native";

interface FilterSidebarProps {
    isVisible: boolean;
    onClose: () => void;
}

export default function FilterSidebar({ isVisible, onClose }: FilterSidebarProps) {
    const { colors, isDarkMode } = useTheme();

    // State for filters
    const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
    const [selectedSizes, setSelectedSizes] = useState<string[]>([]);
    const [selectedBeds, setSelectedBeds] = useState<string[]>([]);
    const [selectedAdults, setSelectedAdults] = useState<string[]>([]);

    const toggleFilter = (list: string[], setList: React.Dispatch<React.SetStateAction<string[]>>, item: string) => {
        if (list.includes(item)) {
            setList(list.filter(i => i !== item));
        } else {
            setList([...list, item]);
        }
    };

    const clearFilters = () => {
        setSelectedCategories([]);
        setSelectedSizes([]);
        setSelectedBeds([]);
        setSelectedAdults([]);
    };

    const FilterSection = ({ title, children }: { title: string; children: React.ReactNode }) => (
        <View className="mb-8">
            <Text className="text-xl font-extrabold mb-5" style={{ color: isDarkMode ? "#E2E8F0" : "#2E3F66" }}>{title}</Text>
            {children}
            <View className="h-[1px] w-full bg-[#E2E8F0] mt-8" style={{ backgroundColor: isDarkMode ? "#334155" : "#E2E8F0" }} />
        </View>
    );

    const CheckboxItem = ({ label, isChecked, onPress }: { label: string; isChecked: boolean; onPress: () => void }) => (
        <TouchableOpacity
            className="flex-row items-center mb-4 py-1"
            onPress={onPress}
            activeOpacity={0.7}
        >
            <View
                className={`w-5 h-5 rounded border items-center justify-center ${isChecked ? "bg-[#C83737] border-[#C83737]" : (isDarkMode ? "bg-[#1E293B] border-[#475569]" : "bg-white border-[#CBD5E1]")}`}
            >
                {isChecked && <Ionicons name="checkmark" size={14} color="white" />}
            </View>
            <Text className="ml-3 text-sm font-medium" style={{ color: isDarkMode ? "#94A3B8" : "#64748B" }}>{label}</Text>
        </TouchableOpacity>
    );

    return (
        <Modal
            visible={isVisible}
            animationType="none"
            transparent={true}
            onRequestClose={onClose}
        >
            <View className="flex-1 flex-row">
                {/* Backdrop */}
                <TouchableOpacity
                    className="flex-1 bg-black/50"
                    activeOpacity={1}
                    onPress={onClose}
                />

                {/* Sidebar */}
                <View
                    className="w-4/5 h-full bg-white shadow-2xl"
                    style={{ backgroundColor: isDarkMode ? "#0F172A" : "white" }}
                >
                    <View className="p-6 flex-1">
                        <View className="flex-row justify-between items-center mb-8">
                            <Text className="text-2xl font-extrabold" style={{ color: colors.text }}>Filters</Text>
                            <TouchableOpacity onPress={onClose} className="p-1">
                                <Ionicons name="close" size={28} color={colors.text} />
                            </TouchableOpacity>
                        </View>

                        <ScrollView showsVerticalScrollIndicator={false} className="flex-1">
                            <FilterSection title="Price">
                                <View className="h-1 bg-[#E2E8F0] w-full rounded-full relative mb-4" style={{ backgroundColor: isDarkMode ? "#334155" : "#E2E8F0" }}>
                                    <View className="absolute h-1 bg-[#C83737] left-0 right-1/4 rounded-full" />
                                    <View className="absolute -top-2.5 right-1/4 w-6 h-6 rounded-full bg-white border-2 border-[#E2E8F0] shadow-sm" style={{ backgroundColor: isDarkMode ? "#1E293B" : "white", borderColor: isDarkMode ? "#475569" : "#E2E8F0" }} />
                                </View>
                                <Text className="text-[#64748B] text-sm font-medium" style={{ color: isDarkMode ? "#94A3B8" : "#64748B" }}>₹0 - ₹100000</Text>
                            </FilterSection>

                            <FilterSection title="Category">
                                <CheckboxItem
                                    label="Deluxe Sea View Room"
                                    isChecked={selectedCategories.includes("deluxe")}
                                    onPress={() => toggleFilter(selectedCategories, setSelectedCategories, "deluxe")}
                                />
                                <CheckboxItem
                                    label="Twin Room"
                                    isChecked={selectedCategories.includes("twin")}
                                    onPress={() => toggleFilter(selectedCategories, setSelectedCategories, "twin")}
                                />
                                <CheckboxItem
                                    label="Luxury Room"
                                    isChecked={selectedCategories.includes("luxury")}
                                    onPress={() => toggleFilter(selectedCategories, setSelectedCategories, "luxury")}
                                />
                            </FilterSection>

                            <FilterSection title="Size">
                                <CheckboxItem label="100 M" isChecked={selectedSizes.includes("100")} onPress={() => toggleFilter(selectedSizes, setSelectedSizes, "100")} />
                                <CheckboxItem label="150 M" isChecked={selectedSizes.includes("150")} onPress={() => toggleFilter(selectedSizes, setSelectedSizes, "150")} />
                                <CheckboxItem label="200 M" isChecked={selectedSizes.includes("200")} onPress={() => toggleFilter(selectedSizes, setSelectedSizes, "200")} />
                                <CheckboxItem label="250 M" isChecked={selectedSizes.includes("250")} onPress={() => toggleFilter(selectedSizes, setSelectedSizes, "250")} />
                            </FilterSection>

                            <FilterSection title="Beds">
                                <CheckboxItem label="2 Beds" isChecked={selectedBeds.includes("2")} onPress={() => toggleFilter(selectedBeds, setSelectedBeds, "2")} />
                                <CheckboxItem label="1 Bed" isChecked={selectedBeds.includes("1")} onPress={() => toggleFilter(selectedBeds, setSelectedBeds, "1")} />
                                <CheckboxItem label="1 King Bed" isChecked={selectedBeds.includes("king")} onPress={() => toggleFilter(selectedBeds, setSelectedBeds, "king")} />
                                <CheckboxItem label="1 Double Bed" isChecked={selectedBeds.includes("double")} onPress={() => toggleFilter(selectedBeds, setSelectedBeds, "double")} />
                            </FilterSection>

                            <FilterSection title="Adults">
                                <CheckboxItem label="4 Adults" isChecked={selectedAdults.includes("4")} onPress={() => toggleFilter(selectedAdults, setSelectedAdults, "4")} />
                                <CheckboxItem label="3 Adults" isChecked={selectedAdults.includes("3")} onPress={() => toggleFilter(selectedAdults, setSelectedAdults, "3")} />
                                <CheckboxItem label="2 Adults" isChecked={selectedAdults.includes("2")} onPress={() => toggleFilter(selectedAdults, setSelectedAdults, "2")} />
                                <CheckboxItem label="1 Adult" isChecked={selectedAdults.includes("1")} onPress={() => toggleFilter(selectedAdults, setSelectedAdults, "1")} />
                            </FilterSection>
                        </ScrollView>

                        {/* Footer Buttons */}
                        <View className="flex-row gap-4 mt-6 pt-4 border-t" style={{ borderTopColor: isDarkMode ? "#334155" : "#E2E8F0" }}>
                            <TouchableOpacity
                                className="flex-1 py-4 rounded-lg border border-[#E2E8F0] items-center"
                                style={{ borderColor: isDarkMode ? "#334155" : "#E2E8F0" }}
                                onPress={clearFilters}
                            >
                                <Text className="font-bold uppercase tracking-widest text-[#64748B]" style={{ color: isDarkMode ? "#94A3B8" : "#64748B" }}>Clear</Text>
                            </TouchableOpacity>
                            <TouchableOpacity
                                className="flex-1 py-4 rounded-lg bg-[#C83737] items-center"
                                onPress={onClose}
                            >
                                <Text className="font-bold uppercase tracking-widest text-white">Apply</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            </View>
        </Modal>
    );
}
