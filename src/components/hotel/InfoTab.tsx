import { Ionicons } from "@expo/vector-icons";
import React from "react";
import { Text, View } from "react-native";

interface InfoTabProps {
    colors: any;
}

const InfoTab: React.FC<InfoTabProps> = ({ colors }) => {
    const primaryColor = colors?.primary || "#2D3E64";
    const secondaryColor = colors?.secondary || "#F1510C";

    return (
        <View className="mb-6">
            <Text className="text-xl font-bold mb-4" style={{ color: primaryColor }}>Useful Information</Text>
            <View className="bg-white rounded-xl overflow-hidden border mb-8" style={{ borderColor: "#F1F1F1" }}>
                <View className="flex-row justify-between p-4 border-b" style={{ borderColor: "#F1F1F1" }}>
                    <Text className="font-semibold text-sm" style={{ color: primaryColor }}>Value For Money</Text>
                    <Text className="text-sm" style={{ color: colors.textSecondary }}>4.2</Text>
                </View>
                <View className="flex-row justify-between p-4 border-b" style={{ borderColor: "#F1F1F1" }}>
                    <Text className="font-semibold text-sm" style={{ color: primaryColor }}>Distance From City Center</Text>
                    <Text className="text-sm" style={{ color: colors.textSecondary }}>0.2Km</Text>
                </View>
                <View className="flex-row justify-between p-4">
                    <Text className="font-semibold text-sm" style={{ color: primaryColor }}>Cleanliness Rating</Text>
                    <View className="flex-row items-center">
                        <Text className="text-sm mr-1" style={{ color: colors.textSecondary }}>4.9</Text>
                        <Ionicons name="star" size={14} color="#fbbf24" />
                    </View>
                </View>
            </View>

            <View className="p-6 rounded-2xl" style={{ backgroundColor: primaryColor }}>
                <Text className="text-white text-xl font-bold mb-4">Accommodation Rules</Text>
                <View className="h-[1px] bg-gray-500 mb-4 opacity-30" />
                <Text className="text-gray-300 text-sm leading-6">
                    Located just minutes from Siem Reap Town centre, this property offers easy access to all the main attractions of the city.
                </Text>
            </View>
        </View>
    );
};

export default InfoTab;
