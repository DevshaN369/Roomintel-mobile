import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React, { useState } from "react";
import { Modal, Text, TouchableOpacity, View } from "react-native";
import { Calendar } from "react-native-calendars";
import { useCurrency } from "../../hooks/useCurrency";

interface Room {
    _id: string;
    price: number;
    maxAdults?: number;
    maxChildren?: number;
    baseAdults?: number;
    baseChildren?: number;
    extraAdultPrice?: number;
    extraChildPrice?: number;
    [key: string]: any;
}

interface BookingTabProps {
    colors: any;
    room: Room | null;
    slug?: string;
}

const BookingTab: React.FC<BookingTabProps> = ({ colors, room, slug }) => {
    const router = useRouter();
    const { formatPrice } = useCurrency();

    // --- Room Config & Constants ---
    const basePrice = room?.price || 0;
    const maxAdults = room?.maxAdults || 4;
    const maxChildren = room?.maxChildren || 2;
    const baseAdults = room?.baseAdults || 2;
    const baseChildren = room?.baseChildren || 0;
    const extraAdultPrice = room?.extraAdultPrice || 0;
    const extraChildPrice = room?.extraChildPrice || 0;

    const [adults, setAdults] = useState(2);
    const [children, setChildren] = useState(0);
    const [checkIn, setCheckIn] = useState(new Date().toISOString().split('T')[0]);
    const [checkOut, setCheckOut] = useState(new Date(Date.now() + 86400000).toISOString().split('T')[0]);
    const [showDatePicker, setShowDatePicker] = useState(false);
    const [selectingFor, setSelectingFor] = useState<'checkIn' | 'checkOut'>('checkIn');

    React.useEffect(() => {
        if (room) {
            setAdults(room.baseAdults || 2);
            setChildren(room.baseChildren || 0);
        }
    }, [room]);

    const navyColor = "#283862";
    const redColor = "#c23535";
    const primaryColor = colors?.primary || navyColor;

    // Calculate nights
    const nights = checkIn && checkOut
        ? Math.max(0, Math.ceil((new Date(checkOut).getTime() - new Date(checkIn).getTime()) / (1000 * 60 * 60 * 24)))
        : 0;

    // Pricing Logic
    const extraAdultsCount = Math.max(0, adults - baseAdults);
    const extraChildrenCount = Math.max(0, children - baseChildren);
    const extrasPerRoom = (extraAdultsCount * extraAdultPrice) + (extraChildrenCount * extraChildPrice);

    const roomPricePerNight = basePrice + extrasPerRoom;
    const roomTotal = nights > 0 ? roomPricePerNight * nights : 0;

    const tax = roomTotal * 0.10;
    const serviceCharge = roomTotal * 0.05;
    const grandTotal = roomTotal + tax + serviceCharge;

    return (
        <View className="bg-white rounded-2xl overflow-hidden border border-gray-100 shadow-xl shadow-gray-200 mb-8 mt-2">
            <View className="p-4" style={{ backgroundColor: primaryColor }}>
                <Text className="text-white text-xl font-black" style={{ fontFamily: "Expressa-Serial" }}>Book This Room</Text>
            </View>

            <View className="p-4">
                {/* Dates Selector */}
                <View className="flex-row items-center justify-between border border-gray-100 bg-gray-50 rounded-2xl p-4 mb-6">
                    <TouchableOpacity
                        onPress={() => {
                            setSelectingFor('checkIn');
                            setShowDatePicker(true);
                        }}
                    >
                        <Text className="text-[10px] text-gray-400 font-black uppercase tracking-widest mb-1">Check-In</Text>
                        <Text className="text-[15px] font-black" style={{ color: primaryColor }}>{checkIn}</Text>
                    </TouchableOpacity>

                    <View className="items-center px-1">
                        <Ionicons name="arrow-forward" size={18} color="#cbd5e1" />
                        <View className="bg-[#fad7d7] px-2 py-0.5 rounded mt-1">
                            <Text className="text-[9px] font-black uppercase" style={{ color: redColor }}>{nights} {nights > 1 ? 'Nights' : 'Night'}</Text>
                        </View>
                    </View>

                    <TouchableOpacity
                        onPress={() => {
                            setSelectingFor('checkOut');
                            setShowDatePicker(true);
                        }}
                        className="items-end"
                    >
                        <Text className="text-[10px] text-gray-400 font-black uppercase tracking-widest mb-1">Check-Out</Text>
                        <Text className="text-[15px] font-black" style={{ color: primaryColor }}>{checkOut}</Text>
                    </TouchableOpacity>
                </View>

                {/* Adults Count */}
                <View className="flex-row items-center justify-between border border-gray-100 bg-gray-50 rounded-2xl p-4 mb-4">
                    <View>
                        <Text className="text-[13px] font-black" style={{ color: primaryColor }}>Adults</Text>
                        <Text className="text-[10px] text-gray-400">Max: {maxAdults}</Text>
                    </View>
                    <View className="flex-row items-center bg-white rounded-lg px-2 py-1 border border-gray-100">
                        <TouchableOpacity onPress={() => setAdults(Math.max(1, adults - 1))} className="p-1">
                            <Ionicons name="remove" size={18} color={primaryColor} />
                        </TouchableOpacity>
                        <Text className="mx-4 font-black text-lg" style={{ color: primaryColor }}>{adults}</Text>
                        <TouchableOpacity onPress={() => setAdults(Math.min(maxAdults, adults + 1))} className="p-1">
                            <Ionicons name="add" size={18} color={primaryColor} />
                        </TouchableOpacity>
                    </View>
                </View>

                {/* Children Count */}
                <View className="flex-row items-center justify-between border border-gray-100 bg-gray-50 rounded-2xl p-4 mb-8">
                    <View>
                        <Text className="text-[13px] font-black" style={{ color: primaryColor }}>Children</Text>
                        <Text className="text-[10px] text-gray-400">Max: {maxChildren}</Text>
                    </View>
                    <View className="flex-row items-center bg-white rounded-lg px-2 py-1 border border-gray-100">
                        <TouchableOpacity onPress={() => setChildren(Math.max(0, children - 1))} className="p-1">
                            <Ionicons name="remove" size={18} color={primaryColor} />
                        </TouchableOpacity>
                        <Text className="mx-4 font-black text-lg" style={{ color: primaryColor }}>{children}</Text>
                        <TouchableOpacity onPress={() => setChildren(Math.min(maxChildren, children + 1))} className="p-1">
                            <Ionicons name="add" size={18} color={primaryColor} />
                        </TouchableOpacity>
                    </View>
                </View>

                <View className="flex-row justify-between items-end mb-8 border-t border-dotted border-gray-200 pt-6">
                    <View>
                        <Text className="font-extrabold text-lg " style={{ color: primaryColor }}>Grand Total:</Text>
                        <Text className="text-[10px] text-gray-400 uppercase tracking-tighter">Incl. tax & service charge</Text>
                    </View>
                    <Text className="font-black text-2xl" style={{ color: redColor }}>{formatPrice(grandTotal)}</Text>

                </View>

                <TouchableOpacity
                    className="py-4 rounded-2xl items-center mb-3 shadow-xl shadow-blue-900/20"
                    style={{ backgroundColor: primaryColor }}
                    onPress={() => router.push({
                        pathname: "/booking",
                        params: {
                            id: room?._id,
                            slug: slug || room?._id,
                            checkIn: checkIn,
                            checkOut: checkOut,
                            adults: adults,
                            children: children,
                            rooms: 1,
                            roomTotal: roomTotal.toFixed(2),
                            tax: tax.toFixed(2),
                            serviceCharge: serviceCharge.toFixed(2),
                            grandTotal: grandTotal.toFixed(2)
                        }
                    })}
                >
                    <Text className="text-white font-black tracking-widest uppercase text-base">Book This Room</Text>
                </TouchableOpacity>

                <View className="flex-row items-center mb-3">
                    <View className="flex-1 h-[1px] bg-gray-100" />
                    <Text className="px-4 text-gray-700 font-black text-sm">OR</Text>
                    <View className="flex-1 h-[1px] bg-gray-100" />
                </View>

                <TouchableOpacity
                    className="py-4 rounded-2xl items-center border-2"
                    style={{ borderColor: primaryColor }}
                    onPress={() => router.push("/(drawer)/contact")}
                >
                    <Text className="font-semibold tracking-widest uppercase text-sm" style={{ color: primaryColor }}>Send  Enquiry</Text>
                </TouchableOpacity>
            </View>

            {/* In-Tab Date Picker Modal */}
            <Modal
                visible={showDatePicker}
                transparent={true}
                animationType="slide"
                onRequestClose={() => setShowDatePicker(false)}
            >
                <View className="flex-1 justify-end bg-black/50">
                    <View className="bg-white rounded-t-[40px] p-6 pb-12 shadow-2xl">
                        <View className="flex-row justify-between items-center mb-6 px-2">
                            <Text className="text-xl font-black" style={{ color: navyColor, fontFamily: "Expressa-Serial" }}>
                                {selectingFor === 'checkIn' ? 'Select Check-In' : 'Select Check-Out'}
                            </Text>
                            <TouchableOpacity onPress={() => setShowDatePicker(false)}>
                                <Ionicons name="close-circle" size={32} color="#cbd5e1" />
                            </TouchableOpacity>
                        </View>

                        <Calendar
                            onDayPress={(day: any) => {
                                if (selectingFor === 'checkIn') {
                                    setCheckIn(day.dateString);
                                    if (checkOut && day.dateString >= checkOut) {
                                        setCheckOut("");
                                    }
                                } else {
                                    if (checkIn && day.dateString <= checkIn) return;
                                    setCheckOut(day.dateString);
                                }
                            }}
                            minDate={selectingFor === 'checkOut' ? checkIn : new Date().toISOString().split('T')[0]}
                            markedDates={{
                                [selectingFor === 'checkIn' ? checkIn : checkOut]: {
                                    selected: true,
                                    selectedColor: redColor,
                                }
                            }}
                        />

                        <TouchableOpacity
                            onPress={() => setShowDatePicker(false)}
                            className="mt-8 py-5 rounded-2xl items-center"
                            style={{ backgroundColor: navyColor }}
                        >
                            <Text className="text-white font-black uppercase tracking-widest">Apply Date</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </Modal>
        </View>
    );
};

export default BookingTab;
