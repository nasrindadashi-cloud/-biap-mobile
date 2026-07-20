import {
  Tabs,
  TabList,
  TabTrigger,
  TabSlot,
  TabTriggerSlotProps,
  TabListProps,
} from 'expo-router/ui';
import { Pressable, useColorScheme, View, StyleSheet, Text } from 'react-native';

import { Colors, Brand, Fonts, MaxContentWidth, Spacing } from '@/constants/theme';

export default function AppTabs() {
  return (
    <Tabs>
      <TabSlot style={{ height: '100%' }} />
      <TabList asChild>
        <CustomTabList>
          <TabTrigger name="stock" href="/" asChild>
            <TabButton accent={Brand.stockGreen}>بورس</TabButton>
          </TabTrigger>
          <TabTrigger name="bizdev" href="/bizdev" asChild>
            <TabButton accent={Brand.bizBlue}>کسب‌وکار</TabButton>
          </TabTrigger>
          <TabTrigger name="data" href="/data" asChild>
            <TabButton accent={Brand.dataViolet}>داده</TabButton>
          </TabTrigger>
        </CustomTabList>
      </TabList>
    </Tabs>
  );
}

type TabButtonProps = TabTriggerSlotProps & { accent?: string; children?: React.ReactNode };

export function TabButton({ children, isFocused, accent, ...props }: TabButtonProps) {
    const scheme = useColorScheme() ?? 'dark';
  const colors = Colors[scheme ?? 'dark'];

  return (
    <Pressable {...props} style={({ pressed }) => [pressed && styles.pressed]}>
      <View
        style={[
          styles.tabButtonView,
          {
            backgroundColor: isFocused ? colors.backgroundSelected : 'transparent',
            borderBottomWidth: 2,
            borderBottomColor: isFocused ? (accent ?? Brand.saffron) : 'transparent',
          },
        ]}
      >
        <Text
          style={[
            styles.tabLabel,
            { color: isFocused ? (accent ?? colors.text) : colors.textSecondary },
          ]}
        >
          {children}
        </Text>
      </View>
    </Pressable>
  );
}

export function CustomTabList(props: TabListProps) {
    const scheme = useColorScheme() ?? 'dark';
  const colors = Colors[scheme ?? 'dark'];

  return (
    <View style={[styles.tabListContainer, { backgroundColor: colors.background, borderTopColor: colors.backgroundElement }]}>
      <View style={[styles.innerContainer, { maxWidth: MaxContentWidth }]}>
        <Text style={[styles.brandText, { color: Brand.saffron }]}>BIAP</Text>
        <View style={styles.tabs}>{props.children}</View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  tabListContainer: {
    position: 'absolute',
    bottom: 0,
    width: '100%',
    borderTopWidth: 1,
    alignItems: 'center',
  },
  innerContainer: {
    width: '100%',
    flexDirection: 'row-reverse',
    alignItems: 'center',
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.one,
    gap: Spacing.two,
  },
  brandText: {
    fontFamily: Fonts.sans,
    fontSize: 16,
    fontWeight: '900',
    marginLeft: 'auto',
  },
  tabs: {
    flexDirection: 'row-reverse',
    gap: Spacing.one,
  },
  pressed: { opacity: 0.7 },
  tabButtonView: {
    paddingVertical: Spacing.two,
    paddingHorizontal: Spacing.three,
  },
  tabLabel: {
    fontFamily: Fonts.sans,
    fontSize: 14,
  },
});
