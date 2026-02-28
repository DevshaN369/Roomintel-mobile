import { Ionicons } from "@expo/vector-icons";
import React from "react";
import { Image, Text, TouchableOpacity, View } from "react-native";

interface LocationTabProps {
    colors: any;
    location?: string;
}

const LocationTab: React.FC<LocationTabProps> = ({ colors, location }) => {
    return (
        <View className="mb-6">
            <Text className="text-xl font-bold mb-4" style={{ color: "#2D3E64" }}>Where To Go Nearby</Text>
            <Text className="text-sm italic mb-8" style={{ color: colors.textSecondary }}>
                No nearby places info available.
            </Text>

            <View className="bg-[#2D3E64] rounded-2xl p-6 overflow-hidden">
                <Text className="text-white text-xl font-bold mb-4">Location</Text>
                <View className="h-[1px] bg-gray-500 mb-4 opacity-30" />

                <Image
                    source={{ uri: 'https://images.unsplash.com/photo-1540541338287-41700207dee6?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80' }}
                    className="w-full h-48 rounded-xl mb-2"
                    resizeMode="cover"
                />

                {location && (
                    <Text className="text-gray-300 text-sm mb-4">
                        {location}
                    </Text>
                )}

                <TouchableOpacity className="flex-row items-center">
                    <Text className="text-[#F1510C] font-bold text-base">Checkin & Explore</Text>
                    <Ionicons name="arrow-forward" size={18} color="#F1510C" className="ml-2" />
                </TouchableOpacity>
            </View>
        </View>
    );
};

export default LocationTab;
