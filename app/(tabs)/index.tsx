import { useTheme } from '@/constants/ThemeContext';
import React from 'react';
import { SafeAreaView } from "react-native-safe-area-context";

import { Text } from 'react-native';

const index = () => {
  const { colors } = useTheme();

  return (
    <SafeAreaView className="flex-1" style={{ backgroundColor: colors.bg }}>

      <Text>hii</Text>

    </SafeAreaView>
  )
}

export default index