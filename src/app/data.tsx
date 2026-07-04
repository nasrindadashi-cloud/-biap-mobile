import { View, Text } from 'react-native';
import { Colors } from '@/constants/theme';
import { useColorScheme } from 'react-native';

export default function DataScreen() {
  const scheme = useColorScheme() ?? 'dark';
  const colors = Colors[scheme];
  return (
    <View style={{ flex: 1, backgroundColor: colors.background, alignItems: 'center', justifyContent: 'center' }}>
      <Text style={{ color: colors.text, fontSize: 20 }}>تحلیل داده — به‌زودی</Text>
    </View>
  );
}
