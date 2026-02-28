import { Ionicons } from "@expo/vector-icons";
import { StatusBar } from "expo-status-bar";
import React from "react";
import {
    Image,
    Text,
    TouchableOpacity,
    View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

interface BookingSuccessProps {
    confirmedBooking: any;
    paymentMethod: string;
    currentGrandTotal: number;
    formatPrice: (amount: number) => string;
    onViewDashboard: () => void;
    onBackHome: () => void;
    onContactSupport: () => void;
}

const BookingSuccess: React.FC<BookingSuccessProps> = ({
    confirmedBooking,
    paymentMethod,
    currentGrandTotal,
    formatPrice,
    onViewDashboard,
    onBackHome,
    onContactSupport
}) => {
    return (
        <SafeAreaView className="flex-1 justify-center" style={{ backgroundColor: "#F8FAFC" }}>
            <StatusBar style="dark" />

                <View className="items-center px-6 ">
                    {/* Success Card */}
                    <View className="w-full bg-white rounded-[40px] p-8 shadow-2xl shadow-gray-200 border border-gray-50">
                        {/* Accent line at top */}
                        <View className="absolute top-0 left-10 right-10 h-1.5 bg-[#EDA337] rounded-b-full shadow-sm" />

                        <View className="items-center mt-4">
                            {/* Success Icon with small gold coin */}
                            <View>
                                <View className="w-20 h-20 bg-[#f0fdf4] rounded-full items-center justify-center">
                                    <Ionicons name="checkmark" size={44} color="#22c55e" />
                                </View>
                                <View className="absolute -top-1 -right-1 w-8 h-8 bg-[#EDA337] rounded-full items-center justify-center border-4 border-white shadow-sm">
                                    <Ionicons name="sparkles" size={12} color="white" />
                                </View>
                            </View>

                            <Text className="text-3xl font-black mt-8 mb-4 text-center" style={{ color: "#283862", fontFamily: "Expressa-Serial" }}>
                                Booking Confirmed!
                            </Text>

                            <Text className="text-center text-gray-400 font-medium leading-5 mb-10 px-4">
                                Thank you for choosing AvensStay. Your reservation has been successfully processed and a confirmation email is on its way.
                            </Text>

                            {/* Details Box */}
                            <View className="w-full bg-[#F8FAFC] rounded-3xl p-6 mb-8 border border-gray-100">
                                <View className="mb-6">
                                    <Text className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1.5">Booking ID</Text>
                                    <Text className="text-sm font-black tracking-tight" style={{ color: "#283862" }}>
                                        #{confirmedBooking?.id || confirmedBooking?._id || "699FCD61971..."}
                                    </Text>
                                </View>

                                <View className="h-[1px] bg-gray-200/50 mb-6" />

                                <View className="flex-row">
                                    <View className="flex-1">
                                        <Text className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1.5">Total Amount</Text>
                                        <Text className="text-xl font-black" style={{ color: "#c23535" }}>
                                            {formatPrice(confirmedBooking?.totalAmount || currentGrandTotal)}
                                        </Text>
                                    </View>
                                    <View className="flex-1">
                                        <Text className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1.5 text-right">Payment Status</Text>
                                        <View className="flex-row items-center justify-end">
                                            <View className="w-2 h-2 rounded-full bg-[#F1510C] mr-2" />
                                            <Text className="text-[11px] font-black uppercase tracking-tight text-right w-16" style={{ color: "#283862" }}>
                                                {confirmedBooking?.paymentMode === 'Cash' || paymentMethod === 'arrival' ? 'PAY ON ARRIVAL' : 'PAID'}
                                            </Text>
                                        </View>
                                    </View>
                                </View>
                            </View>

                            {/* Buttons */}
                            <TouchableOpacity
                                onPress={onViewDashboard}
                                className="w-full py-5 rounded-2xl items-center mb-4 bg-[#283862] shadow-xl shadow-blue-900/30"
                            >
                                <Text className="text-white font-black uppercase tracking-[2px] text-xs">View Dashboard</Text>
                            </TouchableOpacity>

                            <TouchableOpacity
                                onPress={onBackHome}
                                className="w-full py-5 rounded-2xl items-center border-2 border-[#283862]/20"
                            >
                                <Text className="font-black uppercase tracking-[2px] text-xs" style={{ color: "#283862" }}>Back to Home</Text>
                            </TouchableOpacity>

                            {/* Footer text in card */}
                            <View className="flex-row justify-between w-full mt-10 px-2">
                                <TouchableOpacity onPress={onContactSupport}>
                                    <Text className="text-[10px] font-bold text-gray-400 underline italic">Need help? Contact support</Text>
                                </TouchableOpacity>
                                <View className="flex-row items-center">
                                    <View className="w-2 h-2 rounded-full bg-green-500 mr-1.5" />
                                    <Text className="text-[10px] font-bold text-gray-400">Secure Booking System</Text>
                                </View>
                            </View>
                        </View>
                    </View>
                </View>

              
        </SafeAreaView>
    );
};

export default BookingSuccess;
