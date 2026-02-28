import { useTheme } from "@/constants/ThemeContext";
import { authService } from "@/src/api/authService";
import { billingAddressService } from "@/src/api/billingAddressService";
import { bookingService } from "@/src/api/bookingService";
import { hotelLocationService } from "@/src/api/hotelLocationService";
import { membershipService } from "@/src/api/membershipService";
import { COUNTRIES } from "@/src/constants/Countries";
import { useCurrency } from "@/src/hooks/useCurrency";
import { usePayment } from "@/src/hooks/usePayment";
import { useAuthStore } from "@/src/store/useAuthStore";
import { getImageUrl } from "@/src/utils/imageHelper";
import { Ionicons } from "@expo/vector-icons";
import { DrawerActions } from "@react-navigation/native";
import * as ImagePicker from 'expo-image-picker';
import { LinearGradient } from 'expo-linear-gradient';
import { useNavigation, useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import {
    ActivityIndicator,
    Dimensions,
    Image,
    KeyboardAvoidingView,
    Linking,
    Modal,
    Platform,
    RefreshControl,
    ScrollView,
    Text,
    TextInput,
    TouchableOpacity,
    View
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";



const { width } = Dimensions.get('window');
const isMobile = width < 768;

type TabType = 'About' | 'Bookings' | 'Address';
const TABS: TabType[] = ['About', 'Bookings', 'Address'];

const countryCodeMap: Record<string, string> = {
    "India": "+91",
    "United States": "+1",
    "United Kingdom": "+44",
    "Australia": "+61",
    "Afghanistan": "+93",
    "Albania": "+355",
    "Canada": "+1"
};

export default function ProfileScreen() {
    const router = useRouter();
    const navigation = useNavigation();
    const { isDarkMode, toggleDarkMode, colors } = useTheme();
    const { user, logout, updateProfile } = useAuthStore();
    const { formatPrice } = useCurrency();
    const { processPayment, isProcessing: paymentProcessing } = usePayment();

    const [activeTab, setActiveTab] = useState<TabType>('About');
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);

    // API Data States
    const [membership, setMembership] = useState<any>(null);
    const [bookings, setBookings] = useState<any[]>([]);
    const [locations, setLocations] = useState<any[]>([]);
    const [billingRecord, setBillingRecord] = useState<any>(null);
    const [me, setMe] = useState<any>(null);

    // Form State
    const [isEditing, setIsEditing] = useState(false);
    const [formData, setFormData] = useState({
        name: user?.name || "",
        phone: user?.phone || "",
        address: user?.address || ""
    });

    const [files, setFiles] = useState<{ avatar?: any; cover?: any }>({});
    const [previews, setPreviews] = useState<{ avatar?: string; cover?: string }>({});

    // Bookings Filter
    const [bookingFilter, setBookingFilter] = useState('All');

    // Address Form State
    const [showAddressModal, setShowAddressModal] = useState(false);
    const [addressErrors, setAddressErrors] = useState<Record<string, string>>({});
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
    const [isEditingAddress, setIsEditingAddress] = useState(false);
    const [selectedAddressId, setSelectedAddressId] = useState<string | null>(null);
    const [addressFormData, setAddressFormData] = useState({
        fullName: user?.name || "",
        email: user?.email || "",
        phone: user?.phone || "",
        streetAddress: "",
        city: "",
        state: "",
        zipCode: "",
        country: "India",
        label: "Home",
        company: "",
        notes: ""
    });

    // Support Modal State
    const [showSupportModal, setShowSupportModal] = useState(false);
    const [selectedBookingForSupport, setSelectedBookingForSupport] = useState<any>(null);

    // Cancel Modal State
    const [showCancelModal, setShowCancelModal] = useState(false);
    const [bookingIdToCancel, setBookingIdToCancel] = useState<string | null>(null);
    const [cancelSuccess, setCancelSuccess] = useState(false);
    const [imageError, setImageError] = useState(false);

    // Custom Alert State
    const [alertConfig, setAlertConfig] = useState<{
        visible: boolean;
        type: 'success' | 'error' | 'confirm' | 'info';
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

    useEffect(() => {
        fetchAllData();
    }, []);

    const fetchAllData = async () => {
        try {
            setLoading(true);
            const [
                meData,
                membershipData,
                bookingsData,
                locationsData,
                billingData
            ] = await Promise.all([
                authService.getMe(),
                membershipService.getMyMembership(),
                bookingService.getMyBookings(),
                hotelLocationService.getActiveLocations(),
                (user?._id || (user as any)?.id) ? billingAddressService.getBillingAddressByCustomerId(user?._id || (user as any)?.id) : Promise.resolve(null)
            ]);

            setMe(meData?.status ? meData.data : meData);
            setMembership(membershipData?.status ? membershipData.data : membershipData);
            setBookings(bookingsData?.status ? bookingsData.data : (Array.isArray(bookingsData) ? bookingsData : []));
            setLocations(locationsData?.status ? locationsData.data : locationsData);
            const record = (billingData as any)?.status ? (billingData as any).data : billingData;
            setBillingRecord(Array.isArray(record) ? record[0] : record);

            if (meData?.status && meData.data) {
                setFormData({
                    name: meData.data.name || user?.name || "",
                    phone: meData.data.phone || user?.phone || "",
                    address: meData.data.address || user?.address || ""
                });
            }

        } catch (error) {
            console.error("Error fetching profile data:", error);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    const fetchAddress = async () => {
        const userId = user?._id || (user as any)?.id;
        if (!userId) return;
        try {
            const billingData = await billingAddressService.getBillingAddressByCustomerId(userId);
            const record = (billingData as any)?.status ? (billingData as any).data : billingData;
            setBillingRecord(Array.isArray(record) ? record[0] : record);
        } catch (error) {
            console.error("Error fetching address:", error);
        }
    };

    const handleAddAddress = () => {
        setIsEditingAddress(false);
        setSelectedAddressId(null);
        setAddressFormData({
            fullName: user?.name || "",
            email: user?.email || "",
            phone: user?.phone || "",
            streetAddress: "",
            city: "",
            state: "",
            zipCode: "",
            country: "India",
            label: "Home",
            company: "",
            notes: ""
        });
        setAddressErrors({});
        setShowAddressModal(true);
    };

    const handleEditAddress = (addr: any) => {
        setIsEditingAddress(true);
        setSelectedAddressId(addr._id);
        setAddressFormData({
            fullName: addr.fullName,
            email: addr.email,
            phone: addr.phone,
            streetAddress: Array.isArray(addr.streetAddress) ? addr.streetAddress.join(', ') : addr.streetAddress,
            city: addr.city,
            state: addr.state,
            zipCode: addr.zipCode,
            country: addr.country || "India",
            label: addr.label || "Home",
            company: addr.company || "",
            notes: addr.notes || ""
        });
        setAddressErrors({});
        setShowAddressModal(true);
    };

    const handleSaveAddress = async () => {
        const userId = user?._id || (user as any)?.id;
        if (!userId) return;

        if (!validateAddressForm()) {
            triggerAlert({ type: 'error', title: 'Validation Error', message: 'Please fill in all required fields correctly.' });
            return;
        }

        try {
            setLoading(true);
            const payload = {
                ...addressFormData,
                streetAddress: [addressFormData.streetAddress]
            };

            if (isEditingAddress && billingRecord?._id && selectedAddressId) {
                // UPDATE existing address in existing record
                const { email, ...updateData } = payload;
                await billingAddressService.updateBillingAddress(billingRecord._id, selectedAddressId, updateData);
                triggerAlert({ type: 'success', title: 'Success', message: 'Address updated successfully!' });
            } else if (billingRecord?._id) {
                // ADD NEW address to existing record
                await billingAddressService.updateBillingAddress(billingRecord._id, undefined, payload);
                triggerAlert({ type: 'success', title: 'Success', message: 'Address added successfully!' });
            } else {
                // CREATE first record
                await billingAddressService.createBillingAddress({
                    customerId: userId,
                    addresses: [{ ...payload, isDefault: true }]
                });
                triggerAlert({ type: 'success', title: 'Success', message: 'Address added successfully!' });
            }
            setShowAddressModal(false);
            fetchAddress();
        } catch (error) {
            console.error(error);
            triggerAlert({ type: 'error', title: 'Error', message: 'Failed to save address.' });
        } finally {
            setLoading(false);
        }
    };

    const handleDeleteAddress = async (addrId: string) => {
        if (!billingRecord?._id) return;

        triggerAlert({
            type: 'confirm',
            title: 'Delete Address',
            message: 'Are you sure you want to delete this address?',
            confirmText: 'Delete',
            cancelText: 'Cancel',
            onConfirm: async () => {
                try {
                    setLoading(true);
                    await billingAddressService.deleteBillingAddressPermanently(billingRecord._id, addrId);
                    triggerAlert({ type: 'success', title: 'Success', message: 'Address deleted permanently!' });
                    fetchAddress();
                } catch (error) {
                    triggerAlert({ type: 'error', title: 'Error', message: 'Failed to delete address.' });
                } finally {
                    setLoading(false);
                }
            }
        });
    };
    const handleSetDefaultAddress = async (addrId: string) => {
        const userId = user?._id || (user as any)?.id;
        if (!userId) return;

        try {
            setLoading(true);
            await billingAddressService.setDefaultBillingAddress(userId, addrId);
            triggerAlert({ type: 'success', title: 'Success', message: 'Default address updated!' });
            fetchAddress();
        } catch (error) {
            triggerAlert({ type: 'error', title: 'Error', message: 'Failed to update default address.' });
        } finally {
            setLoading(false);
        }
    };

    function validateField(name: string, value: string) {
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
            case "streetAddress":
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
    }

    function validateAddressForm(): boolean {
        const newErrors: Record<string, string> = {};
        const fieldsToValidate = ['fullName', 'phone', 'streetAddress', 'city', 'country', 'zipCode'];

        fieldsToValidate.forEach(field => {
            const error = validateField(field, (addressFormData as any)[field]);
            if (error) newErrors[field] = error;
        });

        setAddressErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    }

    function handleSelectCountry() {
        setSelectionModal({
            visible: true,
            type: 'country',
            data: COUNTRIES.map((c: any) => c.name),
            title: "Select Country"
        });
        setSearchQuery("");
    }

    function handleSelectState() {
        if (!addressFormData.country) {
            triggerAlert({ type: 'info', title: 'Note', message: 'Please select a country first' });
            return;
        }
        const countryData = COUNTRIES.find((c: any) => c.name === addressFormData.country);
        if (countryData) {
            setSelectionModal({
                visible: true,
                type: 'state',
                data: countryData.states,
                title: "Select State"
            });
            setSearchQuery("");
        }
    }

    function onSelectItem(item: string) {
        if (selectionModal.type === 'country') {
            setAddressFormData(prev => {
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
            if (addressErrors.country) setAddressErrors(prev => ({ ...prev, country: "" }));
        } else {
            setAddressFormData({ ...addressFormData, state: item });
        }
        setSelectionModal({ ...selectionModal, visible: false });
    }

    const handleRefresh = () => {
        setRefreshing(true);
        fetchAllData();
    };

    const handleLogout = () => {
        triggerAlert({
            type: 'confirm',
            title: 'Logout',
            message: 'Are you sure you want to logout?',
            confirmText: 'Yes, Logout',
            cancelText: 'Cancel',
            onConfirm: async () => {
                await logout();
                router.replace('/auth/sign-in');
            }
        });
    };

    const pickImage = async (type: 'avatar' | 'cover') => {
        const result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ['images'],
            allowsEditing: true,
            aspect: type === 'avatar' ? [1, 1] : [16, 9],
            quality: 0.7,
        });

        if (!result.canceled) {
            const asset = result.assets[0];
            setFiles(prev => ({
                ...prev, [type]: {
                    uri: asset.uri,
                    name: asset.fileName || `${type}.jpg`,
                    type: asset.mimeType || 'image/jpeg'
                }
            }));
            setPreviews(prev => ({ ...prev, [type]: asset.uri }));
            if (!isEditing) setIsEditing(true);
        }
    };

    const handleSaveChanges = async () => {
        // Validation
        if (!formData.name.trim()) {
            triggerAlert({ type: 'error', title: 'Validation Error', message: 'Full Name is required.' });
            return;
        }
        if (!formData.phone.trim() || formData.phone.length < 10) {
            triggerAlert({ type: 'error', title: 'Validation Error', message: 'Please enter a valid 10-digit phone number.' });
            return;
        }

        try {
            setLoading(true);

            // Prepare payload
            const dataToUpdate = {
                ...formData,
                ...files
            };

            await updateProfile(dataToUpdate);
            setIsEditing(false);
            setFiles({});
            setPreviews({});

            // Re-fetch 'me' data to sync all fields from DB
            const meData = await authService.getMe();
            const updatedMe = meData?.status ? meData.data : meData;
            setMe(updatedMe);

            // Force update local form state with fresh DB data
            if (updatedMe) {
                setFormData({
                    name: updatedMe.name || formData.name,
                    phone: updatedMe.phone || formData.phone,
                    address: updatedMe.address || formData.address
                });
            }

            triggerAlert({ type: 'success', title: 'Success', message: 'Profile updated successfully!' });
        } catch (error) {
            triggerAlert({ type: 'error', title: 'Error', message: 'Update failed. Please try again.' });
        } finally {
            setLoading(false);
        }
    };

    const handleCancelBooking = async () => {
        if (!bookingIdToCancel) return;
        try {
            setLoading(true);
            await bookingService.cancelBooking(bookingIdToCancel);
            setCancelSuccess(true);
            setTimeout(() => {
                setShowCancelModal(false);
                setCancelSuccess(false);
                setBookingIdToCancel(null);
                fetchAllData();
            }, 2000);
        } catch (error) {
            triggerAlert({ type: 'error', title: 'Error', message: 'Failed to cancel booking.' });
        } finally {
            setLoading(false);
        }
    };

    const handleCancelEdit = () => {
        setIsEditing(false);
        setFiles({});
        setPreviews({});
        if (user) {
            setFormData({
                name: user.name || "",
                phone: user.phone || "",
                address: user.address || ""
            });
        }
    };

    const toggleTab = (tab: TabType) => {
        setActiveTab(tab);
        handleCancelEdit();
        if (tab === 'Address') {
            fetchAddress();
        }
    };

    const getInitials = (name: string) => {
        if (!name || name === "User" || name === "Guest" || name === "Premium Member") return "";
        return name.trim().charAt(0).toUpperCase();
    };

    const avatarSource = previews.avatar || ((me?.avatar || user?.avatar) ? getImageUrl(me?.avatar || user?.avatar) : null);
    const userName = me?.name || user?.name || "User";

    const renderPlaceholder = () => {
        const initials = getInitials(userName);
        return (
            <View
                className="w-24 h-24 rounded-full border-2 items-center justify-center"
                style={{
                    backgroundColor: colors.card,
                    borderColor: colors.primary,
                    shadowColor: '#000',
                    shadowOffset: { width: 0, height: 2 },
                    shadowOpacity: 0.2,
                    shadowRadius: 3
                }}
            >
                {initials ? (
                    <Text
                        className="text-4xl font-black"
                        style={{ color: colors.primary }}
                    >{initials}</Text>
                ) : (
                    <Ionicons name="person" size={40} color={colors.primary} />
                )}
            </View>
        );
    };

    const renderAvatar = () => {
        if (avatarSource && !imageError) {
            return (
                <View className="relative">
                    <View className="absolute inset-0 rounded-full bg-gray-200 border-2 border-white/50" />
                    <Image
                        source={{ uri: avatarSource }}
                        className="w-24 h-24 rounded-full border-4 border-white"
                        onError={() => setImageError(true)}
                    />
                </View>
            );
        }
        return renderPlaceholder();
    };

    if (loading && !refreshing) {
        return (
            <View className="flex-1 items-center justify-center" style={{ backgroundColor: colors.bg }}>
                <ActivityIndicator size="large" color={colors.secondary || "#F1510C"} />
            </View>
        );
    }

    const bookingCounts = {
        All: bookings.length,
        Upcoming: bookings.filter(b => ['Upcoming', 'Confirmed', 'Pending'].includes(b.bookingStatus || 'Upcoming')).length,
        Completed: bookings.filter(b => b.bookingStatus === 'Completed').length,
        Cancelled: bookings.filter(b => b.bookingStatus === 'Cancelled').length,
    };

    const filteredBookings = bookings.filter(b => {
        const status = b.bookingStatus || 'Upcoming';
        if (bookingFilter === 'All') return true;
        if (bookingFilter === 'Upcoming') return ['Upcoming', 'Confirmed', 'Pending'].includes(status);
        if (bookingFilter === 'Completed') return status === 'Completed';
        if (bookingFilter === 'Cancelled') return status === 'Cancelled';
        return true;
    });
    return (
        <SafeAreaView className="flex-1" style={{ backgroundColor: colors.bg }} edges={['top']}>
            <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                style={{ flex: 1 }}
            >
                <ScrollView
                    showsVerticalScrollIndicator={false}
                    refreshControl={<RefreshControl refreshing={refreshing} onRefresh={handleRefresh} tintColor={colors.secondary || "#F1510C"} />}
                >
                    {/* Header Section */}
                    <View className="relative h-[320px]">
                        <Image
                            source={{ uri: previews.cover || getImageUrl(me?.cover || user?.cover) || "https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?w=800" }}
                            className="absolute inset-0 w-full h-full"
                        />
                        <LinearGradient
                            colors={['#1E293B', '#334155', 'transparent']}
                            className="absolute inset-0"
                        />

                        <View className="relative z-10 pt-6 px-6">
                            <View className="flex-row items-center justify-between mb-8">
                                <TouchableOpacity onPress={() => navigation.dispatch(DrawerActions.openDrawer())} className="w-10 h-10 items-center justify-center rounded-full bg-white/10">
                                    <Ionicons name="menu" size={24} color="white" />
                                </TouchableOpacity>
                                <Text className="text-white text-xl font-black italic">ROOMINTEL</Text>
                                <TouchableOpacity onPress={handleLogout} className="w-10 h-10 items-center justify-center rounded-full bg-white/10">
                                    <Ionicons name="log-out-outline" size={22} color="#EF4444" />
                                </TouchableOpacity>
                            </View>

                            <Text className="text-white text-3xl font-black tracking-tight">Welcome Back,</Text>
                            <Text className="text-[#F1510C] text-4xl font-black tracking-tighter mt-1">{me?.name?.split(' ')[0] || user?.name?.split(' ')[0] || "Guest"}</Text>
                            <Text className="text-gray-300 mt-3 text-sm italic font-medium leading-5">Manage your account, bookings and more.</Text>
                        </View>

                        <TouchableOpacity
                            onPress={() => pickImage('cover')}
                            className="absolute bottom-12 right-6 bg-white/20 backdrop-blur-md p-3 rounded-xl border border-white/30"
                        >
                            <Ionicons name="camera-outline" size={20} color="white" />
                        </TouchableOpacity>
                    </View>

                    <View className="px-5 -mt-12">
                        {/* Membership Card */}
                        <View className="bg-white rounded-[40px] p-7 shadow-2xl mb-6 shadow-gray-200 border border-gray-50">
                            <View className="flex-row items-center gap-5">
                                <View className="relative">
                                    {renderAvatar()}
                                    <TouchableOpacity
                                        onPress={() => pickImage('avatar')}
                                        className="absolute bottom-0 right-0 bg-[#F1510C] p-2 rounded-full border-2 border-white shadow-lg"
                                    >
                                        <Ionicons name="camera" size={14} color="white" />
                                    </TouchableOpacity>
                                </View>
                                <View className="flex-1">
                                    <Text className="text-xl font-black text-[#1E293B]">{me?.name || user?.name || "Premium Member"}</Text>
                                    <View className="flex-row items-center mt-1">
                                        <View className="bg-blue-50 px-3 py-1 rounded-full border border-blue-100">
                                            <Text className="text-[10px] font-black text-blue-600 uppercase tracking-widest">
                                                {membership?.membershipType?.name || "Standard Member"}
                                            </Text>
                                        </View>
                                    </View>
                                </View>
                            </View>

                            <View className="flex-row mt-6 pt-6 border-t border-gray-50">
                                <View className="flex-1">
                                    <View className="flex-row justify-between items-center mb-2">
                                        <Text className="text-gray-400 text-[10px] font-black uppercase tracking-tighter">Loyalty Points</Text>
                                        <Text className="text-xs font-black text-[#F1510C]">{membership?.points || 0}</Text>
                                    </View>
                                    <View className="w-full h-2 bg-gray-100 rounded-full overflow-hidden">
                                        <View
                                            className="h-full bg-[#F1510C]"
                                            style={{ width: `${Math.min(((membership?.points || 0) / (membership?.nextTier?.maxPoints || 5000)) * 100, 100)}%` }}
                                        />
                                    </View>
                                    {membership?.nextTier && (
                                        <Text className="text-[8px] text-gray-400 mt-2 font-bold italic">
                                            Earn {(membership.nextTier.maxPoints - (membership.points || 0))} more for {membership.nextTier.name} status
                                        </Text>
                                    )}
                                </View>
                                <View className="w-10" />
                                <View className="items-center justify-center">
                                    <Text className="text-gray-400 text-[10px] font-black uppercase tracking-tighter mb-1">Bookings</Text>
                                    <Text className="text-2xl font-black text-[#1E293B]">{bookings.length}</Text>
                                </View>
                            </View>
                        </View>

                        {/* Horizontal Tabs */}
                        <View className="mb-6">
                            <ScrollView
                                horizontal
                                showsHorizontalScrollIndicator={false}
                                className="bg-white rounded-3xl p-2 shadow-xl shadow-gray-200"
                            >
                                {TABS.map((tab) => (
                                    <TouchableOpacity
                                        key={tab}
                                        onPress={() => toggleTab(tab)}
                                        className={`px-6 py-3 rounded-2xl mr-2 flex-row items-center ${activeTab === tab ? 'bg-[#2E3F66]' : 'bg-transparent'}`}
                                    >
                                        <Ionicons
                                            name={getTabIcon(tab)}
                                            size={18}
                                            color={activeTab === tab ? 'white' : '#64748B'}
                                        />
                                        <Text className={`ml-2 font-black text-xs ${activeTab === tab ? 'text-white' : 'text-gray-500'}`}>
                                            {tab}
                                        </Text>
                                    </TouchableOpacity>
                                ))}
                            </ScrollView>
                        </View>

                        {/* Tab Content */}
                        <View className="mb-10">
                            {activeTab === 'About' && renderAbout()}
                            {activeTab === 'Bookings' && renderBookings()}
                            {activeTab === 'Address' && renderAddress()}

                            {/* Global Action: Logout */}
                            <TouchableOpacity
                                onPress={handleLogout}
                                className="mt-8 mb-20 bg-red-50 py-5 rounded-2xl flex-row items-center justify-center border border-red-100 shadow-sm"
                            >
                                <Ionicons name="log-out" size={20} color="#EF4444" />
                                <Text className="ml-3 text-[#EF4444] font-black uppercase text-xs tracking-[2px]">Logout Account</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </ScrollView>
            </KeyboardAvoidingView>

            {/* Address Modal */}
            <Modal
                visible={showAddressModal}
                animationType="slide"
                transparent={true}
                onRequestClose={() => setShowAddressModal(false)}
            >
                <View className="flex-1 bg-black/50 justify-end">
                    <KeyboardAvoidingView
                        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                        className="bg-white rounded-t-[40px]"
                        style={{ height: '90%' }}
                    >
                        <View className="p-8 pb-4 flex-row justify-between items-center border-b border-gray-100">
                            <Text className="text-2xl font-black text-[#1E293B] shadow-sm">
                                {isEditingAddress ? 'Edit Address' : 'Add New Address'}
                            </Text>
                            <TouchableOpacity onPress={() => setShowAddressModal(false)}>
                                <Ionicons name="close-circle" size={32} color="#CBD5E1" />
                            </TouchableOpacity>
                        </View>

                        <ScrollView showsVerticalScrollIndicator={false} className="px-8 pt-6">
                            <View className="mb-6">
                                <Text className="text-[10px] font-black text-[#64748B] mb-2 uppercase tracking-widest">Address Label *</Text>
                                <View className="flex-row gap-3">
                                    {['Home', 'Office', 'Other'].map((l) => (
                                        <TouchableOpacity
                                            key={l}
                                            onPress={() => setAddressFormData({ ...addressFormData, label: l })}
                                            className={`px-6 py-3 rounded-2xl border ${addressFormData.label === l ? 'bg-[#1E293B] border-[#1E293B]' : 'bg-gray-50 border-gray-200'}`}
                                        >
                                            <Text className={`text-[10px] font-black uppercase ${addressFormData.label === l ? 'text-white' : 'text-gray-400'}`}>{l}</Text>
                                        </TouchableOpacity>
                                    ))}
                                </View>
                            </View>

                            <InputField
                                label="YOUR NAME *"
                                value={addressFormData.fullName}
                                onChangeText={(t: string) => {
                                    setAddressFormData({ ...addressFormData, fullName: t });
                                    if (addressErrors.fullName) setAddressErrors({ ...addressErrors, fullName: "" });
                                }}
                                error={addressErrors.fullName}
                            />

                            <View className="mb-6">
                                <Text className="text-[10px] font-black text-[#64748B] mb-2 uppercase tracking-widest">EMAIL ADDRESS</Text>
                                <View className="bg-gray-50 p-4 rounded-2xl border border-gray-200">
                                    <Text className="text-gray-400 font-bold">{addressFormData.email}</Text>
                                </View>
                                <Text className="text-[8px] text-gray-400 mt-1 italic">Email is fixed to your account</Text>
                            </View>

                            <InputField
                                label="PHONE *"
                                value={addressFormData.phone}
                                onChangeText={(t: string) => {
                                    setAddressFormData({ ...addressFormData, phone: t });
                                    if (addressErrors.phone) setAddressErrors({ ...addressErrors, phone: "" });
                                }}
                                keyboardType="phone-pad"
                                error={addressErrors.phone}
                            />

                            <InputField
                                label="COMPANY NAME"
                                value={addressFormData.company}
                                onChangeText={(t: string) => setAddressFormData({ ...addressFormData, company: t })}
                                placeholder="Optional"
                            />

                            <InputField
                                label="STREET ADDRESS *"
                                value={addressFormData.streetAddress}
                                onChangeText={(t: string) => {
                                    setAddressFormData({ ...addressFormData, streetAddress: t });
                                    if (addressErrors.streetAddress) setAddressErrors({ ...addressErrors, streetAddress: "" });
                                }}
                                error={addressErrors.streetAddress}
                            />

                            <TouchableOpacity onPress={handleSelectCountry} className="mb-6">
                                <Text className="text-[10px] font-black text-[#64748B] mb-2 uppercase tracking-widest">Country *</Text>
                                <View className={`flex-row items-center border rounded-2xl p-4 bg-gray-50 ${addressErrors.country ? 'border-red-500' : 'border-gray-200'}`}>
                                    <Text className={`flex-1 font-bold ${addressFormData.country ? 'text-[#1E293B]' : 'text-gray-400'}`}>
                                        {addressFormData.country || "Select Country"}
                                    </Text>
                                    <Ionicons name="chevron-down" size={20} color="#94a3b8" />
                                </View>
                                {addressErrors.country && <Text className="text-red-500 text-[10px] mt-1 font-bold">{addressErrors.country}</Text>}
                            </TouchableOpacity>

                            <TouchableOpacity onPress={handleSelectState} className="mb-6">
                                <Text className="text-[10px] font-black text-[#64748B] mb-2 uppercase tracking-widest">State</Text>
                                <View className="flex-row items-center border border-gray-200 rounded-2xl p-4 bg-gray-50">
                                    <Text className={`flex-1 font-bold ${addressFormData.state ? 'text-[#1E293B]' : 'text-gray-400'}`}>
                                        {addressFormData.state || "Select State"}
                                    </Text>
                                    <Ionicons name="chevron-down" size={20} color="#94a3b8" />
                                </View>
                            </TouchableOpacity>

                            <View className="flex-row gap-4">
                                <View className="flex-1">
                                    <InputField
                                        label="TOWN / CITY *"
                                        value={addressFormData.city}
                                        onChangeText={(t: string) => {
                                            setAddressFormData({ ...addressFormData, city: t });
                                            if (addressErrors.city) setAddressErrors({ ...addressErrors, city: "" });
                                        }}
                                        error={addressErrors.city}
                                    />
                                </View>
                                <View className="flex-1">
                                    <InputField
                                        label="POSTCODE *"
                                        value={addressFormData.zipCode}
                                        onChangeText={(t: string) => {
                                            setAddressFormData({ ...addressFormData, zipCode: t });
                                            if (addressErrors.zipCode) setAddressErrors({ ...addressErrors, zipCode: "" });
                                        }}
                                        keyboardType="number-pad"
                                        error={addressErrors.zipCode}
                                    />
                                </View>
                            </View>

                            <View className="mb-8">
                                <Text className="text-[10px] font-black text-[#64748B] mb-2 uppercase tracking-widest">Special Requests (Notes)</Text>
                                <TextInput
                                    className="border border-gray-200 rounded-2xl p-4 bg-gray-50 text-[#1E293B] font-bold text-sm h-24"
                                    multiline
                                    textAlignVertical="top"
                                    value={addressFormData.notes}
                                    onChangeText={(text) => setAddressFormData({ ...addressFormData, notes: text })}
                                    placeholder="Any special requests?"
                                    placeholderTextColor="#94a3b8"
                                />
                            </View>

                            <TouchableOpacity
                                onPress={handleSaveAddress}
                                className="bg-[#1E293B] py-5 rounded-[24px] items-center mb-10 shadow-lg shadow-blue-900/20"
                            >
                                <Text className="text-white font-black uppercase tracking-widest text-xs">
                                    {isEditingAddress ? 'Update Saved Address' : 'Save New Address'}
                                </Text>
                            </TouchableOpacity>
                        </ScrollView>
                    </KeyboardAvoidingView>
                </View>
            </Modal>

            {/* Selection Modal (Country/State) */}
            <Modal
                visible={selectionModal.visible}
                animationType="fade"
                transparent={true}
                onRequestClose={() => setSelectionModal({ ...selectionModal, visible: false })}
            >
                <View className="flex-1 bg-black/50 justify-center items-center px-6">
                    <View className="bg-white w-full max-h-[70%] rounded-[40px] overflow-hidden shadow-2xl">
                        <View className="p-8 pb-4 border-b border-gray-100 flex-row justify-between items-center bg-gray-50/50">
                            <Text className="text-xl font-black text-[#1E293B]" style={{ fontFamily: "Expressa-Serial" }}>{selectionModal.title}</Text>
                            <TouchableOpacity onPress={() => setSelectionModal({ ...selectionModal, visible: false })}>
                                <Ionicons name="close" size={28} color="#1E293B" />
                            </TouchableOpacity>
                        </View>

                        <View className="p-6">
                            <View className="bg-gray-100 flex-row items-center px-4 py-3 rounded-2xl mb-6 border border-gray-200">
                                <Ionicons name="search" size={20} color="#94a3b8" />
                                <TextInput
                                    placeholder="Search..."
                                    className="flex-1 ml-3 font-bold text-sm"
                                    value={searchQuery}
                                    onChangeText={setSearchQuery}
                                    placeholderTextColor="#94a3b8"
                                />
                            </View>

                            <ScrollView showsVerticalScrollIndicator={false}>
                                {(selectionModal.data.filter(item =>
                                    item.toLowerCase().includes(searchQuery.toLowerCase())
                                )).map((item, index) => (
                                    <TouchableOpacity
                                        key={index}
                                        onPress={() => onSelectItem(item)}
                                        className={`py-4 px-6 rounded-2xl mb-2 ${addressFormData.country === item || addressFormData.state === item ? 'bg-blue-50 border border-blue-100' : 'bg-gray-50'}`}
                                    >
                                        <Text className={`font-black text-sm ${(addressFormData.country === item || addressFormData.state === item) ? 'text-blue-600' : 'text-[#283862]'}`}>
                                            {item}
                                        </Text>
                                    </TouchableOpacity>
                                ))}
                            </ScrollView>
                        </View>
                    </View>
                </View>
            </Modal>

            {/* Support Modal */}
            <Modal
                visible={showSupportModal}
                animationType="fade"
                transparent={true}
                onRequestClose={() => setShowSupportModal(false)}
            >
                <View className="flex-1 bg-black/60 justify-center items-center px-6">
                    <View className="bg-white rounded-[32px] w-full p-6 shadow-xl">
                        <View className="flex-row justify-between items-center mb-6">
                            <View className="flex-row items-center">
                                <View className="w-10 h-10 bg-blue-50 rounded-xl items-center justify-center mr-3">
                                    <Ionicons name="headset" size={20} color="#2E3F66" />
                                </View>
                                <Text className="text-xl font-black text-[#1E293B]">Support</Text>
                            </View>
                            <TouchableOpacity
                                onPress={() => setShowSupportModal(false)}
                                className="w-10 h-10 bg-gray-50 rounded-full items-center justify-center"
                            >
                                <Ionicons name="close" size={20} color="#64748B" />
                            </TouchableOpacity>
                        </View>

                        <View className="bg-gray-50/50 p-4 rounded-2xl mb-6 border border-gray-100">
                            <View className="flex-row justify-between mb-2">
                                <Text className="text-[10px] font-black text-gray-400 uppercase">Booking Ref</Text>
                                <Text className="text-[10px] font-black text-[#1E293B]">{selectedBookingForSupport?.bookingId || selectedBookingForSupport?._id}</Text>
                            </View>
                            <View className="flex-row justify-between">
                                <Text className="text-[10px] font-black text-gray-400 uppercase">Villa / Room</Text>
                                <Text className="text-[10px] font-black text-[#1E293B]" numberOfLines={1}>{selectedBookingForSupport?.room?.name || "Spacious Family Villa"}</Text>
                            </View>
                        </View>

                        <View className="gap-3">
                            <TouchableOpacity
                                onPress={() => Linking.openURL('tel:+918618124072')}
                                className="flex-row items-center bg-[#2E3F66] p-5 rounded-2xl"
                            >
                                <View className="w-10 h-10 bg-white/10 rounded-xl items-center justify-center">
                                    <Ionicons name="call" size={18} color="white" />
                                </View>
                                <View className="ml-4">
                                    <Text className="text-white font-black text-sm">Call Us</Text>
                                    <Text className="text-white/60 text-xs font-bold">+91 8618124072</Text>
                                </View>
                                <Ionicons name="chevron-forward" size={18} color="white" className="ml-auto" />
                            </TouchableOpacity>

                            <TouchableOpacity
                                onPress={() => Linking.openURL('mailto:support@avensstay.com')}
                                className="flex-row items-center border border-gray-100 p-5 rounded-2xl"
                            >
                                <View className="w-10 h-10 bg-gray-50 rounded-xl items-center justify-center">
                                    <Ionicons name="mail" size={18} color="#1E293B" />
                                </View>
                                <View className="ml-4">
                                    <Text className="text-[#1E293B] font-black text-sm">Email Us</Text>
                                    <Text className="text-gray-400 text-xs font-bold">support@avensstay.com</Text>
                                </View>
                                <Ionicons name="chevron-forward" size={18} color="#CBD5E1" className="ml-auto" />
                            </TouchableOpacity>
                        </View>

                        <TouchableOpacity
                            onPress={() => setShowSupportModal(false)}
                            className="mt-6 bg-[#EF4444]/10 py-4 rounded-xl items-center"
                        >
                            <Text className="text-[#EF4444] font-black text-xs uppercase tracking-widest">Dismiss</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </Modal >

            {/* Cancel Booking Modal */}
            <Modal
                visible={showCancelModal}
                animationType="fade"
                transparent={true}
                onRequestClose={() => setShowCancelModal(false)}
            >
                <View className="flex-1 bg-black/60 justify-center items-center px-6">
                    <View className="bg-white rounded-[32px] w-full p-8 shadow-2xl">
                        {!cancelSuccess ? (
                            <>
                                <View className="items-center mb-6">
                                    <View className="w-16 h-16 bg-red-50 rounded-full items-center justify-center mb-4">
                                        <Ionicons name="trash" size={32} color="#EF4444" />
                                    </View>
                                    <Text className="text-2xl font-black text-[#1E293B]">Cancel Booking?</Text>
                                </View>

                                <View className="bg-gray-50/50 p-6 rounded-2xl mb-8 border border-gray-100 items-center">
                                    <Text className="text-gray-500 font-bold text-center text-sm leading-5">
                                        Are you sure you want to cancel this booking? This action cannot be undone.
                                    </Text>
                                </View>

                                <View className="gap-4">
                                    <TouchableOpacity
                                        onPress={() => setShowCancelModal(false)}
                                        className="bg-gray-100 py-4 rounded-2xl items-center"
                                    >
                                        <Text className="text-[#1E293B] font-black uppercase text-xs">No, keep booking</Text>
                                    </TouchableOpacity>

                                    <TouchableOpacity
                                        onPress={handleCancelBooking}
                                        className="bg-[#EF4444] py-4 rounded-2xl items-center shadow-lg shadow-red-200"
                                    >
                                        <Text className="text-white font-black uppercase text-xs">Yes, cancel booking</Text>
                                    </TouchableOpacity>
                                </View>
                            </>
                        ) : (
                            <View className="items-center py-10">
                                <View className="w-20 h-20 bg-green-50 rounded-full items-center justify-center mb-6">
                                    <Ionicons name="checkmark-circle" size={48} color="#10B981" />
                                </View>
                                <Text className="text-2xl font-black text-[#1E293B] mb-2">Done!</Text>
                                <Text className="text-gray-400 font-bold text-center">Booking has been cancelled.</Text>

                                <TouchableOpacity
                                    onPress={() => setShowCancelModal(false)}
                                    className="mt-8 bg-gray-50 px-8 py-3 rounded-xl"
                                >
                                    <Text className="text-gray-400 font-black text-xs uppercase">Close</Text>
                                </TouchableOpacity>
                            </View>
                        )}
                    </View>
                </View>
            </Modal >

            {/* Premium Notification Modal */}
            <Modal
                transparent={true}
                visible={alertConfig.visible}
                animationType="fade"
                onRequestClose={closeAlert}
            >
                <View className="flex-1 bg-black/60 items-center justify-center px-6">
                    <View className="bg-white w-full rounded-[32px] p-8 shadow-2xl items-center">
                        <View className={`w-20 h-20 rounded-full items-center justify-center mb-6 ${alertConfig.type === 'success' ? 'bg-green-50' :
                            alertConfig.type === 'error' ? 'bg-red-50' :
                                alertConfig.type === 'info' ? 'bg-blue-50' : 'bg-gray-50'
                            }`}>
                            <Ionicons
                                name={
                                    alertConfig.type === 'success' ? 'checkmark-circle' :
                                        alertConfig.type === 'error' ? 'alert-circle' :
                                            alertConfig.type === 'info' ? 'information-circle' : 'help-circle'
                                }
                                size={48}
                                color={
                                    alertConfig.type === 'success' ? '#10B981' :
                                        alertConfig.type === 'error' ? '#EF4444' :
                                            alertConfig.type === 'info' ? '#3B82F6' : '#64748B'
                                }
                            />
                        </View>

                        <Text className="text-2xl font-black text-[#1E293B] mb-2">{alertConfig.title}</Text>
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
                                    className={`flex-1 py-4 rounded-2xl items-center shadow-lg ${alertConfig.title.toLowerCase().includes('delete') ? 'bg-[#EF4444] shadow-red-100' : 'bg-[#2E3F66] shadow-blue-100'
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
                                className={`w-full py-4 rounded-2xl items-center shadow-lg ${alertConfig.type === 'success' ? 'bg-[#10B981] shadow-green-100' :
                                    alertConfig.type === 'info' ? 'bg-[#3B82F6] shadow-blue-100' :
                                        'bg-[#EF4444] shadow-red-100'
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

    function getTabIcon(tab: TabType) {
        switch (tab) {
            case 'About': return 'person-outline';
            case 'Bookings': return 'calendar-outline';
            case 'Address': return 'location-outline';
            default: return 'help-outline';
        }
    }

    function renderAbout() {
        return (
            <View className="bg-white rounded-[32px] p-8 shadow-xl shadow-gray-200">
                <View className="mb-10">
                    <Text className="text-2xl font-black text-[#1E293B]">Personal Details</Text>
                    <Text className="text-gray-400 text-[10px] font-bold mt-1 uppercase tracking-widest italic">Maintain your profile information</Text>
                </View>

                <View className="gap-2">
                    <InputField label="FULL NAME" value={formData.name} icon="person" editable={isEditing} onChangeText={(t: string) => setFormData({ ...formData, name: t })} />
                    <InputField label="EMAIL ADDRESS" value={me?.email || user?.email || ""} icon="mail" editable={false} />
                    <InputField label="PHONE NUMBER" value={formData.phone} icon="call" editable={isEditing} keyboardType="phone-pad" onChangeText={(t: string) => setFormData({ ...formData, phone: t })} />
                    <InputField label="FULL ADDRESS" value={formData.address} icon="location" editable={isEditing} multiline onChangeText={(t: string) => setFormData({ ...formData, address: t })} />
                </View>

                <View className="mt-10 pt-8 border-t border-gray-50">
                    {!isEditing ? (
                        <TouchableOpacity
                            onPress={() => setIsEditing(true)}
                            className="bg-[#2E3F66] w-full py-4 rounded-2xl flex-row items-center justify-center border border-[#2E3F66] shadow-lg shadow-[#2E3F66]/10"
                        >
                            <Ionicons name="create" size={16} color="white" />
                            <Text className="text-white font-black text-xs ml-2 uppercase tracking-widest text-center">Edit Profile Info</Text>
                        </TouchableOpacity>
                    ) : (
                        <View className="flex-row gap-4">
                            <TouchableOpacity onPress={handleCancelEdit} className="bg-gray-100 flex-1 py-4 rounded-2xl border border-gray-100 items-center justify-center">
                                <Text className="text-gray-500 font-black text-xs uppercase tracking-widest">Cancel</Text>
                            </TouchableOpacity>
                            <TouchableOpacity
                                onPress={handleSaveChanges}
                                className="bg-[#10B981] flex-[2] py-4 rounded-2xl flex-row items-center justify-center shadow-lg shadow-green-100"
                            >
                                <Ionicons name="checkmark-circle" size={16} color="white" />
                                <Text className="text-white font-black text-xs ml-2 uppercase tracking-widest">Save Changes</Text>
                            </TouchableOpacity>
                        </View>
                    )}
                </View>

                {isEditing && (
                    <View className="mt-8 bg-orange-50/50 p-4 rounded-2xl border border-orange-100 flex-row items-start">
                        <Ionicons name="information-circle-outline" size={18} color="#F1510C" />
                        <Text className="text-[10px] text-[#F1510C] font-bold flex-1 ml-3 leading-4 italic">
                            NOTE: Updating your name or phone number will be reflected across all your active bookings and billing invoices.
                        </Text>
                    </View>
                )}
            </View>
        );
    }

    function renderBookings() {
        return (
            <View>
                <View className="flex-row justify-between items-center mb-6">
                    <Text className="text-xl font-black text-[#1E293B]">My Bookings</Text>
                    <View className="bg-blue-50 px-3 py-1 rounded-full">
                        <Text className="text-blue-600 font-black text-[10px]">{filteredBookings.length} TOTAL</Text>
                    </View>
                </View>

                <View className="flex-row mb-6 gap-2">
                    {['All', 'Upcoming', 'Completed', 'Cancelled'].map(f => (
                        <TouchableOpacity
                            key={f}
                            onPress={() => setBookingFilter(f)}
                            className={`px-2 py-2 rounded-xl ${bookingFilter === f ? 'bg-[#2E3F66]' : 'bg-white border border-gray-100'}`}
                        >
                            <Text className={`text-[10px] font-black ${bookingFilter === f ? 'text-white' : 'text-gray-400'}`}>
                                {f.toUpperCase()} ({bookingCounts[f as keyof typeof bookingCounts]})
                            </Text>
                        </TouchableOpacity>
                    ))}
                </View>


                {filteredBookings.length > 0 ? (
                    filteredBookings.map((b, i) => (
                        <View key={i} className="bg-white rounded-3xl overflow-hidden mb-6 shadow-xl shadow-gray-200 border border-gray-50">
                            <View className="relative h-48">
                                <Image
                                    source={{ uri: b.room?.previewImage || "https://images.unsplash.com/photo-1590490360182-c33d57733427?w=800" }}
                                    className="w-full h-full"
                                />
                                <View className="absolute top-4 right-4 bg-white/90 px-3 py-1 rounded-full">
                                    <Text className="text-[10px] font-black text-[#1E293B] uppercase tracking-tighter">
                                        ID: {b.bookingId || b._id?.slice(-8)}
                                    </Text>
                                </View>
                            </View>
                            <View className="p-5">
                                <View className="flex-row justify-between items-center mb-4">
                                    <View>
                                        <Text className="text-lg font-bold text-[#1E293B]">{b.room?.name || "Deluxe Suite"}</Text>
                                        <View className="flex-row items-center gap-2 mt-1">
                                            <View className={`px-2 py-0.5 rounded-md ${b.bookingStatus === 'Cancelled' ? 'bg-red-50' : 'bg-orange-50'}`}>
                                                <Text className={`text-[10px] font-black uppercase ${b.bookingStatus === 'Cancelled' ? 'text-red-500' : 'text-[#F1510C]'}`}>
                                                    {b.bookingStatus || 'UPCOMING'}
                                                </Text>
                                            </View>
                                            <Text className="text-gray-400 text-[10px] font-bold">2 Adults, 1 Child</Text>
                                        </View>
                                    </View>
                                    <Text className="text-xl font-black text-[#EF4444]">{formatPrice(b.totalAmount || 300)}</Text>
                                </View>

                                <View className="flex-row gap-3 mb-6">
                                    <View className="flex-1 bg-gray-50 p-3 rounded-2xl">
                                        <Text className="text-[8px] text-gray-400 font-bold uppercase mb-1">Check-in</Text>
                                        <View className="flex-row items-center">
                                            <Ionicons name="calendar" size={12} color="#EF4444" />
                                            <Text className="ml-1.5 text-xs font-bold text-[#1E293B]">{b.checkIn ? new Date(b.checkIn).toLocaleDateString() : 'N/A'}</Text>
                                        </View>
                                    </View>
                                    <View className="flex-1 bg-gray-50 p-3 rounded-2xl">
                                        <Text className="text-[8px] text-gray-400 font-bold uppercase mb-1">Check-out</Text>
                                        <View className="flex-row items-center">
                                            <Ionicons name="calendar" size={12} color="#EF4444" />
                                            <Text className="ml-1.5 text-xs font-bold text-[#1E293B]">{b.checkOut ? new Date(b.checkOut).toLocaleDateString() : 'N/A'}</Text>
                                        </View>
                                    </View>
                                </View>

                                <View className="flex-row gap-2">
                                    <TouchableOpacity
                                        onPress={() => {
                                            setSelectedBookingForSupport(b);
                                            setShowSupportModal(true);
                                        }}
                                        className={`py-3 rounded-xl items-center flex-row justify-center ${(b.bookingStatus?.toLowerCase() === 'cancelled' || b.bookingStatus?.toLowerCase() === 'completed')
                                            ? 'flex-1 bg-gray-50 border border-gray-100'
                                            : 'flex-1 border border-gray-100'
                                            }`}
                                    >
                                        <Ionicons name="headset" size={14} color="#1E293B" />
                                        <Text className="ml-2 text-[10px] font-black uppercase text-[#1E293B]">Support</Text>
                                    </TouchableOpacity>

                                    {!(b.bookingStatus?.toLowerCase() === 'cancelled' || b.bookingStatus?.toLowerCase() === 'completed') && (
                                        <>
                                            <TouchableOpacity
                                                onPress={() => {
                                                    // Parse amount from totalAmount or price string
                                                    const amountToParse = b.totalAmount || b.price || "0";
                                                    const amountStr = String(amountToParse).replace(/[^0-9.]/g, '');
                                                    const amount = parseFloat(amountStr) || 0;

                                                    processPayment({
                                                        amount,
                                                        // currency: settings?.defaultCurrency || 'INR',
                                                        name: user?.name || "Guest",
                                                        email: user?.email || "",
                                                        phone: user?.phone || "",
                                                        description: `Payment for ${b.room?.name || 'Room'}`,
                                                        onSuccess: (res) => {
                                                            triggerAlert({
                                                                type: 'success',
                                                                title: 'Payment Successful',
                                                                message: `Payment ID: ${res.razorpay_payment_id || 'Success'}. Your booking is now confirmed.`
                                                            });
                                                            fetchAllData(); // Safe mobile equivalent to reload
                                                        },
                                                        onFailure: (err) => {
                                                            const isCancelled = err?.description?.toLowerCase().includes("cancel") ||
                                                                err?.message?.toLowerCase().includes("cancel") ||
                                                                err?.code === 2;

                                                            if (isCancelled) {
                                                                triggerAlert({
                                                                    type: 'info',
                                                                    title: 'Payment Cancelled',
                                                                    message: 'The payment process was cancelled.'
                                                                });
                                                            } else {
                                                                triggerAlert({
                                                                    type: 'error',
                                                                    title: 'Payment Failed',
                                                                    message: err.response?.data?.message || err?.description || err?.message || 'Payment could not be processed'
                                                                });
                                                            }
                                                        }
                                                    });
                                                }}
                                                disabled={paymentProcessing}
                                                className={`flex-1 ${paymentProcessing ? 'bg-gray-400' : 'bg-[#2E3F66]'} py-3 rounded-xl items-center justify-center`}
                                            >
                                                <Text className="text-[10px] font-black uppercase text-white">
                                                    {paymentProcessing ? 'Processing' : 'Pay Now'}
                                                </Text>
                                            </TouchableOpacity>
                                            <TouchableOpacity
                                                onPress={() => {
                                                    setBookingIdToCancel(b._id);
                                                    setShowCancelModal(true);
                                                }}
                                                className="flex-1 border border-red-100 py-3 rounded-xl items-center flex-row justify-center"
                                            >
                                                <Ionicons name="trash-outline" size={14} color="#EF4444" />
                                                <Text className="ml-2 text-[10px] font-black uppercase text-[#EF4444]">Cancel</Text>
                                            </TouchableOpacity>
                                        </>
                                    )}
                                </View>
                            </View>
                        </View>
                    ))
                ) : (
                    <View className="bg-white rounded-3xl p-10 items-center justify-center shadow-xl shadow-gray-200">
                        <Ionicons name="calendar-clear-outline" size={48} color="#CBD5E1" />
                        <Text className="text-gray-400 font-bold mt-4">No bookings found</Text>
                    </View>
                )}
            </View>
        );
    }

    function renderAddress() {
        const record = (billingRecord as any)?.data || billingRecord;
        const addresses = Array.isArray(record?.addresses) ? record.addresses : (Array.isArray(record) ? record : []);
        return (
            <View className="bg-white rounded-[32px] p-6 shadow-xl shadow-gray-200">
                <View className="flex-row justify-between items-center mb-8">
                    <View>
                        <Text className="text-xl font-black text-[#1E293B]">Manage Address</Text>
                        <Text className="text-[10px] text-gray-400 font-bold mt-1">
                            Showing <Text className="text-blue-600">{addresses.length}</Text> saved addresses
                        </Text>
                    </View>
                    <TouchableOpacity onPress={handleAddAddress} className="w-10 h-10 bg-blue-50 rounded-xl items-center justify-center">
                        <Ionicons name="add" size={24} color="#2563EB" />
                    </TouchableOpacity>
                </View>

                {addresses.length > 0 ? (
                    addresses.map((addr: any, i: number) => (
                        <View key={i} className="bg-gray-50 p-5 rounded-[24px] mb-4 border border-blue-50">
                            <View className="flex-row justify-between items-start mb-3">
                                <View>
                                    <Text className="font-black text-[#1E293B] text-base">{addr.fullName || 'Office'}</Text>
                                    <Text className="text-[10px] text-gray-400 font-bold uppercase tracking-tight">{addr.label || 'Personal'}</Text>
                                </View>
                                {addr.isDefault && (
                                    <View className="bg-[#1E293B] px-3 py-1 rounded-full">
                                        <Text className="text-[8px] text-white font-black">DEFAULT</Text>
                                    </View>
                                )}
                            </View>
                            <Text className="text-xs text-gray-500 leading-5 italic">
                                {Array.isArray(addr.streetAddress) ? addr.streetAddress.join(', ') : addr.streetAddress}, {addr.city}, {addr.state}, {addr.zipCode}
                            </Text>
                            <View className="flex-row gap-6 mt-6 pt-4 border-t border-gray-100 items-center justify-between">
                                <View className="flex-row gap-6">
                                    <TouchableOpacity onPress={() => handleEditAddress(addr)} className="flex-row items-center">
                                        <Ionicons name="create-outline" size={14} color="#2563EB" />
                                        <Text className="text-[10px] font-black text-blue-600 ml-1">EDIT</Text>
                                    </TouchableOpacity>
                                    <TouchableOpacity onPress={() => handleDeleteAddress(addr._id)} className="flex-row items-center">
                                        <Ionicons name="trash-outline" size={14} color="#F87171" />
                                        <Text className="text-[10px] font-black text-red-400 ml-1">DELETE</Text>
                                    </TouchableOpacity>
                                </View>
                                {!addr.isDefault && (
                                    <TouchableOpacity onPress={() => handleSetDefaultAddress(addr._id)} className="bg-gray-100 px-3 py-1.5 rounded-lg">
                                        <Text className="text-[8px] font-black text-gray-500 uppercase">Set Default</Text>
                                    </TouchableOpacity>
                                )}
                            </View>
                        </View>
                    ))
                ) : (
                    <View className="items-center py-12">
                        <Ionicons name="map-outline" size={48} color="#CBD5E1" />
                        <Text className="text-gray-400 font-black mt-4">No saved addresses found.</Text>
                    </View>
                )}
            </View>
        );
    }
}

function InfoRow({ label, value, icon }: any) {
    return (
        <View className="flex-row items-center">
            <View className="w-10 h-10 bg-gray-50 rounded-xl items-center justify-center">
                <Ionicons name={icon} size={20} color="#1E293B" />
            </View>
            <View className="ml-4 flex-1">
                <Text className="text-[10px] font-black text-gray-400 uppercase tracking-tighter">{label}</Text>
                <Text className="text-sm font-black text-[#1E293B] mt-0.5">{value}</Text>
            </View>
        </View>
    );
}

function InputField({ label, value, icon, editable = true, onChangeText, keyboardType, multiline, placeholder, error }: any) {
    return (
        <View className="mb-6">
            <Text className="text-[10px] font-black text-[#64748B] mb-2 uppercase tracking-widest">{label}</Text>
            <View className={`border rounded-2xl p-4 bg-gray-50/50 flex-row items-start ${error ? 'border-red-500' : 'border-gray-100'}`}>
                {icon && <Ionicons name={icon} size={18} color="#94a3b8" style={{ marginRight: 12, marginTop: multiline ? 2 : 0 }} />}
                <TextInput
                    className={`flex-1 font-bold text-sm text-[#1E293B] ${multiline ? 'h-24 text-left' : ''}`}
                    value={value}
                    editable={editable}
                    onChangeText={onChangeText}
                    placeholder={placeholder}
                    placeholderTextColor="#CBD5E1"
                    keyboardType={keyboardType}
                    multiline={multiline}
                    textAlignVertical={multiline ? 'top' : 'center'}
                />
            </View>
            {error && <Text className="text-red-500 text-[10px] mt-1 font-bold">{error}</Text>}
        </View>
    );
}
