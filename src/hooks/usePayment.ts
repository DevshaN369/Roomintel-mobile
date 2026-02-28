import { useState } from 'react';
import { Alert, NativeModules } from 'react-native';
import { bookingService } from '../api/bookingService';
import { useSettingsStore } from '../store/useSettingsStore';

// Try to import Razorpay and check if native side is actually available
let RazorpayCheckout: any = null;
try {
    // Check for common names for the native module
    // Check for common names for the native module
    const nativeModuleName =
        NativeModules.RNRazorpayCheckout ? "RNRazorpayCheckout" :
            NativeModules.RazorpayCheckout ? "RazorpayCheckout" :
                NativeModules.Razorpay ? "Razorpay" : null;

    if (nativeModuleName) {
        try {
            const RazorpayModule = require('react-native-razorpay');
            RazorpayCheckout = RazorpayModule.default || RazorpayModule;

            if (!RazorpayCheckout || typeof RazorpayCheckout.open !== 'function') {
                RazorpayCheckout = NativeModules[nativeModuleName];
            }
        } catch (requireError) {
            console.info("Info: Falling back to NativeModules for Razorpay (standard require omitted).");
            RazorpayCheckout = NativeModules[nativeModuleName];
        }
    } else {
        console.log("Razorpay native module not found in NativeModules. Available modules:", Object.keys(NativeModules).sort().join(', '));
    }
} catch (e) {
    console.error("Error loading Razorpay module:", e);
    RazorpayCheckout = null;
}

interface PaymentOptions {
    amount: number;
    currency?: string;
    name?: string;
    email?: string;
    phone?: string;
    description?: string;
    bookingId?: string;
    onSuccess: (response: any) => void;
    onFailure?: (error: any) => void;
}

export const usePayment = () => {
    const [isProcessing, setIsProcessing] = useState(false);
    const settings = useSettingsStore((state) => state.settings);

    const processPayment = async ({
        amount,
        currency,
        name,
        email,
        phone,
        description,
        onSuccess,
        onFailure,
    }: PaymentOptions) => {
        setIsProcessing(true);
        try {
            if (!amount || amount <= 0) {
                throw new Error("Invalid amount");
            }

            const payCurrency = currency || settings?.defaultCurrency || 'INR';

            const paymentRes = await bookingService.initiatePayment(amount, payCurrency);
            console.log("Raw Payment Initiation Response:", JSON.stringify(paymentRes, null, 2));

            if (paymentRes.status === false) {
                throw new Error(paymentRes.message || "Failed to initiate payment");
            }

            const orderData = paymentRes.data;
            console.log("Backend Order Data:", JSON.stringify(orderData, null, 2));

            // 2. Configure Razorpay Options with robust fallbacks
            // Check for misspelled keys from backend (orederId, orederAmount, etc.)
            // Handle decimal amounts by multiplying by 100 to get paise
            const rawAmount = orderData.amount || orderData.orederAmount || (orderData as any).order?.amount || amount;
            const razorpayAmount = Math.round(parseFloat(String(rawAmount)) * 100);

            const razorpayCurrency = orderData.currency || orderData.orederCurrency || (orderData as any).order?.currency || payCurrency || 'INR';
            const razorpayOrderId = orderData.razorpayOrderId || orderData.orederId || (orderData as any).id || (orderData as any).orderId || (orderData as any).order?.id;

            console.log("Calculated Paise Amount:", razorpayAmount);
            console.log("Available Native Modules:", Object.keys(NativeModules).sort().join(', '));

            const options = {
                key: process.env.EXPO_PUBLIC_RAZORPAY_KEY_ID || 'rzp_live_Rr2SrFkAPwbxOY',
                amount: razorpayAmount,
                currency: razorpayCurrency,
                name: "Roomintel Booking",
                description: description || "Payment for Booking",
                order_id: razorpayOrderId,
                prefill: {
                    name: name || '',
                    email: email || '',
                    contact: phone || '',
                },
                theme: {
                    color: "#EDA337",
                },
            };

            console.log("FINAL Component Options for Razorpay:", JSON.stringify(options, null, 2));

            // 3. Open Razorpay
            // NOTE: Standard web Razorpay won't work in React Native directly.
            // You need to install react-native-razorpay and use it here.
            // For now, we'll simulate the call or use the library if available.

            try {
                // Triple redundancy check for safety
                if (RazorpayCheckout !== null && typeof RazorpayCheckout.open === 'function') {
                    console.log("Opening Razorpay with options:", JSON.stringify(options, null, 2));

                    RazorpayCheckout.open(options).then((data: any) => {
                        console.log("Razorpay Payment Success Data:", JSON.stringify(data, null, 2));
                        setIsProcessing(false);
                        onSuccess(data);
                    }).catch((error: any) => {
                        console.log("Razorpay Checkout Error (Handled by caller):", error);
                        setIsProcessing(false);
                        // We no longer show Alert.alert here to avoid double alerts
                        if (onFailure) onFailure(error);
                    });
                } else {
                    // Simulation if library is not installed or not linked (Expo Go)
                    console.log("Razorpay native module check failed. RazorpayCheckout is:", RazorpayCheckout);
                    console.log("Available Native Modules:", Object.keys(NativeModules).join(', '));

                    Alert.alert(
                        "Razorpay Native Module Not Found",
                        "The Razorpay native module was not detected. This is expected in Expo Go but should work in a Development Build. Would you like to simulate a success for testing?",
                        [
                            {
                                text: "Cancel",
                                onPress: () => {
                                    setIsProcessing(false);
                                    if (onFailure) onFailure(new Error("User cancelled"));
                                },
                                style: "cancel"
                            },
                            {
                                text: "Simulate Success",
                                onPress: () => {
                                    setIsProcessing(false);
                                    onSuccess({
                                        razorpay_payment_id: "pay_sim_" + Math.random().toString(36).substring(7),
                                        razorpay_order_id: razorpayOrderId
                                    });
                                }
                            }
                        ]
                    );
                }
            } catch (error: any) {
                console.error("Critical Exception in Razorpay logic:", error);
                throw new Error("Razorpay integration error: " + error.message);
            }

        } catch (error: any) {
            setIsProcessing(false);
            const msg = error.response?.data?.message || error.message || "Payment processing failed";
            console.error("Payment initiation error details:", error.response?.data || error);
            if (onFailure) onFailure(error);
        }
    };

    return { processPayment, isProcessing };
};
