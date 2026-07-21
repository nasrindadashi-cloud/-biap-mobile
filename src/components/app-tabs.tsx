import { Tabs } from 'expo-router';
import { Text, useColorScheme } from 'react-native';
import { Colors, Brand } from '@/constants/theme';
import { LogoutContext } from '@/lib/logout-context';

function TabIcon({ symbol, size }: { symbol: string; size: number }) {
  return <Text style={{ fontSize: size - 2, lineHeight: size }}>{symbol}</Text>;
}

type Props = { onLogout: () => void };

export default function AppTabs({ onLogout }: Props) {
  const scheme = useColorScheme() ?? 'dark';
  const colors = Colors[scheme];
  return (
    <LogoutContext.Provider value={onLogout}>
      <Tabs
        screenOptions={{
          headerShown: false,
          tabBarStyle: { backgroundColor: colors.background },
          tabBarLabelStyle: { fontFamily: 'Vazirmatn_400Regular' },
        }}
      >
        <Tabs.Screen
          name="index"
          options={{
            title: 'بورس',
            tabBarActiveTintColor: Brand.stockGreen,
            tabBarIcon: ({ size }) => <TabIcon symbol="📈" size={size} />,
          }}
        />
        <Tabs.Screen
          name="bizdev"
          options={{
            title: 'کسب‌وکار',
            tabBarActiveTintColor: Brand.bizBlue,
            tabBarIcon: ({ size }) => <TabIcon symbol="💼" size={size} />,
          }}
        />
        <Tabs.Screen
          name="data"
          options={{
            title: 'داده',
            tabBarActiveTintColor: Brand.dataViolet,
            tabBarIcon: ({ size }) => <TabIcon symbol="📊" size={size} />,
          }}
        />
        <Tabs.Screen
          name="profile"
          options={{
            title: 'حساب',
            tabBarActiveTintColor: Brand.saffron,
            tabBarIcon: ({ size }) => <TabIcon symbol="👤" size={size} />,
          }}
        />
        {/* Hide the stock detail screen from the tab bar */}
        <Tabs.Screen name="stock/[code]" options={{ href: null }} />
        <Tabs.Screen name="register" options={{ href: null }} />
      </Tabs>
    </LogoutContext.Provider>
  );
}
