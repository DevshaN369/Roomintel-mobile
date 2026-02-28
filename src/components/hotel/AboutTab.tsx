import { Ionicons } from "@expo/vector-icons";
import React from "react";
import { Text, View } from "react-native";

interface Amenity {
    name: string;
    icon: any;
    key: number;
}

interface AboutTabProps {
    amenities: Amenity[];
    description: string;
    maxGuests?: number;
    colors: any;
    roomSize?: string;
    beds?: string;
    bedConfig?: any[];
    baseAdults?: number;
    baseChildren?: number;
}

const AboutTab: React.FC<AboutTabProps> = ({
    amenities,
    description,
    maxGuests,
    colors,
    roomSize,
    beds,
    bedConfig,
    baseAdults,
    baseChildren
}) => {
    const primaryColor = colors?.primary || "#2D3E64";
    const secondaryColor = colors?.secondary || "#F1510C";

    // Format size
    let sizeDisplay = roomSize ? String(roomSize) : "0";
    if (!sizeDisplay.toLowerCase().includes('sqm')) {
        sizeDisplay = `${sizeDisplay} sqm`;
    } else {
        sizeDisplay = sizeDisplay.replace(/m²/gi, 'sqm').replace(/sqm/gi, 'sqm');
    }

    // Format beds
    let bedDisplay = "1 Bed";
    if (typeof beds === 'string' && beds.trim() !== "") {
        const bedIds = beds.split(',').map((s: string) => s.trim());
        const counts: { [key: string]: number } = {};

        bedIds.forEach(id => {
            const match = bedConfig?.find((c: any) => (c._id || c.id || "").toString() === id);
            const label = match ? match.value : id;
            if (label && !label.toLowerCase().includes('unknown')) {
                counts[label] = (counts[label] || 0) + 1;
            }
        });

        if (Object.keys(counts).length > 0) {
            bedDisplay = Object.entries(counts)
                .map(([label, count]) => {
                    const hasBedWord = label.toLowerCase().includes('bed');
                    if (count > 1) {
                        const baseLabel = hasBedWord ? label : `${label} Bed`;
                        return `${count} ${baseLabel}${baseLabel.toLowerCase().endsWith('s') ? '' : 's'}`;
                    }
                    return hasBedWord ? label : `${label} Bed`;
                })
                .join(', ');
        }
    }

    const guestsDisplay = `${baseAdults || 2}${baseChildren && baseChildren > 0 ? ` + ${baseChildren}` : ""} Guests`;

    return (
        <View className="mb-6">
            <Text className="text-2xl font-bold mb-3" style={{ color: primaryColor }}>About This Room</Text>
            <Text className="leading-6 text-sm mb-6" style={{ color: colors.textSecondary }}>
                {description || "Perfect for family getaways with ample space and private pool."}
            </Text>

            {/* Premium 3-Column Stats Row - Different Background */}
            <View
                className="flex-row items-center justify-between p-4 rounded-2xl mb-8 border"
                style={{ backgroundColor: colors.card, borderColor: colors.border }}
            >
                <View className="items-center flex-1">
                    <Ionicons name="scan-outline" size={22} color={secondaryColor} />
                    <Text className="text-[10px] font-black mt-1 uppercase tracking-widest" style={{ color: colors.textSecondary }}>Size</Text>
                    <Text className="text-xs font-bold mt-0.5" style={{ color: colors.text }}>{sizeDisplay}</Text>
                </View>

                <View className="w-[1px] h-10 bg-gray-200 dark:bg-gray-700" />

                <View className="items-center flex-[1.5] px-2">
                    <Ionicons name="bed-outline" size={22} color={secondaryColor} />
                    <Text className="text-[10px] font-black mt-1 uppercase tracking-widest" style={{ color: colors.textSecondary }}>Beds</Text>
                    <Text className="text-xs font-bold mt-0.5 text-center" numberOfLines={1} style={{ color: colors.text }}>{bedDisplay}</Text>
                </View>

                <View className="w-[1px] h-10 bg-gray-200 dark:bg-gray-700" />

                <View className="items-center flex-1">
                    <Ionicons name="people-outline" size={22} color={secondaryColor} />
                    <Text className="text-[10px] font-black mt-1 uppercase tracking-widest" style={{ color: colors.textSecondary }}>Guests</Text>
                    <Text className="text-xs font-bold mt-0.5" style={{ color: colors.text }}>{guestsDisplay}</Text>
                </View>
            </View>

            {/* Amenities Section */}
            <Text className="text-xl font-bold mb-4" style={{ color: primaryColor }}>Amenities & Facilities</Text>
            {amenities && amenities.length > 0 ? (
                <View className="flex-row flex-wrap mb-6">
                    {amenities.map((a) => (
                        <View key={a.key} className="flex-row items-center mb-4" style={{ width: "50%" }}>
                            <Ionicons name={a.icon} size={18} color={secondaryColor} />
                            <Text className="text-sm font-medium ml-2" style={{ color: colors.text }}>
                                {a.name}
                            </Text>
                        </View>
                    ))}
                </View>
            ) : (
                <Text className="text-sm italic mb-6" style={{ color: colors.textSecondary }}>
                    No specific amenities listed for this room.
                </Text>
            )}
        </View>
    );
};

export default AboutTab;
