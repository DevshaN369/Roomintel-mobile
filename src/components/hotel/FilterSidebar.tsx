import { useTheme } from "@/constants/ThemeContext";
import { Ionicons } from "@expo/vector-icons";
import React, { useEffect, useRef, useState } from "react";
import { Animated, LayoutChangeEvent, Modal, PanResponder, ScrollView, Text, TouchableOpacity, View } from "react-native";
import { useCurrency } from "../../hooks/useCurrency";

interface FilterSidebarProps {
    isVisible: boolean;
    onClose: () => void;
    onApply: (filters: {
        categories: string[];
        sizes: string[];
        beds: string[];
        adults: string[];
        maxPrice: number;
    }) => void;
    initialFilters?: {
        categories: string[];
        sizes: string[];
        beds: string[];
        adults: string[];
        maxPrice: number;
    };
}

const MAX_PRICE_LIMIT = 10000;

export default function FilterSidebar({ isVisible, onClose, onApply, initialFilters }: FilterSidebarProps) {
    const { colors, isDarkMode } = useTheme();
    const { formatPrice } = useCurrency();

    // State for filters
    const [selectedCategories, setSelectedCategories] = useState<string[]>(initialFilters?.categories || []);
    const [selectedSizes, setSelectedSizes] = useState<string[]>(initialFilters?.sizes || []);
    const [selectedBeds, setSelectedBeds] = useState<string[]>(initialFilters?.beds || []);
    const [selectedAdults, setSelectedAdults] = useState<string[]>(initialFilters?.adults || []);
    const [maxPrice, setMaxPrice] = useState<number>(initialFilters?.maxPrice || MAX_PRICE_LIMIT);

    // Slider logic
    const sliderWidth = useRef(1);
    const containerX = useRef(0);
    const thumbPos = useRef(new Animated.Value(0)).current;

    useEffect(() => {
        if (sliderWidth.current > 1) {
            const initialPos = (maxPrice / MAX_PRICE_LIMIT) * sliderWidth.current;
            thumbPos.setValue(initialPos);
        }
    }, [isVisible, maxPrice]);

    const panResponder = useRef(
        PanResponder.create({
            onStartShouldSetPanResponder: () => true,
            onMoveShouldSetPanResponder: () => true,
            onPanResponderGrant: (evt, gestureState) => {
                const x = gestureState.x0 - containerX.current;
                updateSlider(x);
            },
            onPanResponderMove: (evt, gestureState) => {
                const x = gestureState.moveX - containerX.current;
                updateSlider(x);
            },
            onPanResponderRelease: () => { }
        })
    ).current;

    const updateSlider = (x: number) => {
        let newX = x;
        if (newX < 0) newX = 0;
        if (newX > sliderWidth.current) newX = sliderWidth.current;

        thumbPos.setValue(newX);
        const newPrice = Math.round((newX / sliderWidth.current) * MAX_PRICE_LIMIT);
        setMaxPrice(newPrice);
    };

    const containerRef = useRef<View>(null);

    const onSliderLayout = (event: LayoutChangeEvent) => {
        const { width } = event.nativeEvent.layout;
        sliderWidth.current = width;

        // Measure absolute X to handle moveX correctly
        setTimeout(() => {
            containerRef.current?.measure((x, y, w, h, pageX) => {
                containerX.current = pageX;
                const initialPos = (maxPrice / MAX_PRICE_LIMIT) * width;
                thumbPos.setValue(initialPos);
            });
        }, 100);
    };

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
        setMaxPrice(MAX_PRICE_LIMIT);
    };

    const handleApply = () => {
        onApply({
            categories: selectedCategories,
            sizes: selectedSizes,
            beds: selectedBeds,
            adults: selectedAdults,
            maxPrice: maxPrice
        });
        onClose();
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
            transparent={true}
            animationType="none"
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
                            <FilterSection title="Price Range">
                                <View
                                    ref={containerRef}
                                    onLayout={onSliderLayout}
                                    className="h-12 justify-center relative mb-2 mt-4"
                                >
                                    {/* Track (Background) */}
                                    <View
                                        className="h-1 w-full rounded-full"
                                        style={{ backgroundColor: isDarkMode ? "#334155" : "#E2E8F0" }}
                                    />

                                    {/* Progress (Active color) */}
                                    <Animated.View
                                        className="absolute h-1 bg-[#C83737] left-0 rounded-full"
                                        style={{ width: thumbPos }}
                                    />

                                    {/* Thumb (Visual portion) */}
                                    <Animated.View
                                        pointerEvents="none"
                                        className="absolute w-8 h-8 rounded-full bg-white border-2 border-[#C83737] shadow-2xl items-center justify-center"
                                        style={{
                                            left: thumbPos,
                                            top: '50%',
                                            marginTop: -16,
                                            transform: [{ translateX: -16 }]
                                        }}
                                    >
                                        <View className="w-2 h-2 rounded-full bg-[#C83737]" />
                                    </Animated.View>

                                    {/* Interaction Layer (Captures gestures) */}
                                    <View
                                        {...panResponder.panHandlers}
                                        className="absolute inset-0 bg-transparent"
                                    />
                                </View>
                                <View className="flex-row justify-between items-center mt-2">
                                    <View>
                                        <Text className="text-[10px] uppercase font-bold text-[#64748B]" style={{ color: colors.textSecondary }}>Minimum</Text>
                                        <Text className="text-sm font-bold" style={{ color: colors.text }}>{formatPrice(0)}</Text>
                                    </View>
                                    <View className="items-end">
                                        <Text className="text-[10px] uppercase font-bold text-[#64748B]" style={{ color: colors.textSecondary }}>Maximum</Text>
                                        <Text className="text-lg font-black text-[#C83737]">{formatPrice(maxPrice)}</Text>
                                    </View>
                                </View>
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
                                onPress={handleApply}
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
