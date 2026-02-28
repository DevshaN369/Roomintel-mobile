import React from 'react';
import { ImageBackground, Text, TouchableOpacity, View } from 'react-native';

const SummerOffer = () => {
    return (
        <View className="h-[400px] w-full">
            <ImageBackground
                source={{ uri: "https://images.unsplash.com/photo-1582719508461-905c673771fd?q=80&w=1920&auto=format&fit=crop" }}
                className="flex-1 justify-center px-8"
                resizeMode="cover"
            >
                <View className="absolute inset-0 bg-black/40" />
                <View className="z-10">
                    <View className="flex-row items-center gap-4 mb-4">
                        <View className="w-12 h-[2px] bg-[#c23535]" />
                        <Text className="text-white text-xs font-bold tracking-[0.25em] uppercase">Our Offer</Text>
                    </View>

                    <Text className="text-4xl text-white font-bold mb-4 leading-tight" style={{ fontFamily: 'Georgia' }}>
                        Summer Offer
                    </Text>

                    <Text className="text-gray-200 text-lg leading-relaxed mb-8 font-light max-w-[280px]">
                        Benefit from a 10% discount, making your reservations with a minimum of 3 days in advance
                    </Text>

                    <TouchableOpacity className="bg-[#c23535] px-8 py-3 rounded-md w-fit">
                        <Text className="text-white font-bold uppercase tracking-widest text-xs">Find Out More</Text>
                    </TouchableOpacity>
                </View>
            </ImageBackground>
        </View>
    );
};

export default SummerOffer;
