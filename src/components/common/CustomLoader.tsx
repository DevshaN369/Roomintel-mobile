import { useTheme } from "@/constants/ThemeContext";
import { Ionicons } from "@expo/vector-icons";
import React, { useEffect, useRef } from "react";
import { Animated, Easing, Text, View } from "react-native";

interface CustomLoaderProps {
    message?: string;
}

const CustomLoader: React.FC<CustomLoaderProps> = ({ message = "Loading rooms..." }) => {
    const { colors, isDarkMode } = useTheme();
    const spinValue = useRef(new Animated.Value(0)).current;
    const pulseValue = useRef(new Animated.Value(1)).current;

    useEffect(() => {
        // Rotation animation
        Animated.loop(
            Animated.timing(spinValue, {
                toValue: 1,
                duration: 1500,
                easing: Easing.linear,
                useNativeDriver: true,
            })
        ).start();

        // Pulsing animation
        Animated.loop(
            Animated.sequence([
                Animated.timing(pulseValue, {
                    toValue: 1.2,
                    duration: 800,
                    easing: Easing.inOut(Easing.ease),
                    useNativeDriver: true,
                }),
                Animated.timing(pulseValue, {
                    toValue: 1,
                    duration: 800,
                    easing: Easing.inOut(Easing.ease),
                    useNativeDriver: true,
                }),
            ])
        ).start();
    }, []);

    const spin = spinValue.interpolate({
        inputRange: [0, 1],
        outputRange: ["0deg", "360deg"],
    });

    return (
        <View className="flex-1 items-center justify-center p-6">
            <View className="relative items-center justify-center">
                {/* Outer Rotating Ring */}
                <Animated.View
                    style={{
                        transform: [{ rotate: spin }],
                        width: 80,
                        height: 80,
                        borderRadius: 40,
                        borderWidth: 3,
                        borderColor: "#C83737",
                        borderTopColor: "transparent",
                        borderRightColor: "transparent",
                    }}
                />

                {/* Inner Pulsing Icon */}
                <View className="absolute items-center justify-center">
                    <Animated.View
                        style={{
                            transform: [{ scale: pulseValue }],
                            backgroundColor: isDarkMode ? "#334155" : "#F1F5F9",
                            width: 50,
                            height: 50,
                            borderRadius: 25,
                            alignItems: "center",
                            justifyContent: "center",
                            shadowColor: "#C83737",
                            shadowOffset: { width: 0, height: 0 },
                            shadowOpacity: 0.3,
                            shadowRadius: 10,
                            elevation: 5,
                        }}
                    >
                        <View className="items-center justify-center w-full h-full">
                            <Ionicons name="bed" size={24} color="#C83737" />
                        </View>
                    </Animated.View>
                </View>
            </View>

            <View className="mt-8 items-center">
                <Text
                    className="text-lg font-bold tracking-tight"
                    style={{ color: colors.text }}
                >
                    {message}
                </Text>
                <View className="flex-row mt-2 gap-1">
                    {[0, 1, 2].map((i) => (
                        <Dot key={i} delay={i * 200} color="#C83737" />
                    ))}
                </View>
            </View>
        </View>
    );
};

const Dot = ({ delay, color }: { delay: number; color: string }) => {
    const opacity = useRef(new Animated.Value(0.3)).current;

    useEffect(() => {
        Animated.loop(
            Animated.sequence([
                Animated.delay(delay),
                Animated.timing(opacity, {
                    toValue: 1,
                    duration: 400,
                    useNativeDriver: true,
                }),
                Animated.timing(opacity, {
                    toValue: 0.3,
                    duration: 400,
                    useNativeDriver: true,
                }),
            ])
        ).start();
    }, []);

    return (
        <Animated.View
            style={{
                width: 6,
                height: 6,
                borderRadius: 3,
                backgroundColor: color,
                opacity,
            }}
        />
    );
};

export default CustomLoader;
