import '@/global.css';
import { Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useColorScheme } from 'react-native';
import { Colors, Brand } from '@/constants/theme';

export default function AppTabs() {
  const scheme = useColorScheme() ?? 'dark';
  const colors = Colors[scheme];
  return (
    <Tabs screenOptions={{ headerShown: false, tabBarStyle: { backgroundColor: colors.background } }}>
      <Tabs.Screen name="index" options={{ title: 'بورس', tabBarActiveTintColor: Brand.stockGreen, tabBarIcon: ({ color, size }) => <Ionicons name="trending-up" size={size} color={color} /> }} />
      <Tabs.Screen name="bizdev" options={{ title: 'کسب‌وکار', tabBarActiveTintColor: Brand.bizBlue, tabBarIcon: ({ color, size }) => <Ionicons name="briefcase" size={size} color={color} /> }} />
      <Tabs.Screen name="data" options={{ title: 'داده', tabBarActiveTintColor: Brand.dataViolet, tabBarIcon: ({ color, size }) => <Ionicons name="analytics" size={size} color={color} /> }} />
    </Tabs>
  );
}
