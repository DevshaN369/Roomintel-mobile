import { Ionicons } from "@expo/vector-icons";
import React, { useState } from "react";
import { Text, TouchableOpacity, View } from "react-native";

interface FAQItem {
    question: string;
    answer: string;
}

interface FAQTabProps {
    colors: any;
    faqs?: FAQItem[];
}

const FAQTab: React.FC<FAQTabProps> = ({ colors, faqs: propFaqs }) => {
    const [expandedIndex, setExpandedIndex] = useState<number | null>(null);
    const primaryColor = colors?.primary || "#2D3E64";
    const secondaryColor = colors?.secondary || "#F1510C";

    const defaultFaqs: FAQItem[] = [
        {
            question: "How do I book a room on Bookedzone?",
            answer: "To book a room, you can select the desired dates and click on the 'Book Now' button. Our platform offers a seamless booking experience."
        },
        {
            question: "What is the cancellation policy?",
            answer: "Cancellation policies vary. Please check the specific room details or contact support for more information."
        }
    ];

    const displayFaqs = propFaqs && propFaqs.length > 0 ? propFaqs : defaultFaqs;

    return (
        <View className="mb-6">
            <Text className="text-xl font-bold mb-4" style={{ color: primaryColor }}>Frequently Asked Questions</Text>
            {displayFaqs.map((item, index) => (
                <TouchableOpacity
                    key={index}
                    activeOpacity={0.8}
                    onPress={() => setExpandedIndex(expandedIndex === index ? null : index)}
                    className="mb-4 rounded-xl overflow-hidden shadow-sm"
                    style={{ backgroundColor: primaryColor }}
                >
                    <View className="flex-row justify-between items-center p-4">
                        <Text className="text-white font-semibold flex-1 mr-4">{item.question}</Text>
                        <View className="rounded-full p-1" style={{ backgroundColor: secondaryColor }}>
                            <Ionicons
                                name={expandedIndex === index ? "remove" : "add"}
                                size={20}
                                color="white"
                            />
                        </View>
                    </View>
                    {expandedIndex === index && (
                        <View className="px-4 pb-4">
                            <View className="h-[1px] bg-white opacity-20 mb-3" />
                            <Text className="text-gray-300 text-sm leading-6">
                                {item.answer}
                            </Text>
                        </View>
                    )}
                </TouchableOpacity>
            ))}
        </View>
    );
};

export default FAQTab;
