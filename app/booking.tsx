import { getImageUrl } from "@/src/utils/imageHelper";
import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import React, { useEffect, useState } from "react";
import {
    ActivityIndicator,
    Image,
    Modal,
    ScrollView,
    Text,
    TextInput,
    TouchableOpacity,
    View
} from "react-native";
import { Calendar } from 'react-native-calendars';
import { SafeAreaView } from "react-native-safe-area-context";
import { useTheme } from "../constants/ThemeContext";
import { billingAddressService } from "../src/api/billingAddressService";
import { bookingService } from "../src/api/bookingService";
import { cartService } from "../src/api/cartService";
import { siteService } from "../src/api/siteServices";
import BookingSuccess from "../src/components/hotel/BookingSuccess";
import { COUNTRIES } from "../src/constants/Countries";
import { useCurrency } from "../src/hooks/useCurrency";
import { usePayment } from "../src/hooks/usePayment";
import { useAuthStore } from "../src/store/useAuthStore";

const countryCodeMap: Record<string, string> = {
    "India": "+91",
    "United States": "+1",
    "United Kingdom": "+44",
    "Australia": "+61",
    "Afghanistan": "+93",
    "Albania": "+355",
    "Canada": "+1"
};

interface Room {
    _id: string;
    name: string;
    price: number;
    previewImage?: string;
    image?: string;
    photo?: string;
    thumbnail?: string;
    maxAdults?: number;
    maxChildren?: number;
    baseAdults?: number;
    baseChildren?: number;
    extraAdultPrice?: number;
    extraChildPrice?: number;
}

export default function BookingScreen() {
    const params = useLocalSearchParams();
    const {
        id,
        checkIn,
        checkOut,
        adults: paramAdults,
        children: paramChildren,
        roomTotal,
        tax,
        serviceCharge,
        grandTotal
    } = params;

    const router = useRouter();
    const { colors, isDarkMode } = useTheme();
    const { formatPrice, currencyIcon } = useCurrency();
    const { processPayment, isProcessing: isPaymentProcessing } = usePayment();
    const { user } = useAuthStore();
    const [room, setRoom] = useState<Room | null>(null);
    const [loading, setLoading] = useState(true);
    const [isBooking, setIsBooking] = useState(false);

    const [adults, setAdults] = useState(Number(paramAdults) || 2);
    const [children, setChildren] = useState(Number(paramChildren) || 0);
    const [paymentMethod, setPaymentMethod] = useState("arrival");
    const [showSuccess, setShowSuccess] = useState(false);
    const [confirmedBooking, setConfirmedBooking] = useState<any>(null);
    const [extraServices, setExtraServices] = useState<any[]>([]);
    const [cart, setCart] = useState<any>(null);

    // Date Selection State with past date protection
    const getInitialDates = () => {
        const today = new Date().toISOString().split('T')[0];
        const tomorrow = new Date(Date.now() + 86400000).toISOString().split('T')[0];

        let start = params.checkIn?.toString() || today;
        let end = params.checkOut?.toString() || tomorrow;

        // Reset to today/tomorrow if the passed params are in the past
        if (start < today) start = today;
        if (end <= start) {
            const startDate = new Date(start);
            end = new Date(startDate.getTime() + 86400000).toISOString().split('T')[0];
        }

        return { start, end };
    };

    const initialDates = getInitialDates();
    const [selectedCheckIn, setSelectedCheckIn] = useState(initialDates.start);
    const [selectedCheckOut, setSelectedCheckOut] = useState(initialDates.end);
    const [showDatePicker, setShowDatePicker] = useState(false);
    const [selectingFor, setSelectingFor] = useState<'checkIn' | 'checkOut'>('checkIn');

    // Custom Alert State for Premium UI
    const [alertConfig, setAlertConfig] = useState<{
        visible: boolean;
        type: 'success' | 'error' | 'info' | 'confirm';
        title: string;
        message: string;
        onConfirm?: () => void;
        onCancel?: () => void;
        confirmText?: string;
        cancelText?: string;
    }>({
        visible: false,
        type: 'success',
        title: '',
        message: ''
    });

    const triggerAlert = (config: Omit<typeof alertConfig, 'visible'>) => {
        setAlertConfig({ ...config, visible: true });
    };

    const closeAlert = () => {
        setAlertConfig(prev => ({ ...prev, visible: false }));
    };

    // Calculate initial nights from protected dates
    const initialNights = Math.max(1, Math.round(
        (new Date(initialDates.end).getTime() - new Date(initialDates.start).getTime()) / (1000 * 60 * 60 * 24)
    )) || 1;

    // Billing Address State
    const [billingData, setBillingData] = useState({
        fullName: user?.name || "",
        email: user?.email || "",
        phone: user?.phone || "",
        address: "",
        city: "",
        country: "",
        state: "",
        zipCode: "",
        company: "",
        notes: ""
    });
    const [errors, setErrors] = useState<Record<string, string>>({});
    const [touched, setTouched] = useState<Record<string, boolean>>({});
    const [billingAddressId, setBillingAddressId] = useState<string | null>(null);
    const [isAddressSaved, setIsAddressSaved] = useState(false);
    const [isSaving, setIsSaving] = useState(false);
    const [savedAddresses, setSavedAddresses] = useState<any[]>([]);
    const [showAddressList, setShowAddressList] = useState(false);

    // Dropdown Modal State
    const [selectionModal, setSelectionModal] = useState<{
        visible: boolean;
        type: 'country' | 'state';
        data: string[];
        title: string;
    }>({
        visible: false,
        type: 'country',
        data: [],
        title: ""
    });
    const [searchQuery, setSearchQuery] = useState("");

    useEffect(() => {
        if (user?._id) {
            fetchSavedAddress();
            fetchCart();
            fetchExtraServices();
        }
    }, [user?._id]);

    const fetchCart = async () => {
        try {
            const data = await cartService.getCart();
            setCart(data);
        } catch (error) {
            console.log("Error fetching cart:", error);
        }
    };

    const fetchExtraServices = async () => {
        try {
            const res = await siteService.getServices();
            if (res && res.data) {
                setExtraServices(res.data);
            }
        } catch (error) {
            console.log("Error fetching services:", error);
        }
    };

    const fetchSavedAddress = async () => {
        try {
            const response = await billingAddressService.getBillingAddressByCustomerId(user?._id as string);
            console.log("Fetched saved address response:", JSON.stringify(response, null, 2));

            const bAddress = (response as any).data || response;
            if (bAddress && bAddress._id) {
                setBillingAddressId(bAddress._id);
            }

            if (bAddress?.addresses && Array.isArray(bAddress.addresses)) {
                setSavedAddresses(bAddress.addresses);
                const address = bAddress.addresses.find((a: any) => a.isDefault) || bAddress.addresses[0];
                if (address) {
                    setBillingData({
                        fullName: address.fullName || "",
                        email: address.email || "",
                        phone: address.phone || "",
                        address: (Array.isArray(address.streetAddress) ? address.streetAddress[0] : address.streetAddress) || address.address || "",
                        city: address.city || "",
                        country: address.country || "",
                        state: address.state || "",
                        zipCode: address.zipCode || "",
                        company: address.company || "",
                        notes: address.notes || ""
                    });
                    setIsAddressSaved(true);
                }
            }
        } catch (error) {
            console.log("Error fetching saved address:", error);
        }
    };

    useEffect(() => {
        if (user) {
            setBillingData(prev => ({
                ...prev,
                fullName: user.name || prev.fullName,
                email: user.email || prev.email,
                phone: user.phone || prev.phone
            }));
        }
    }, [user]);

    const validateField = (name: string, value: string) => {
        switch (name) {
            case "phone":
                if (!value?.trim()) return "Phone is required";
                if (!/^[0-9+()\s-]+$/.test(value)) return "Invalid phone number";
                const cleanedPhone = value.replace(/\s/g, '');
                if (cleanedPhone.length < 8 || cleanedPhone.length > 15) return "Invalid length";
                break;
            case "zipCode":
                if (!value?.trim()) return "Zip code is required";
                break;
            case "fullName":
                if (!value?.trim()) return "Name is required";
                break;
            case "email":
                if (!value?.trim()) return "Email is required";
                if (!/^\S+@\S+\.\S+$/.test(value)) return "Invalid email";
                break;
            case "address":
                if (!value?.trim()) return "Address is required";
                break;
            case "city":
                if (!value?.trim()) return "City is required";
                break;
            case "country":
                if (!value?.trim()) return "Country is required";
                break;
            default:
                return "";
        }
        return "";
    };

    const validateForm = (): boolean => {
        const newErrors: Record<string, string> = {};
        const fieldsToValidate = ['fullName', 'email', 'phone', 'address', 'city', 'country', 'zipCode'];

        fieldsToValidate.forEach(field => {
            const error = validateField(field, (billingData as any)[field]);
            if (error) newErrors[field] = error;
        });

        if (!selectedCheckIn) newErrors.checkIn = "Check-in date required";
        if (!selectedCheckOut) newErrors.checkOut = "Check-out date required";

        const todayStr = new Date().toISOString().split('T')[0];

        if (selectedCheckIn && selectedCheckIn < todayStr) {
            newErrors.checkIn = 'Check-in cannot be in the past';
        }
        if (selectedCheckIn && selectedCheckOut && selectedCheckOut <= selectedCheckIn) {
            newErrors.checkOut = 'Check-out must be after check-in';
        }

        setErrors(newErrors);
        const allTouched: Record<string, boolean> = {};
        fieldsToValidate.forEach(f => allTouched[f] = true);
        setTouched(allTouched);

        return Object.keys(newErrors).length === 0;
    };

    const handleSelectSavedAddress = (address: any) => {
        setBillingData({
            fullName: address.fullName || "",
            email: address.email || "",
            phone: address.phone || "",
            address: (Array.isArray(address.streetAddress) ? address.streetAddress[0] : address.streetAddress) || address.address || "",
            city: address.city || "",
            country: address.country || "",
            state: address.state || "",
            zipCode: address.zipCode || "",
            company: address.company || "",
            notes: address.notes || ""
        });
        setIsAddressSaved(true);
        setShowAddressList(false);
    };

    const handleAddNewAddress = () => {
        setBillingData({
            fullName: user?.name || "",
            email: user?.email || "",
            phone: user?.phone || "",
            address: "",
            city: "",
            country: "",
            state: "",
            zipCode: "",
            company: "",
            notes: ""
        });
        setIsAddressSaved(false);
        setShowAddressList(false);
    };

    const handleSaveAddress = async () => {
        if (!user) {
            triggerAlert({ type: 'error', title: 'Authentication Required', message: 'Please sign in to save your billing address.' });
            return null;
        }
        // Validation
        if (!billingData.fullName || !billingData.email || !billingData.phone || !billingData.city || !billingData.country || !billingData.address) {
            triggerAlert({ type: 'error', title: 'Missing Fields', message: 'Please fill in all required fields marked with *' });
            return null;
        }

        try {
            setIsSaving(true);

            const newAddress = {
                city: billingData.city || "",
                country: billingData.country || "",
                email: billingData.email || "",
                fullName: billingData.fullName || "",
                isDefault: true,
                phone: billingData.phone || "",
                state: billingData.state || "",
                streetAddress: [billingData.address || ""],
                zipCode: billingData.zipCode || ""
            };

            console.log("Saving address for customer:", user?._id);
            let response;
            if (billingAddressId) {
                console.log("Updating existing billing record:", billingAddressId);
                // Use update with undefined addressId to append a new address to the existing container
                response = await billingAddressService.updateBillingAddress(billingAddressId, undefined, newAddress);
            } else {
                console.log("Creating initial billing record...");
                response = await billingAddressService.createBillingAddress({
                    customerId: user?._id || "699eb88d00580d3e744c26d6",
                    addresses: [newAddress]
                });
            }

            const bAddress = (response as any).data || response;
            if (bAddress) {
                if (bAddress._id) setBillingAddressId(bAddress._id);
                if (bAddress.addresses) setSavedAddresses(bAddress.addresses);
                setIsAddressSaved(true);
                console.log("Address saved successfully, ID:", bAddress._id);
                return bAddress._id || "saved";
            }
            setIsAddressSaved(true);
            return "saved";
        } catch (error: any) {
            console.error("Error saving address:");
            if (error.response) {
                console.error("Status:", error.response.status);
                console.error("Data:", JSON.stringify(error.response.data));
                triggerAlert({ type: 'error', title: 'Error', message: error.response.data?.message || 'Failed to save address' });
            } else {
                console.error("Message:", error.message);
                triggerAlert({ type: 'error', title: 'Network Error', message: 'Failed to save address. Please check your connection.' });
            }
            return null;
        } finally {
            setIsSaving(false);
        }
    };

    // UI Colors
    const navyColor = "#283862";
    const redColor = "#c23535";
    const orangeColor = "#f0a53d";

    // Dynamic Calculations
    const nights = (selectedCheckIn && selectedCheckOut)
        ? Math.max(1, Math.round((new Date(selectedCheckOut).getTime() - new Date(selectedCheckIn).getTime()) / (1000 * 60 * 60 * 24)))
        : 1;

    // Use initialParams to recover the base price per night correctly
    const baseAdults = room?.baseAdults || 2;
    const baseChildren = room?.baseChildren || 0;
    const extraAdultPrice = room?.extraAdultPrice || 50;
    const extraChildPrice = room?.extraChildPrice || 25;

    const initialAdults = Number(params.adults) || baseAdults;
    const initialChildren = Number(params.children) || baseChildren;
    const initialExtrasPerNight = (Math.max(0, initialAdults - baseAdults) * extraAdultPrice) + (initialChildren * extraChildPrice);

    const basePrice = room?.price || (params.roomTotal ? (Number(params.roomTotal) / initialNights) - initialExtrasPerNight : 256);
    const extraAdultsFee = Math.max(0, adults - baseAdults) * extraAdultPrice;
    const childrenFee = Math.max(0, children - baseChildren) * extraChildPrice;

    // Support for extra services if we add them later (similar to web)
    const [selectedExtras, setSelectedExtras] = useState<string[]>([]);
    const extrasTotalPerNight = selectedExtras.reduce((acc, extraTitle) => {
        const service = extraServices.find(s => s.title === extraTitle);
        return acc + (service?.price || 0);
    }, 0);

    const currentRoomTotal = (basePrice + extraAdultsFee + childrenFee + extrasTotalPerNight) * nights;
    const currentTax = currentRoomTotal * 0.10;
    const currentServiceCharge = currentRoomTotal * 0.05;
    const currentGrandTotal = currentRoomTotal + currentTax + currentServiceCharge;
    const loyaltyPoints = Math.floor(currentGrandTotal * 10);

    useEffect(() => {
        const fetchId = (params.slug || params.id) as string;
        if (fetchId) fetchRoomDetails(fetchId);
    }, [params.id, params.slug]);

    const fetchRoomDetails = async (fetchId: string) => {
        try {
            setLoading(true);
            console.log("Fetching room details for:", fetchId);
            const response = await siteService.getRoomBySlug(fetchId);
            const data = response?.data || response?.room || response;
            console.log("Room data fetched successfully");
            setRoom(data);
        } catch (error: any) {
            console.error("Error fetching room details:");
            if (error.response) {
                console.error("Status:", error.response.status);
                console.error("Data:", JSON.stringify(error.response.data));
            } else {
                console.error("Message:", error.message);
            }
        } finally {
            setLoading(false);
        }
    };

    const handlePlaceBooking = async () => {
        if (!user) {
            triggerAlert({ type: 'error', title: 'Authentication Required', message: 'Please sign in to place a booking.' });
            return;
        }

        if (!validateForm()) {
            triggerAlert({ type: 'error', title: 'Missing Information', message: 'Please fill in all required billing and booking details.' });
            return;
        }

        try {
            setIsBooking(true);

            let currentBillingId = billingAddressId;
            if (!currentBillingId || !isAddressSaved) {
                console.log("Address not saved or form dirty, saving now...");
                const savedId = await handleSaveAddress();
                if (!savedId) {
                    setIsBooking(false);
                    return; // Stop if saving failed
                }
                currentBillingId = billingAddressId || savedId;
            }

            // 1. Prepare Booking Data - EXACT MATCH FOR BACKEND REQS
            const bookingPayload = {
                guestName: billingData.fullName,
                guestEmail: billingData.email,
                guestPhone: billingData.phone,
                user: user?._id,
                room: room?._id || id,
                rooms: [
                    {
                        roomId: room?._id || id,
                        roomName: room?.name || "Room",
                        price: currentGrandTotal,
                        guestDetails: {
                            adults: adults,
                            children: children
                        }
                    }
                ],
                checkIn: selectedCheckIn,
                checkOut: selectedCheckOut,
                totalAmount: currentGrandTotal,
                specialRequests: billingData.notes,
                billingAddressId: currentBillingId,
                paymentStatus: 'Pending',
                paymentMode: paymentMethod === 'arrival' ? 'Cash' : 'Card',
                bookingStatus: 'Pending'
            };

            if (paymentMethod === "online") {
                // Online Payment Flow
                console.log("Initiating payment for amount:", currentGrandTotal);
                await processPayment({
                    amount: currentGrandTotal,
                    name: billingData.fullName,
                    email: billingData.email,
                    phone: billingData.phone,
                    description: `Booking for ${room?.name || 'Room'}`,
                    onSuccess: async (response) => {
                        try {
                            // Create actual booking after successful payment
                            const finalPayload = {
                                ...bookingPayload,
                                paymentId: response.razorpay_payment_id || response.razorpay_paymentId,
                                orderId: response.razorpay_order_id || response.razorpay_orderId,
                                paymentStatus: "Paid",
                                paymentMode: "Card"
                            };
                            console.log("Payment Success, creating booking with payload:", JSON.stringify(finalPayload, null, 2));

                            const bookingResp = await bookingService.createBooking(finalPayload);

                            // 2. Immediate UI Update
                            setConfirmedBooking(bookingResp);
                            setShowSuccess(true);
                            setIsBooking(false);

                            // 3. Background Cleanup (Non-blocking)
                            cartService.clearCart().catch(err => console.log("Background cart clear failed:", err));

                            triggerAlert({
                                type: 'success',
                                title: 'Booking Successful!',
                                message: `Your booking has been confirmed.\n\nYou earned ${loyaltyPoints} loyalty points! 🎉`
                            });
                        } catch (err: any) {
                            console.error("Booking Creation Failed:", err);
                            const errorMsg = err.response?.data?.message || err.message || "Unknown error";
                            triggerAlert({
                                type: 'error',
                                title: 'Booking Error',
                                message: `Confirmation failed: ${errorMsg}`
                            });
                        } finally {
                            setIsBooking(false);
                        }
                    },
                    onFailure: (error) => {
                        setIsBooking(false);
                        const isCancelled = error?.description?.toLowerCase().includes("cancel") ||
                            error?.message?.toLowerCase().includes("cancel") ||
                            error?.code === 2;

                        if (isCancelled) {
                            triggerAlert({
                                type: 'info',
                                title: 'Payment Cancelled',
                                message: 'The payment process was cancelled.'
                            });
                        } else {
                            const errorMsg = error.response?.data?.message || error?.description || error?.message || "Something went wrong during payment.";
                            triggerAlert({
                                type: 'error',
                                title: 'Payment Failed',
                                message: ''
                            });
                        }
                    }
                });
            } else {
                // Cash on Arrival flow
                const cashPayload = {
                    ...bookingPayload,
                    paymentStatus: "Pending",
                    paymentMode: "Cash"
                };

                const bookingResp = await bookingService.createBooking(cashPayload);

                // Immediate UI Update
                setConfirmedBooking(bookingResp);
                setShowSuccess(true);
                setIsBooking(false);

                // Background Cleanup (Non-blocking)
                cartService.clearCart().catch(err => console.log("Background cart clear failed:", err));
            }
        } catch (error: any) {
            setIsBooking(false);
            triggerAlert({ type: 'error', title: 'Error', message: error.message || 'Failed to place booking. Please try again.' });
        }
    };

    const handleSelectCountry = () => {
        setSelectionModal({
            visible: true,
            type: 'country',
            data: COUNTRIES.map(c => c.name),
            title: "Select Country"
        });
        setSearchQuery("");
    };

    const handleSelectState = () => {
        if (!billingData.country) {
            alert("Please select a country first");
            return;
        }
        const countryData = COUNTRIES.find(c => c.name === billingData.country);
        if (countryData) {
            setSelectionModal({
                visible: true,
                type: 'state',
                data: countryData.states,
                title: "Select State"
            });
            setSearchQuery("");
        }
    };

    const onSelectItem = (item: string) => {
        if (selectionModal.type === 'country') {
            setBillingData(prev => {
                const newCode = countryCodeMap[item] || "";
                const oldCode = countryCodeMap[prev.country] || "";
                let newPhone = prev.phone;

                if (!newPhone || newPhone.trim() === "") {
                    newPhone = newCode;
                } else if (oldCode && newPhone.startsWith(oldCode)) {
                    newPhone = newCode + newPhone.slice(oldCode.length);
                } else if (!oldCode && newCode && !newPhone.startsWith("+")) {
                    newPhone = newCode + " " + newPhone;
                }

                return { ...prev, country: item, state: "", phone: newPhone };
            });
            if (errors.country) setErrors(prev => ({ ...prev, country: "" }));
        } else {
            setBillingData({ ...billingData, state: item });
        }
        setSelectionModal({ ...selectionModal, visible: false });
    };

    const filteredData = selectionModal.data.filter(item =>
        item.toLowerCase().includes(searchQuery.toLowerCase())
    );

    if (loading && !params.image) {
        return (
            <View className="flex-1 items-center justify-center" style={{ backgroundColor: colors.bg }}>
                <ActivityIndicator size="large" color={colors.secondary} />
            </View>
        );
    }

    const roomImage = room
        ? getImageUrl(room.previewImage || room.image || room.photo || room.thumbnail)
        : (params.image ? params.image.toString() : "https://via.placeholder.com/800x500?text=No+Image");

    if (showSuccess) {
        return (
            <BookingSuccess
                confirmedBooking={confirmedBooking}
                paymentMethod={paymentMethod}
                currentGrandTotal={currentGrandTotal}
                formatPrice={formatPrice}
                onViewDashboard={() => router.push("/(drawer)/(tabs)/rooms")}
                onBackHome={() => router.push("/(drawer)/(tabs)/rooms")}
                onContactSupport={() => router.push("/(drawer)/contact")}
            />
        );
    }

    return (
        <SafeAreaView className="flex-1" style={{ backgroundColor: colors.bg }}>
            <StatusBar style={isDarkMode ? "light" : "dark"} />

            {/* Top Bar */}
            <View className="ml-4 mt-3 flex-row items-center">
                <TouchableOpacity onPress={() => router.back()} className="w-12 h-12 items-center justify-center">
                    <Ionicons name="chevron-back" size={30} color={colors.text} />
                </TouchableOpacity>
                <Text className="text-xl font-black ml-2" style={{ color: colors.text, fontFamily: "Expressa-Serial" }}>Checkout</Text>
            </View>

            <ScrollView className="flex-1" showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 40 }}>
                <View className="px-4 pt-4">

                    {/* Room Details Section - NOW FIRST */}
                    <View className="rounded-2xl bg-white p-4 mb-8 border border-gray-50 shadow-2xl">
                        <Text className="text-xl font-black my-3" style={{ color: colors.text, fontFamily: "Expressa-Serial" }}>
                            {room?.name?.toUpperCase() || params.id?.toString()?.replace(/-/g, ' ').toUpperCase() || "DELUXE ROOM"}
                        </Text>

                        <View className="w-full h-52 rounded-xl mb-6 overflow-hidden bg-gray-100">
                            <Image source={{ uri: roomImage }} style={{ width: '100%', height: '100%' }} resizeMode="cover" />
                        </View>

                        <View className="flex-row items-center mb-6">
                            <View className="flex-1 pr-4">
                                <Text className="text-[11px] text-gray-400 font-black uppercase tracking-widest mb-2">Adults</Text>
                                <View className="flex-row items-center bg-gray-50 rounded-2xl px-4 py-2 justify-between">
                                    <TouchableOpacity onPress={() => setAdults(Math.max(1, adults - 1))}>
                                        <Ionicons name="remove" size={20} color={navyColor} />
                                    </TouchableOpacity>
                                    <Text className="text-lg font-black" style={{ color: navyColor }}>{adults}</Text>
                                    <TouchableOpacity onPress={() => setAdults(Math.min(room?.maxAdults || 10, adults + 1))}>
                                        <Ionicons name="add" size={20} color={navyColor} />
                                    </TouchableOpacity>
                                </View>
                            </View>
                            <View className="flex-1 pl-4">
                                <Text className="text-[11px] text-gray-400 font-black uppercase tracking-widest mb-2">Children</Text>
                                <View className="flex-row items-center bg-gray-50 rounded-2xl px-4 py-2 justify-between">
                                    <TouchableOpacity onPress={() => setChildren(Math.max(0, children - 1))}>
                                        <Ionicons name="remove" size={20} color={navyColor} />
                                    </TouchableOpacity>
                                    <Text className="text-lg font-black" style={{ color: navyColor }}>{children}</Text>
                                    <TouchableOpacity onPress={() => setChildren(Math.min(room?.maxChildren || 10, children + 1))}>
                                        <Ionicons name="add" size={20} color={navyColor} />
                                    </TouchableOpacity>
                                </View>
                            </View>
                        </View>

                        <View className="items-end pt-2 border-t border-dotted border-gray-100">
                            <Text className="text-[10px] text-gray-400 font-black uppercase tracking-widest mb-1">Room Total</Text>
                            <Text className="text-2xl font-black" style={{ color: colors.text }}>{formatPrice(currentRoomTotal)}</Text>
                        </View>
                    </View>

                    {/* Section Header */}
                    <View className="mb-6">
                        <Text className="text-2xl font-black" style={{ color: colors.text, fontFamily: "Expressa-Serial" }}>Billing & Booking Details</Text>
                        <View className="h-1 w-12 bg-[#f0a53d] mt-1 rounded-full" />
                    </View>

                    {/* Billing Form Section */}
                    {showAddressList ? (
                        <View className="mb-8">
                            <View className="flex-row justify-between items-center mb-4">
                                <Text className="text-lg font-black" style={{ color: colors.text, fontFamily: "Expressa-Serial" }}>Select Address</Text>
                                <TouchableOpacity
                                    onPress={handleAddNewAddress}
                                    className="bg-blue-50 px-3 py-1.5 rounded-lg flex-row items-center"
                                >
                                    <Ionicons name="add-circle-outline" size={16} color={navyColor} />
                                    <Text className="ml-1 font-black text-xs uppercase tracking-tighter" style={{ color: navyColor }}>+ Add New</Text>
                                </TouchableOpacity>
                            </View>

                            {savedAddresses.length > 0 ? (
                                savedAddresses.map((addr, index) => {
                                    const streetAddr = (Array.isArray(addr.streetAddress) ? addr.streetAddress[0] : addr.streetAddress) || addr.address || "";
                                    const isSelected = billingData.address === streetAddr && isAddressSaved;

                                    return (
                                        <TouchableOpacity
                                            key={index}
                                            onPress={() => handleSelectSavedAddress(addr)}
                                            className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm mb-3"
                                        >
                                            <View className="flex-row justify-between items-start">
                                                <View className="flex-1">
                                                    <Text className="font-black text-sm" style={{ color: navyColor }}>{addr.fullName}</Text>
                                                    <Text className="text-gray-500 text-xs mt-1" numberOfLines={1}>
                                                        {streetAddr}, {addr.city}
                                                    </Text>
                                                </View>
                                                {isSelected && (
                                                    <Ionicons name="checkmark-circle" size={20} color={redColor} />
                                                )}
                                            </View>
                                        </TouchableOpacity>
                                    );
                                })
                            ) : (
                                <View className="py-8 items-center bg-gray-50 rounded-2xl mb-3">
                                    <Text className="text-gray-400 font-bold text-xs uppercase">No saved addresses</Text>
                                </View>
                            )}

                            <TouchableOpacity
                                onPress={() => setShowAddressList(false)}
                                className="mt-2 py-3 bg-gray-100 rounded-xl items-center"
                            >
                                <Text className="text-gray-600 font-bold text-xs uppercase">Back</Text>
                            </TouchableOpacity>
                        </View>
                    ) : null}

                    {!showAddressList && isAddressSaved ? (
                        <View className="mb-8">
                            <View className="flex-row justify-between items-center mb-4">
                                <Text className="text-lg font-black" style={{ color: colors.text, fontFamily: "Expressa-Serial" }}>Billing Address</Text>
                                <TouchableOpacity
                                    onPress={() => setShowAddressList(true)}
                                    className="bg-gray-100 px-3 py-1.5 rounded-lg"
                                >
                                    <Text className="text-gray-600 font-bold text-xs uppercase tracking-tighter">Change</Text>
                                </TouchableOpacity>
                            </View>
                            <View className="bg-white p-5 rounded-3xl border border-gray-100 shadow-xl shadow-gray-100">
                                <View className="flex-row items-center mb-4">
                                    <View className="w-10 h-10 rounded-full bg-blue-50 items-center justify-center mr-3">
                                        <Ionicons name="location" size={20} color={navyColor} />
                                    </View>
                                    <View className="flex-1">
                                        <Text className="font-black text-base" style={{ color: navyColor }}>{billingData.fullName}</Text>
                                        <Text className="text-gray-400 text-[10px] font-bold uppercase tracking-widest">Saved Information</Text>
                                    </View>
                                </View>

                                <View className="space-y-3">
                                    <View className="flex-row items-center">
                                        <Ionicons name="home-outline" size={14} color="#94a3b8" />
                                        <Text className="text-gray-600 ml-2 text-sm font-medium flex-1">
                                            {billingData.address}, {billingData.city}, {billingData.country}
                                        </Text>
                                    </View>
                                    <View className="flex-row items-center">
                                        <Ionicons name="mail-outline" size={14} color="#94a3b8" />
                                        <Text className="text-gray-600 ml-2 text-sm font-medium">{billingData.email}</Text>
                                    </View>
                                </View>
                            </View>
                        </View>
                    ) : null}

                    {!showAddressList && !isAddressSaved ? (
                        <View className="bg-white rounded-3xl p-6 border border-gray-100 shadow-xl mb-8">
                            <View className="flex-row justify-between items-center mb-6">
                                <Text className="text-lg font-black" style={{ color: navyColor, fontFamily: "Expressa-Serial" }}>Add New Address</Text>
                                <TouchableOpacity onPress={() => { if (savedAddresses.length > 0) setIsAddressSaved(true); }}>
                                    <Text className="text-gray-400 font-black text-[10px] uppercase tracking-widest">Use Saved</Text>
                                </TouchableOpacity>
                            </View>
                            {/* Input Fields */}
                            {[
                                { label: "Your Name *", value: billingData.fullName, key: 'fullName', placeholder: "Enter full name" },
                                { label: "Email Address *", value: billingData.email, key: 'email', placeholder: "example@mail.com" },
                                { label: "Phone *", value: billingData.phone, key: 'phone', placeholder: "+1 234 567 8900" },
                                { label: "Company", value: billingData.company, key: 'company', placeholder: "Company name (optional)" },
                                { label: "Address *", value: billingData.address, key: 'address', placeholder: "Street address" },
                            ].map((field, index) => (
                                <View key={index} className="mb-5">
                                    <Text className="text-[11px] font-black text-gray-400 uppercase tracking-widest mb-3">{field.label}</Text>
                                    <TextInput
                                        className={`border rounded-xl p-3.5 bg-[#f8fafc] text-gray-900 font-semibold text-base ${errors[field.key] ? 'border-red-500' : 'border-gray-200'}`}
                                        value={field.value}
                                        onChangeText={(text) => {
                                            setBillingData({ ...billingData, [field.key]: text });
                                            if (errors[field.key]) setErrors({ ...errors, [field.key]: "" });
                                        }}
                                        placeholder={field.placeholder}
                                        placeholderTextColor="#94a3b8"
                                    />
                                    {errors[field.key] && <Text className="text-red-500 text-[10px] mt-1 font-bold">{errors[field.key]}</Text>}
                                </View>
                            ))}

                            <TouchableOpacity onPress={handleSelectCountry} className="mb-5">
                                <Text className="text-[11px] font-black text-gray-400 uppercase tracking-widest mb-3">Country *</Text>
                                <View className={`flex-row items-center border rounded-xl p-3.5 bg-[#f8fafc] ${errors.country ? 'border-red-500' : 'border-gray-200'}`}>
                                    <Text className={`flex-1 font-semibold text-base ${billingData.country ? 'text-gray-900' : 'text-gray-400'}`}>
                                        {billingData.country || "Select Country"}
                                    </Text>
                                    <Ionicons name="chevron-down" size={20} color="#94a3b8" />
                                </View>
                                {errors.country && <Text className="text-red-500 text-[10px] mt-1 font-bold">{errors.country}</Text>}
                            </TouchableOpacity>

                            <TouchableOpacity onPress={handleSelectState} className="mb-5">
                                <Text className="text-[11px] font-black text-gray-400 uppercase tracking-widest mb-3">State</Text>
                                <View className="flex-row items-center border border-gray-200 rounded-xl p-3.5 bg-[#f8fafc]">
                                    <Text className={`flex-1 font-semibold text-base ${billingData.state ? 'text-gray-900' : 'text-gray-400'}`}>
                                        {billingData.state || "Select State"}
                                    </Text>
                                    <Ionicons name="chevron-down" size={20} color="#94a3b8" />
                                </View>
                            </TouchableOpacity>

                            {[
                                { label: "Town / City *", value: billingData.city, key: 'city', placeholder: "e.g. Chennai" },
                                { label: "Zip Code *", value: billingData.zipCode, key: 'zipCode', placeholder: "e.g. 600004" },
                            ].map((field, index) => (
                                <View key={index} className="mb-5">
                                    <Text className="text-[11px] font-black text-gray-400 uppercase tracking-widest mb-3">{field.label}</Text>
                                    <TextInput
                                        className={`border rounded-xl p-3.5 bg-[#f8fafc] text-gray-900 font-semibold text-base ${errors[field.key] ? 'border-red-500' : 'border-gray-200'}`}
                                        value={field.value}
                                        onChangeText={(text) => {
                                            setBillingData({ ...billingData, [field.key]: text });
                                            if (errors[field.key]) setErrors({ ...errors, [field.key]: "" });
                                        }}
                                        placeholder={field.placeholder}
                                        placeholderTextColor="#94a3b8"
                                    />
                                    {errors[field.key] && <Text className="text-red-500 text-[10px] mt-1 font-bold">{errors[field.key]}</Text>}
                                </View>
                            ))}

                            <View className="mb-5">
                                <Text className="text-[11px] font-black text-gray-400 uppercase tracking-widest mb-3">Special Requests (Notes)</Text>
                                <TextInput
                                    className="border border-gray-200 rounded-xl p-3.5 bg-[#f8fafc] text-gray-900 font-semibold text-base h-24"
                                    multiline
                                    textAlignVertical="top"
                                    value={billingData.notes}
                                    onChangeText={(text) => setBillingData({ ...billingData, notes: text })}
                                    placeholder="Any special requests or notes for your stay?"
                                    placeholderTextColor="#94a3b8"
                                />
                            </View>

                            <View className="flex-row gap-4 mt-4">
                                <TouchableOpacity
                                    onPress={handleSaveAddress}
                                    disabled={isSaving}
                                    className="bg-[#f0a53d] flex-row flex-1 py-4 rounded-xl items-center justify-center"
                                >
                                    {isSaving ? (
                                        <ActivityIndicator size="small" color="white" />
                                    ) : (
                                        <Text className="text-white font-black text-xs uppercase tracking-widest">Save Address</Text>
                                    )}
                                </TouchableOpacity>
                                <TouchableOpacity
                                    onPress={() => savedAddresses.length > 0 ? setIsAddressSaved(true) : setShowAddressList(true)}
                                    className="bg-white border border-gray-200 flex-1 py-4 rounded-xl items-center justify-center"
                                >
                                    <Text className="text-gray-900 font-black text-xs uppercase tracking-widest">Cancel</Text>
                                </TouchableOpacity>
                            </View>
                        </View>
                    ) : null}

                    {/* Extra Services Section */}
                    {extraServices.length > 0 && (
                        <View className="mb-8">
                            <Text className="text-2xl font-black mb-4" style={{ color: colors.text, fontFamily: "Expressa-Serial" }}>Enhance Your Stay</Text>
                            <ScrollView horizontal showsHorizontalScrollIndicator={false} className="flex-row gap-4">
                                {extraServices.map((service, index) => {
                                    const isSelected = selectedExtras.includes(service.title);
                                    return (
                                        <TouchableOpacity
                                            key={index}
                                            onPress={() => {
                                                if (isSelected) {
                                                    setSelectedExtras(selectedExtras.filter(t => t !== service.title));
                                                } else {
                                                    setSelectedExtras([...selectedExtras, service.title]);
                                                }
                                            }}
                                            className={`p-4 rounded-3xl border w-40 mr-4 ${isSelected ? 'bg-blue-50 border-[#283862]' : 'bg-white border-gray-100'}`}
                                        >
                                            <View className={`w-10 h-10 rounded-full items-center justify-center mb-3 ${isSelected ? 'bg-[#283862]' : 'bg-gray-50'}`}>
                                                <Ionicons name={isSelected ? "checkmark" : "add"} size={20} color={isSelected ? "white" : "#283862"} />
                                            </View>
                                            <Text className="font-black text-sm mb-1" style={{ color: colors.text }}>{service.title}</Text>
                                            <Text className="text-[#c23535] font-black text-xs">{formatPrice(service.price)}</Text>
                                        </TouchableOpacity>
                                    );
                                })}
                            </ScrollView>
                        </View>
                    )}

                    {/* Dates Section */}
                    {/* ... (Dates section logic) */}
                    <View className="mb-8">
                        <View className="flex-row items-center justify-between mb-4">
                            <Text className="text-2xl font-black" style={{ color: colors.text, fontFamily: "Expressa-Serial" }}>Your Dates</Text>
                            <View className="bg-[#fad7d7] px-3 py-1 rounded-md">
                                <Text className="text-[#c23535] text-[10px] font-black uppercase tracking-widest">
                                    {nights} {nights > 1 ? 'Nights' : 'Night'}
                                </Text>
                            </View>
                        </View>
                        <View className="flex-row gap-4">
                            <TouchableOpacity
                                onPress={() => { setSelectingFor('checkIn'); setShowDatePicker(true); }}
                                className="flex-1 rounded-3xl p-5 border border-gray-100 shadow-sm bg-white"
                            >
                                <Text className="text-[10px] text-gray-400 font-black uppercase tracking-widest mb-2">Check-In</Text>
                                <View className="flex-row items-center">
                                    <Ionicons name="calendar-outline" size={18} color={redColor} />
                                    <Text className="ml-2 font-black text-sm" style={{ color: colors.text }}>{selectedCheckIn || "Select"}</Text>
                                </View>
                                {errors.checkIn && <Text className="text-red-500 text-[10px] mt-1 font-bold">{errors.checkIn}</Text>}
                            </TouchableOpacity>

                            <TouchableOpacity
                                onPress={() => { setSelectingFor('checkOut'); setShowDatePicker(true); }}
                                className={`flex-1 rounded-3xl p-5 border shadow-sm bg-white ${errors.checkOut ? 'border-red-500' : 'border-gray-100'}`}
                            >
                                <Text className="text-[10px] text-gray-400 font-black uppercase tracking-widest mb-2">Check-Out</Text>
                                <View className="flex-row items-center">
                                    <Ionicons name="calendar-outline" size={18} color={redColor} />
                                    <Text className="ml-2 font-black text-sm" style={{ color: colors.text }}>{selectedCheckOut || "Select"}</Text>
                                </View>
                                {errors.checkOut && <Text className="text-red-500 text-[10px] mt-1 font-bold">{errors.checkOut}</Text>}
                            </TouchableOpacity>
                        </View>
                    </View>

                    {/* Final Booking Summary Card */}
                    <View className="bg-white rounded-lg overflow-hidden border border-gray-100 shadow-2xl mb-8">
                        <View className="p-6" style={{ backgroundColor: navyColor }}>
                            <Text className="text-white text-xl font-black" style={{ fontFamily: "Expressa-Serial" }}>Order Summary</Text>
                        </View>
                        <View className="p-8">
                            <View className="flex-row justify-between items-center mb-5">
                                <Text className="text-base font-black" style={{ color: navyColor }}>x {params.rooms || 1} Room ({nights} Nights)</Text>
                                <Text className="text-lg font-black" style={{ color: redColor }}>{formatPrice(currentRoomTotal)}</Text>
                            </View>
                            <View className="flex-row justify-between items-center mb-4">
                                <Text className="text-base font-black" style={{ color: navyColor }}>Taxes & Fees</Text>
                                <Text className="text-lg font-black" style={{ color: redColor }}>+{formatPrice(currentTax)}</Text>
                            </View>

                            {/* Detailed Service Charges Breakdown */}
                            {extraAdultsFee > 0 && (
                                <View className="flex-row justify-between items-center mb-2">
                                    <Text className="text-sm font-bold text-gray-400">Extra Adult Fee ({nights} N)</Text>
                                    <Text className="text-sm font-bold text-gray-400">+{formatPrice(extraAdultsFee * nights)}</Text>
                                </View>
                            )}
                            {childrenFee > 0 && (
                                <View className="flex-row justify-between items-center mb-2">
                                    <Text className="text-sm font-bold text-gray-400">Extra Child Fee ({nights} N)</Text>
                                    <Text className="text-sm font-bold text-gray-400">+{formatPrice(childrenFee * nights)}</Text>
                                </View>
                            )}
                            {selectedExtras.map((extraTitle, idx) => {
                                const service = extraServices.find(s => s.title === extraTitle);
                                if (!service) return null;
                                return (
                                    <View key={idx} className="flex-row justify-between items-center mb-2">
                                        <Text className="text-sm font-bold text-gray-400">{extraTitle} ({nights} N)</Text>
                                        <Text className="text-sm font-bold text-gray-400">+{formatPrice(service.price * nights)}</Text>
                                    </View>
                                );
                            })}

                            <View className="flex-row justify-between items-center mb-8 border-b border-gray-100 pb-5">
                                <Text className="text-base font-black" style={{ color: navyColor }}>Service Charge</Text>
                                <Text className="text-lg font-black" style={{ color: redColor }}>+{formatPrice(currentServiceCharge)}</Text>
                            </View>
                            <View className="flex-row justify-between items-center mb-10">
                                <Text className="text-3xl font-black" style={{ color: navyColor }}>Total Amount</Text>
                                <Text className="text-3xl font-black" style={{ color: redColor }}>{formatPrice(currentGrandTotal)}</Text>
                            </View>

                            <View className="bg-orange-50 p-4 rounded-2xl mb-10 flex-row items-center border border-orange-100">
                                <View className="w-10 h-10 bg-orange-100 rounded-full items-center justify-center mr-3">
                                    <Ionicons name="gift" size={20} color="#f0a53d" />
                                </View>
                                <View>
                                    <Text className="text-orange-900 font-black text-sm">Loyalty Reward!</Text>
                                    <Text className="text-orange-700 text-xs font-bold">You will earn {loyaltyPoints} points on this booking</Text>
                                </View>
                            </View>

                            <Text className="text-xl font-black mb-6" style={{ color: navyColor }}>Choose Payment Method</Text>

                            <TouchableOpacity
                                className="flex-row items-center mb-4 p-4 rounded-2xl bg-gray-50 border border-transparent"
                                style={paymentMethod === "arrival" ? { borderColor: redColor, backgroundColor: "#fff5f5" } : {}}
                                onPress={() => setPaymentMethod("arrival")}
                            >
                                <View className="w-6 h-6 rounded-full border-2 items-center justify-center mr-4" style={{ borderColor: paymentMethod === "arrival" ? redColor : "#cbd5e1" }}>
                                    {paymentMethod === "arrival" && <View className="w-3 h-3 rounded-full" style={{ backgroundColor: redColor }} />}
                                </View>
                                <Text className="text-sm font-black" style={{ color: navyColor }}>Pay on Arrival</Text>
                            </TouchableOpacity>

                            <TouchableOpacity
                                className="flex-row items-center mb-10 p-4 rounded-2xl bg-gray-50 border border-transparent"
                                style={paymentMethod === "online" ? { borderColor: redColor, backgroundColor: "#fff5f5" } : {}}
                                onPress={() => setPaymentMethod("online")}
                            >
                                <View className="w-6 h-6 rounded-full border-2 items-center justify-center mr-4" style={{ borderColor: paymentMethod === "online" ? redColor : "#cbd5e1" }}>
                                    {paymentMethod === "online" && <View className="w-3 h-3 rounded-full" style={{ backgroundColor: redColor }} />}
                                </View>
                                <Text className="text-sm font-black" style={{ color: navyColor }}>Online Payment (Razorpay)</Text>
                            </TouchableOpacity>

                            <TouchableOpacity
                                onPress={handlePlaceBooking}
                                disabled={isBooking || isPaymentProcessing}
                                className="py-5 rounded-xl items-center shadow-xl shadow-blue-900/30"
                                style={{ backgroundColor: navyColor, opacity: (isBooking || isPaymentProcessing) ? 0.7 : 1 }}
                            >
                                {isBooking || isPaymentProcessing ? (
                                    <ActivityIndicator size="small" color="white" />
                                ) : (
                                    <Text className="text-white font-black uppercase tracking-[2px] text-lg">Confirm & Place Booking</Text>
                                )}
                            </TouchableOpacity>
                        </View>
                    </View>

                    {/* Support Section */}
                    <View className="items-center mb-10">
                        <Text className="text-gray-400 font-bold text-[10px] uppercase tracking-widest mb-4">Need help with your booking?</Text>
                        <TouchableOpacity
                            onPress={() => router.push("/(drawer)/contact")}
                            className="flex-row items-center border border-gray-200 px-8 py-4 rounded-3xl bg-white"
                        >
                            <Ionicons name="chatbubble-ellipses-outline" size={20} color={navyColor} />
                            <Text className="ml-2 font-black text-xs uppercase tracking-widest" style={{ color: navyColor }}>Contact Support</Text>
                        </TouchableOpacity>
                    </View>

                </View>
            </ScrollView>

            {/* Modals */}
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
                                    setSelectedCheckIn(day.dateString);
                                    if (selectedCheckOut && day.dateString >= selectedCheckOut) {
                                        setSelectedCheckOut("");
                                    }
                                } else {
                                    if (selectedCheckIn && day.dateString <= selectedCheckIn) return;
                                    setSelectedCheckOut(day.dateString);
                                }
                            }}
                            minDate={selectingFor === 'checkOut' ? selectedCheckIn : new Date().toISOString().split('T')[0]}
                            markedDates={{
                                [selectingFor === 'checkIn' ? selectedCheckIn : selectedCheckOut]: {
                                    selected: true,
                                    selectedColor: redColor,
                                    selectedTextColor: 'white'
                                }
                            }}
                            theme={{
                                todayTextColor: redColor,
                                dayTextColor: navyColor,
                                monthTextColor: navyColor,
                                textDayFontWeight: '600',
                                textMonthFontWeight: '900',
                                textDayHeaderFontWeight: '700',
                            }}
                        />

                        <TouchableOpacity
                            onPress={() => setShowDatePicker(false)}
                            className="mt-8 py-5 rounded-2xl items-center"
                            style={{ backgroundColor: navyColor }}
                        >
                            <Text className="text-white font-black uppercase tracking-widest text-base">Apply Date</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </Modal>

            <Modal
                visible={selectionModal.visible}
                transparent={true}
                animationType="fade"
                onRequestClose={() => setSelectionModal({ ...selectionModal, visible: false })}
            >
                <View className="flex-1 bg-black/60 justify-center px-6">
                    <View className="bg-white rounded-[40px] overflow-hidden max-h-[70%] shadow-2xl">
                        <View className="p-6 border-b border-gray-100 flex-row justify-between items-center">
                            <Text className="text-xl font-black text-[#283862]" style={{ fontFamily: "Expressa-Serial" }}>{selectionModal.title}</Text>
                            <TouchableOpacity onPress={() => setSelectionModal({ ...selectionModal, visible: false })}>
                                <Ionicons name="close-circle" size={28} color="#cbd5e1" />
                            </TouchableOpacity>
                        </View>
                        <View className="px-6 py-4">
                            <View className="flex-row items-center bg-gray-50 rounded-2xl px-4 py-3 border border-gray-100">
                                <Ionicons name="search" size={20} color="#94a3b8" />
                                <TextInput
                                    className="flex-1 ml-3 text-gray-900 font-semibold"
                                    placeholder="Search..."
                                    value={searchQuery}
                                    onChangeText={setSearchQuery}
                                />
                            </View>
                        </View>
                        <ScrollView className="px-6 pb-6" showsVerticalScrollIndicator={false}>
                            {filteredData.length > 0 ? (
                                filteredData.map((item, index) => (
                                    <TouchableOpacity
                                        key={index}
                                        onPress={() => onSelectItem(item)}
                                        className="py-4 border-b border-gray-50 flex-row justify-between items-center"
                                    >
                                        <Text className="text-base text-gray-800 font-medium">{item}</Text>
                                        {(selectionModal.type === 'country' ? billingData.country : billingData.state) === item && (
                                            <Ionicons name="checkmark-circle" size={20} color={redColor} />
                                        )}
                                    </TouchableOpacity>
                                ))
                            ) : (
                                <View className="py-10 items-center">
                                    <Text className="text-gray-400 font-medium">No results found</Text>
                                </View>
                            )}
                        </ScrollView>
                    </View>
                </View>
            </Modal>

            {/* Custom Alert Modal for Premium UI */}
            <Modal
                transparent={true}
                visible={alertConfig.visible}
                animationType="fade"
                onRequestClose={closeAlert}
            >
                <View className="flex-1 bg-black/60 items-center justify-center px-6">
                    <View className="bg-white w-full rounded-[32px] p-8 shadow-2xl items-center">
                        <View className={`w-20 h-20 rounded-full items-center justify-center mb-6 ${alertConfig.type === 'success' ? 'bg-green-50' :
                            alertConfig.type === 'error' ? 'bg-red-50' : 'bg-blue-50'
                            }`}>
                            <Ionicons
                                name={
                                    alertConfig.type === 'success' ? 'checkmark-circle' :
                                        alertConfig.type === 'error' ? 'alert-circle' : 'help-circle'
                                }
                                size={48}
                                color={
                                    alertConfig.type === 'success' ? '#10B981' :
                                        alertConfig.type === 'error' ? '#EF4444' : navyColor
                                }
                            />
                        </View>

                        <Text className="text-2xl font-black text-[#283862] mb-2" style={{ fontFamily: "Expressa-Serial" }}>{alertConfig.title}</Text>
                        <Text className="text-gray-400 font-bold text-center mb-10 text-sm leading-5">
                            {alertConfig.message}
                        </Text>

                        {alertConfig.type === 'confirm' ? (
                            <View className="flex-row gap-4 w-full">
                                <TouchableOpacity
                                    onPress={closeAlert}
                                    className="flex-1 bg-gray-100 py-4 rounded-2xl items-center"
                                >
                                    <Text className="text-gray-500 font-black uppercase text-xs">
                                        {alertConfig.cancelText || 'Cancel'}
                                    </Text>
                                </TouchableOpacity>
                                <TouchableOpacity
                                    onPress={() => {
                                        closeAlert();
                                        alertConfig.onConfirm?.();
                                    }}
                                    className={`flex-1 py-4 rounded-2xl items-center shadow-lg ${alertConfig.title.toLowerCase().includes('delete') ? 'bg-[#EF4444] shadow-red-100' : 'bg-[#283862] shadow-blue-100'
                                        }`}
                                >
                                    <Text className="text-white font-black uppercase text-xs">
                                        {alertConfig.confirmText || 'Confirm'}
                                    </Text>
                                </TouchableOpacity>
                            </View>
                        ) : (
                            <TouchableOpacity
                                onPress={closeAlert}
                                className={`w-full py-4 rounded-2xl items-center shadow-lg ${alertConfig.type === 'success' ? 'bg-[#10B981] shadow-green-100' : 'bg-[#EF4444] shadow-red-100'
                                    }`}
                            >
                                <Text className="text-white font-black uppercase text-xs">OK</Text>
                            </TouchableOpacity>
                        )}
                    </View>
                </View>
            </Modal>
        </SafeAreaView>
    );
}

