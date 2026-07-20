import { Tabs } from 'expo-router';
import { Text, useColorScheme } from 'react-native';
import { Colors, Brand } from '@/constants/theme';

function TabIcon({ symbol, color, size }: { symbol: string; color: string; size: number }) {
  return <Text style={{ color, fontSize: size, lineHeight: size + 2 }}>{symbol}</Text>;
}

export default function AppTabs() {
  const scheme = useColorScheme() ?? 'dark';
  const colors = Colors[scheme];
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarStyle: { backgroundColor: colors.background },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'بورس',
          tabBarActiveTintColor: Brand.stockGreen,
          tabBarIcon: ({ color, size }) => (
            <TabIcon symbol="📈" color={color} size={size} />
          ),
        }}
      />
      <Tabs.Screen
        name="bizdev"
        options={{
          title: 'کسب‌وکار',
          tabBarActiveTintColor: Brand.bizBlue,
          tabBarIcon: ({ color, size }) => (
            <TabIcon symbol="💼" color={color} size={size} />
          ),
        }}
      />
      <Tabs.Screen
        name="data"
        options={{
          title: 'داده',
          tabBarActiveTintColor: Brand.dataViolet,
          tabBarIcon: ({ color, size }) => (
            <TabIcon symbol="📊" color={color} size={size} />
          ),
        }}
      />
    </Tabs>
  );
}
