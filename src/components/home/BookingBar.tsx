import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { Modal, Text, TouchableOpacity, View } from 'react-native';
import { Calendar } from 'react-native-calendars';
import { useTheme } from '../../../constants/ThemeContext';

const BookingBar = () => {
    const { colors } = useTheme();
    const router = useRouter();

    // Set default dates: Today and Tomorrow
    const today = new Date();
    const tomorrow = new Date();
    tomorrow.setDate(today.getDate() + 1);

    const formatDate = (date: Date) => date.toISOString().split('T')[0];

    const [arrival, setArrival] = useState(formatDate(today));
    const [departure, setDeparture] = useState(formatDate(tomorrow));
    const [adults, setAdults] = useState('1');
    const [children, setChildren] = useState('0');
    const [showCalendar, setShowCalendar] = useState<'arrival' | 'departure' | null>(null);

    const handleCheckAvailability = () => {
        const params = new URLSearchParams();
        if (arrival) params.append('arrival', arrival);
        if (departure) params.append('departure', departure);
        params.append('adults', adults);
        params.append('children', children);

        router.push(`/rooms?${params.toString()}` as any);
    };

    const onDayPress = (day: any) => {
        if (showCalendar === 'arrival') {
            setArrival(day.dateString);
            // If departure is before or same as new arrival, set departure to day after arrival
            const arrDate = new Date(day.dateString);
            const depDate = new Date(departure);
            if (depDate <= arrDate) {
                const nextDay = new Date(arrDate);
                nextDay.setDate(arrDate.getDate() + 1);
                setDeparture(formatDate(nextDay));
            }
        } else if (showCalendar === 'departure') {
            setDeparture(day.dateString);
        }
        setShowCalendar(null);
    };

    return (
        <View style={{ backgroundColor: colors.card, borderColor: colors.border }} className="mx-4 -mt-20 rounded-2xl shadow-2xl p-8 z-20 border">
            <View className="flex-row flex-wrap justify-between">
                {/* Arrival */}
                <TouchableOpacity
                    onPress={() => setShowCalendar('arrival')}
                    style={{ backgroundColor: colors.inputBg, borderColor: colors.border }}
                    className="w-[47%] mb-6 p-3 rounded-xl border"
                >
                    <Text className="text-[#c23535] text-[10px] font-black uppercase tracking-widest mb-2">Arrival</Text>
                    <View className="flex-row items-center justify-between">
                        <Text style={{ color: colors.text }} className="font-bold text-sm">{arrival || 'Pick Date'}</Text>
                        <Ionicons name="calendar" size={16} color="#c23535" />
                    </View>
                </TouchableOpacity>

                {/* Departure */}
                <TouchableOpacity
                    onPress={() => setShowCalendar('departure')}
                    style={{ backgroundColor: colors.inputBg, borderColor: colors.border }}
                    className="w-[47%] mb-6 p-3 rounded-xl border"
                >
                    <Text className="text-[#c23535] text-[10px] font-black uppercase tracking-widest mb-2">Departure</Text>
                    <View className="flex-row items-center justify-between">
                        <Text style={{ color: colors.text }} className="font-bold text-sm">{departure || 'Pick Date'}</Text>
                        <Ionicons name="calendar" size={16} color="#c23535" />
                    </View>
                </TouchableOpacity>

                {/* Adults */}
                <View style={{ backgroundColor: colors.inputBg, borderColor: colors.border }} className="w-[47%] mb-6 p-3 rounded-xl border">
                    <Text className="text-[#c23535] text-[10px] font-black uppercase tracking-widest mb-2">Adults</Text>
                    <View className="flex-row items-center justify-between">
                        <Text style={{ color: colors.text }} className="font-bold text-base">{adults}</Text>
                        <View className="flex-row gap-3">
                            <TouchableOpacity onPress={() => setAdults(Math.max(1, parseInt(adults) - 1).toString())}>
                                <Ionicons name="remove-circle" size={24} color={colors.tabInactive} />
                            </TouchableOpacity>
                            <TouchableOpacity onPress={() => setAdults((parseInt(adults) + 1).toString())}>
                                <Ionicons name="add-circle" size={24} color="#c23535" />
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>

                {/* Children */}
                <View style={{ backgroundColor: colors.inputBg, borderColor: colors.border }} className="w-[47%] mb-6 p-3 rounded-xl border">
                    <Text className="text-[#c23535] text-[10px] font-black uppercase tracking-widest mb-2">Children</Text>
                    <View className="flex-row items-center justify-between">
                        <Text style={{ color: colors.text }} className="font-bold text-base">{children}</Text>
                        <View className="flex-row gap-3">
                            <TouchableOpacity onPress={() => setChildren(Math.max(0, parseInt(children) - 1).toString())}>
                                <Ionicons name="remove-circle" size={24} color={colors.tabInactive} />
                            </TouchableOpacity>
                            <TouchableOpacity onPress={() => setChildren((parseInt(children) + 1).toString())}>
                                <Ionicons name="add-circle" size={24} color="#c23535" />
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            </View>

            <TouchableOpacity
                onPress={handleCheckAvailability}
                className="bg-[#c23535] py-5 rounded-full items-center mt-2 shadow-lg shadow-red-200"
                activeOpacity={0.8}
            >
                <Text className="text-white font-black uppercase tracking-[0.2em] text-[13px]">Check Availability</Text>
            </TouchableOpacity>

            <Modal visible={!!showCalendar} transparent animationType="slide">
                <View className="flex-1 justify-end bg-black/50">
                    <View style={{ backgroundColor: colors.card }} className="p-4 rounded-t-3xl">
                        <View className="flex-row justify-between items-center mb-4">
                            <Text style={{ color: colors.text }} className="text-lg font-bold">Select {showCalendar === 'arrival' ? 'Arrival' : 'Departure'} Date</Text>
                            <TouchableOpacity onPress={() => setShowCalendar(null)}>
                                <Ionicons name="close" size={24} color={colors.text} />
                            </TouchableOpacity>
                        </View>
                        <Calendar
                            onDayPress={onDayPress}
                            minDate={new Date().toISOString().split('T')[0]}
                            markedDates={{
                                [showCalendar === 'arrival' ? arrival : departure]: { selected: true, selectedColor: '#c23535' }
                            }}
                            theme={{
                                calendarBackground: colors.card,
                                textSectionTitleColor: colors.textSecondary,
                                selectedDayBackgroundColor: '#c23535',
                                selectedDayTextColor: '#ffffff',
                                todayTextColor: '#c23535',
                                dayTextColor: colors.text,
                                textDisabledColor: colors.tabInactive,
                                dotColor: '#c23535',
                                selectedDotColor: '#ffffff',
                                arrowColor: '#c23535',
                                disabledArrowColor: colors.tabInactive,
                                monthTextColor: colors.text,
                                indicatorColor: colors.text,
                            }}
                        />
                    </View>
                </View>
            </Modal>
        </View>
    );
};

export default BookingBar;
