import { siteService } from "@/src/api/siteServices";
import { Ionicons } from "@expo/vector-icons";
import React, { useEffect, useState } from "react";
import { ActivityIndicator, Image, Text, View } from "react-native";

interface Review {
    id: string;
    name: string;
    avatar?: string;
    rating: number;
    date: string;
    comment: string;
}

interface ReviewTabProps {
    colors: any;
}

const ReviewTab: React.FC<ReviewTabProps> = ({ colors }) => {
    const [reviews, setReviews] = useState<Review[]>([]);
    const [loading, setLoading] = useState(true);
    const [stats, setStats] = useState({ avg: 0, count: 0 });

    useEffect(() => {
        fetchReviews();
    }, []);

    const fetchReviews = async () => {
        try {
            setLoading(true);
            const response = await siteService.getReviews();
            // Map API response to our Review interface
            const API_REVIEWS = response?.data || response?.reviews || [];

            const formatted = API_REVIEWS.map((r: any) => ({
                id: r._id || r.id || Math.random().toString(),
                name: r.name || r.user?.name || "Anonymous",
                avatar: r.avatar || r.user?.avatar || `https://ui-avatars.com/api/?name=${r.name || 'A'}&background=random`,
                rating: r.rating || 5,
                date: r.createdAt ? new Date(r.createdAt).toLocaleDateString() : "Recently",
                comment: r.comment || r.review || "No comment provided."
            }));

            setReviews(formatted);

            // Calculate stats
            if (formatted.length > 0) {
                const totalRating = formatted.reduce((acc: number, curr: any) => acc + curr.rating, 0);
                setStats({
                    avg: parseFloat((totalRating / formatted.length).toFixed(1)),
                    count: formatted.length
                });
            }
        } catch (error) {
            console.error("Error fetching reviews:", error);
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <View className="py-10 items-center justify-center">
                <ActivityIndicator color={colors.secondary} />
                <Text className="mt-2" style={{ color: colors.textSecondary }}>Loading reviews...</Text>
            </View>
        );
    }

    if (reviews.length === 0) {
        return (
            <View className="py-10 items-center justify-center">
                <Ionicons name="chatbubbles-outline" size={48} color={colors.border} />
                <Text className="mt-4 text-center" style={{ color: colors.textSecondary }}>
                    No reviews yet for this room.{"\n"}Be the first to share your experience!
                </Text>
            </View>
        );
    }

    return (
        <View>
            <View className="flex-row justify-between items-center mb-6">
                <Text className="text-lg font-bold" style={{ color: colors.text }}>User Reviews</Text>
                <View className="flex-row items-center">
                    <Ionicons name="star" size={18} color="#fbbf24" />
                    <Text className="ml-1 font-bold" style={{ color: colors.text }}>{stats.avg} ({stats.count})</Text>
                </View>
            </View>

            {reviews.map((r) => (
                <View
                    key={r.id}
                    className="mb-5 p-4 rounded-2xl"
                    style={{ backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border }}
                >
                    <View className="flex-row justify-between items-center mb-3">
                        <View className="flex-row items-center">
                            <Image source={{ uri: r.avatar }} className="w-10 h-10 rounded-full" />
                            <View className="ml-3">
                                <Text className="font-bold text-sm" style={{ color: colors.text }}>{r.name}</Text>
                                <Text className="text-xs" style={{ color: colors.textSecondary }}>{r.date}</Text>
                            </View>
                        </View>
                        <View className="flex-row">
                            {[...Array(5)].map((_, i) => (
                                <Ionicons key={i} name="star" size={12} color={i < r.rating ? "#fbbf24" : colors.border} />
                            ))}
                        </View>
                    </View>
                    <Text className="text-sm leading-5" style={{ color: colors.textSecondary }}>{r.comment}</Text>
                </View>
            ))}
        </View>
    );
};

export default ReviewTab;
