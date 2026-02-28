import { Ionicons } from "@expo/vector-icons";
import * as ExpoLinking from 'expo-linking';
import React from "react";
import {
    Alert,
    Linking,
    Modal,
    Pressable,
    Share,
    Text,
    TouchableOpacity,
    View
} from "react-native";

interface ShareModalProps {
    isVisible: boolean;
    onClose: () => void;
    roomId?: string;
    roomTitle?: string;
    isDarkMode: boolean;
}

const ShareModal: React.FC<ShareModalProps> = ({
    isVisible,
    onClose,
    roomId,
    roomTitle,
    isDarkMode
}) => {
    const shareUrl = roomId ? ExpoLinking.createURL(`/hotel/${roomId}`) : "https://roomintel.com";
    const shareMessage = `Check out this amazing room: ${roomTitle || 'Luxury Room'} on Roomintel! \n${shareUrl}`;

    const handleCopyLink = async () => {
        try {
            await Share.share({
                message: shareUrl,
            });
            onClose();
        } catch (error) {
            console.error(error);
        }
    };

    const handleSocialShare = async (platform: string) => {
        let url = "";
        const encodedMsg = encodeURIComponent(shareMessage);
        const encodedUrl = encodeURIComponent(shareUrl);

        switch (platform) {
            case "whatsapp":
                url = `whatsapp://send?text=${encodedMsg}`;
                break;
            case "facebook":
                url = `facebook://sharer/sharer.php?u=${encodedUrl}`;
                break;
            case "twitter":
                url = `https://twitter.com/intent/tweet?text=${encodedMsg}`;
                break;
            case "instagram":
                url = `instagram://library?AssetPath=${encodedUrl}`;
                break;
        }

        if (url) {
            try {
                const supported = await Linking.canOpenURL(url);
                if (supported) {
                    await Linking.openURL(url);
                } else {
                    if (platform === "whatsapp") await Linking.openURL(`https://wa.me/?text=${encodedMsg}`);
                    else if (platform === "facebook") await Linking.openURL(`https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`);
                    else Alert.alert("App not installed", `Please install ${platform} to share directly.`);
                }
            } catch (error) {
                console.error(error);
            }
        }
        onClose();
    };

    return (
        <Modal
            visible={isVisible}
            transparent={true}
            animationType="slide"
            onRequestClose={onClose}
        >
            <Pressable
                className="flex-1 bg-black/50 justify-end"
                onPress={onClose}
            >
                <Pressable
                    className="bg-white rounded-t-[30px] p-6"
                    onPress={(e) => e.stopPropagation()}
                    style={{ backgroundColor: isDarkMode ? "#1E293B" : "white" }}
                >
                    <View className="w-12 h-1 bg-gray-300 rounded-full self-center mb-6" />

                    <Text className="text-xl font-bold mb-6 text-center" style={{ color: isDarkMode ? "white" : "#1E293B" }}>
                        Share with friends
                    </Text>

                    {/* Social Icons Grid */}
                    <View className="flex-row justify-around mb-8">
                        <TouchableOpacity onPress={() => handleSocialShare("whatsapp")} className="items-center">
                            <View className="w-14 h-14 bg-green-100 rounded-full items-center justify-center mb-2">
                                <Ionicons name="logo-whatsapp" size={28} color="#25D366" />
                            </View>
                            <Text className="text-xs font-semibold" style={{ color: isDarkMode ? "#94A3B8" : "#475569" }}>WhatsApp</Text>
                        </TouchableOpacity>

                        <TouchableOpacity onPress={() => handleSocialShare("facebook")} className="items-center">
                            <View className="w-14 h-14 bg-blue-100 rounded-full items-center justify-center mb-2">
                                <Ionicons name="logo-facebook" size={28} color="#1877F2" />
                            </View>
                            <Text className="text-xs font-semibold" style={{ color: isDarkMode ? "#94A3B8" : "#475569" }}>Facebook</Text>
                        </TouchableOpacity>

                        <TouchableOpacity onPress={() => handleSocialShare("twitter")} className="items-center">
                            <View className="w-14 h-14 bg-sky-100 rounded-full items-center justify-center mb-2">
                                <Ionicons name="logo-twitter" size={28} color="#1DA1F2" />
                            </View>
                            <Text className="text-xs font-semibold" style={{ color: isDarkMode ? "#94A3B8" : "#475569" }}>Twitter</Text>
                        </TouchableOpacity>

                        <TouchableOpacity onPress={() => handleSocialShare("instagram")} className="items-center">
                            <View className="w-14 h-14 bg-pink-100 rounded-full items-center justify-center mb-2">
                                <Ionicons name="logo-instagram" size={28} color="#E4405F" />
                            </View>
                            <Text className="text-xs font-semibold" style={{ color: isDarkMode ? "#94A3B8" : "#475569" }}>Instagram</Text>
                        </TouchableOpacity>
                    </View>

                    {/* Copy Link Section */}
                    <View
                        className="flex-row items-center p-4 rounded-2xl mb-4 border border-dashed"
                        style={{ backgroundColor: isDarkMode ? "#334155" : "#F8FAFC", borderColor: "#CBD5E1" }}
                    >
                        <Text className="flex-1 text-sm font-medium mr-3" numberOfLines={1} style={{ color: isDarkMode ? "#CBD5E1" : "#64748B" }}>
                            {shareUrl}
                        </Text>
                        <TouchableOpacity
                            onPress={handleCopyLink}
                            className="bg-[#C83737] px-4 py-2 rounded-xl"
                        >
                            <Text className="text-white font-bold text-xs">Share Link</Text>
                        </TouchableOpacity>
                    </View>

                    <TouchableOpacity
                        onPress={onClose}
                        className="bg-gray-100 py-4 rounded-2xl items-center"
                        style={{ backgroundColor: isDarkMode ? "#334155" : "#F1F5F9" }}
                    >
                        <Text className="font-bold text-gray-600" style={{ color: isDarkMode ? "white" : "#475569" }}>Cancel</Text>
                    </TouchableOpacity>
                </Pressable>
            </Pressable>
        </Modal>
    );
};

export default ShareModal;
