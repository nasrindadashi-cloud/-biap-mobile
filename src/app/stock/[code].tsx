import { useCallback, useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  useColorScheme,
  SafeAreaView,
  RefreshControl,
  ActivityIndicator,
} from 'react-native';
import { useLocalSearchParams, router } from 'expo-router';
import { Colors, Brand, Fonts, Spacing, BottomTabInset, ThemeColors } from '@/constants/theme';
import {
  ApiError,
  fetchKiashaRecommendation,
  fetchWatchlist,
  formatPrice,
  KiashaRecommendation,
  parsePct,
  StockItem,
} from '@/lib/api';
import { StockRowSkeleton } from '@/components/skeleton';

function BackButton({ colors }: { colors: ThemeColors }) {
  return (
    <Pressable
      onPress={() => router.back()}
      style={({ pressed }) => [
        backStyles.btn,
        { backgroundColor: colors.backgroundElement, opacity: pressed ? 0.7 : 1 },
      ]}
    >
      <Text style={[backStyles.arrow, { color: colors.text }]}>←</Text>
      <Text style={[backStyles.label, { color: colors.text }]}>بازگشت</Text>
    </Pressable>
  );
}
const backStyles = StyleSheet.create({
  btn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two,
    borderRadius: Spacing.two,
    alignSelf: 'flex-end',
  },
  arrow: { fontSize: 18 },
  label: { fontFamily: Fonts.sans, fontSize: 14 },
});

function PriceCard({ item, colors }: { item: StockItem; colors: ThemeColors }) {
  const pct = parsePct(item.changePercent);
  const up = pct >= 0;
  const accent = up ? Brand.stockGreen : '#E5484D';
  const diff = (item.closingPrice ?? 0) - (item.yesterdayPrice ?? 0);

  return (
    <View style={[cardStyles.wrap, { backgroundColor: colors.backgroundElement }]}>
      <Text style={[cardStyles.name, { color: colors.text }]}>{item.name}</Text>
      <Text style={[cardStyles.code, { color: colors.textSecondary }]}>{item.code}</Text>

      <View style={cardStyles.priceRow}>
        <Text style={[cardStyles.price, { color: colors.text }]}>{formatPrice(item.closingPrice)}</Text>
        <Text style={[cardStyles.unit, { color: colors.textSecondary }]}>ریال</Text>
      </View>

      <View style={[cardStyles.badge, { backgroundColor: up ? '#1a3d2b' : '#3d1a1a' }]}>
        <Text style={[cardStyles.pct, { color: accent }]}>
          {up ? '▲' : '▼'} {Math.abs(pct).toFixed(2)}٪
        </Text>
        <Text style={[cardStyles.diffText, { color: accent }]}>
          ({diff >= 0 ? '+' : ''}{formatPrice(diff)} ریال)
        </Text>
      </View>
    </View>
  );
}
const cardStyles = StyleSheet.create({
  wrap: { borderRadius: Spacing.three, padding: Spacing.four, alignItems: 'flex-end', gap: Spacing.two },
  name: { fontSize: 24, fontFamily: Fonts.sans },
  code: { fontSize: 12, fontFamily: Fonts.mono },
  priceRow: { flexDirection: 'row-reverse', alignItems: 'baseline', gap: 6 },
  price: { fontSize: 32, fontFamily: Fonts.mono, fontWeight: '700' },
  unit: { fontSize: 14, fontFamily: Fonts.sans },
  badge: { flexDirection: 'row-reverse', gap: Spacing.two, paddingHorizontal: Spacing.three, paddingVertical: Spacing.one, borderRadius: Spacing.five },
  pct: { fontSize: 16, fontFamily: Fonts.mono, fontWeight: '700' },
  diffText: { fontSize: 14, fontFamily: Fonts.mono },
});

function InfoRow({ label, value, accent, colors }: { label: string; value: string; accent?: string; colors: ThemeColors }) {
  return (
    <View style={[infoStyles.row, { borderBottomColor: colors.backgroundSelected }]}>
      <Text style={[infoStyles.val, { color: accent ?? colors.text }]}>{value}</Text>
      <Text style={[infoStyles.lbl, { color: colors.textSecondary }]}>{label}</Text>
    </View>
  );
}
const infoStyles = StyleSheet.create({
  row: {
    flexDirection: 'row-reverse',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: Spacing.three,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  lbl: { fontFamily: Fonts.sans, fontSize: 14 },
  val: { fontFamily: Fonts.mono, fontSize: 15, fontWeight: '700' },
});

function MiniBarChart({ item, colors }: { item: StockItem; colors: ThemeColors }) {
  const prices = [
    { label: 'دیروز', value: item.yesterdayPrice ?? 0 },
    { label: 'پایانی', value: item.closingPrice ?? 0 },
    { label: 'آخرین', value: item.lastPrice ?? 0 },
  ];
  const max = Math.max(...prices.map((p) => p.value));
  const pct = parsePct(item.changePercent);
  const up = pct >= 0;

  return (
    <View style={[chartStyles.wrap, { backgroundColor: colors.backgroundElement }]}>
      <Text style={[chartStyles.title, { color: colors.text }]}>مقایسه قیمت</Text>
      <View style={chartStyles.bars}>
        {prices.map((p) => (
          <View key={p.label} style={chartStyles.col}>
            <Text style={[chartStyles.val, { color: colors.textSecondary }]}>
              {(p.value / 1000).toFixed(0)}K
            </Text>
            <View style={chartStyles.track}>
              <View
                style={[
                  chartStyles.bar,
                  {
                    height: `${max > 0 ? (p.value / max) * 100 : 4}%`,
                    backgroundColor: p.label === 'دیروز'
                      ? colors.textSecondary
                      : up ? Brand.stockGreen : '#E5484D',
                  },
                ]}
              />
            </View>
            <Text style={[chartStyles.lbl, { color: colors.text }]}>{p.label}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}
const chartStyles = StyleSheet.create({
  wrap: { borderRadius: Spacing.two, padding: Spacing.three, marginTop: Spacing.three },
  title: { fontFamily: Fonts.sans, fontSize: 15, textAlign: 'right', marginBottom: Spacing.three },
  bars: { flexDirection: 'row-reverse', alignItems: 'flex-end', height: 120, gap: Spacing.three },
  col: { flex: 1, alignItems: 'center', height: '100%' },
  track: { flex: 1, width: '100%', justifyContent: 'flex-end', alignItems: 'center' },
  bar: { width: '60%', borderRadius: 4, minHeight: 4 },
  val: { fontFamily: Fonts.mono, fontSize: 10, marginBottom: 4 },
  lbl: { fontFamily: Fonts.sans, fontSize: 12, marginTop: 6 },
});

const agentNames: Record<string, string> = {
  fundamental: 'بنیادی',
  risk: 'ریسک',
  forecast: 'پیش‌بینی',
  comparison: 'مقایسه',
};

function callLabel(call: string): string {
  const normalized = call.toLowerCase();
  if (normalized.includes('buy')) return 'خرید';
  if (normalized.includes('sell')) return 'فروش';
  if (normalized.includes('hold')) return 'نگهداری';
  return call;
}

function RecommendationCard({ recommendation, colors }: { recommendation: KiashaRecommendation; colors: ThemeColors }) {
  const positive = recommendation.score > 0.08;
  const negative = recommendation.score < -0.08;
  const accent = positive ? Brand.stockGreen : negative ? '#E5484D' : colors.textSecondary;

  return (
    <View style={[recStyles.wrap, { backgroundColor: colors.backgroundElement }]}>
      <View style={recStyles.headingRow}>
        <View style={[recStyles.callBadge, { borderColor: accent }]}>
          <Text style={[recStyles.callText, { color: accent }]}>{callLabel(recommendation.call)}</Text>
        </View>
        <View style={recStyles.titleWrap}>
          <Text style={[recStyles.title, { color: colors.text }]}>تحلیل کیا‌شا</Text>
          <Text style={[recStyles.sub, { color: colors.textSecondary }]}>داده واقعی · {recommendation.dataSource}</Text>
        </View>
      </View>

      <View style={[recStyles.scoreRow, { borderBottomColor: colors.backgroundSelected }]}>
        <Text style={[recStyles.score, { color: accent }]}>{recommendation.score.toFixed(3)}</Text>
        <Text style={[recStyles.scoreLabel, { color: colors.textSecondary }]}>امتیاز نهایی</Text>
      </View>

      {recommendation.breakdown.map((agent) => (
        <View key={agent.agent} style={[recStyles.agentRow, { borderBottomColor: colors.backgroundSelected }]}>
          <View style={recStyles.agentTextWrap}>
            <Text style={[recStyles.agentName, { color: colors.text }]}>
              {agentNames[agent.agent] ?? agent.agent}
            </Text>
            <Text style={[recStyles.reason, { color: colors.textSecondary }]}>{agent.reasoning}</Text>
          </View>
          <View style={recStyles.agentMeta}>
            <Text style={[recStyles.vote, { color: agent.vote > 0 ? Brand.stockGreen : agent.vote < 0 ? '#E5484D' : colors.textSecondary }]}>
              {agent.vote > 0 ? '+' : ''}{agent.vote.toFixed(2)}
            </Text>
            <Text style={[recStyles.conf, { color: colors.textSecondary }]}>{Math.round(agent.confidence * 100)}٪</Text>
          </View>
        </View>
      ))}

      {recommendation.codalFundamentals && (
        <View style={recStyles.fundamentals}>
          <Text style={[recStyles.sectionTitle, { color: colors.text }]}>بنیادی از کدال</Text>
          {typeof recommendation.codalFundamentals.revenue_yoy_pct === 'number' && (
            <Text style={[recStyles.fact, { color: colors.textSecondary }]}>رشد درآمد سالانه: {recommendation.codalFundamentals.revenue_yoy_pct.toFixed(1)}٪</Text>
          )}
          {typeof recommendation.codalFundamentals.net_margin_pct === 'number' && (
            <Text style={[recStyles.fact, { color: colors.textSecondary }]}>حاشیه سود خالص: {recommendation.codalFundamentals.net_margin_pct.toFixed(1)}٪</Text>
          )}
          {!!recommendation.codalFundamentals.report_title && (
            <Text style={[recStyles.report, { color: colors.textSecondary }]} numberOfLines={2}>
              {recommendation.codalFundamentals.report_title}
            </Text>
          )}
        </View>
      )}
    </View>
  );
}

const recStyles = StyleSheet.create({
  wrap: { borderRadius: Spacing.three, padding: Spacing.three, marginTop: Spacing.three },
  headingRow: { flexDirection: 'row-reverse', justifyContent: 'space-between', alignItems: 'center', gap: Spacing.two },
  titleWrap: { alignItems: 'flex-end', flex: 1 },
  title: { fontFamily: Fonts.sans, fontSize: 18, fontWeight: '700' },
  sub: { fontFamily: Fonts.sans, fontSize: 11, marginTop: 2 },
  callBadge: { borderWidth: 1, borderRadius: Spacing.five, paddingHorizontal: Spacing.three, paddingVertical: Spacing.one },
  callText: { fontFamily: Fonts.sans, fontSize: 14, fontWeight: '700' },
  scoreRow: { flexDirection: 'row-reverse', justifyContent: 'space-between', alignItems: 'center', paddingVertical: Spacing.three, borderBottomWidth: StyleSheet.hairlineWidth },
  score: { fontFamily: Fonts.mono, fontSize: 19, fontWeight: '700' },
  scoreLabel: { fontFamily: Fonts.sans, fontSize: 13 },
  agentRow: { flexDirection: 'row-reverse', justifyContent: 'space-between', paddingVertical: Spacing.three, gap: Spacing.two, borderBottomWidth: StyleSheet.hairlineWidth },
  agentTextWrap: { flex: 1, alignItems: 'flex-end' },
  agentName: { fontFamily: Fonts.sans, fontSize: 14, fontWeight: '700' },
  reason: { fontFamily: Fonts.sans, fontSize: 12, textAlign: 'right', marginTop: 3, lineHeight: 18 },
  agentMeta: { alignItems: 'flex-start', justifyContent: 'center', minWidth: 50 },
  vote: { fontFamily: Fonts.mono, fontSize: 14, fontWeight: '700' },
  conf: { fontFamily: Fonts.mono, fontSize: 11, marginTop: 3 },
  fundamentals: { paddingTop: Spacing.three, alignItems: 'flex-end', gap: 4 },
  sectionTitle: { fontFamily: Fonts.sans, fontSize: 14, fontWeight: '700', marginBottom: 2 },
  fact: { fontFamily: Fonts.sans, fontSize: 12 },
  report: { fontFamily: Fonts.sans, fontSize: 11, textAlign: 'right', lineHeight: 17, marginTop: 4 },
});

export default function StockDetailScreen() {
  const { code } = useLocalSearchParams<{ code: string }>();
  const scheme = useColorScheme() ?? 'dark';
  const colors = Colors[scheme];

  const [item, setItem] = useState<StockItem | null>(null);
  const [recommendation, setRecommendation] = useState<KiashaRecommendation | null>(null);
  const [recommendationLoading, setRecommendationLoading] = useState(true);
  const [recommendationError, setRecommendationError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    if (!code) return;

    const [watchlistResult, recommendationResult] = await Promise.allSettled([
      fetchWatchlist(),
      fetchKiashaRecommendation(code),
    ]);

    if (watchlistResult.status === 'fulfilled') {
      const found = watchlistResult.value.find((s) => s.code === code) ?? null;
      setItem(found);
      setNotFound(found === null && recommendationResult.status !== 'fulfilled');
    }

    if (recommendationResult.status === 'fulfilled') {
      setRecommendation(recommendationResult.value);
      setRecommendationError(null);
      setNotFound(false);
    } else {
      const error = recommendationResult.reason;
      if (error instanceof ApiError && error.status === 503) {
        setRecommendationError('کیاشا در حال آماده‌سازی داده‌هاست؛ چند لحظه دیگر دوباره تلاش کنید.');
      } else {
        setRecommendationError('تحلیل کیا‌شا فعلاً در دسترس نیست.');
      }
    }

    setRecommendationLoading(false);
    setLoading(false);
    setRefreshing(false);
  }, [code]);

  useEffect(() => {
    load();
    const interval = setInterval(load, 30_000);
    return () => clearInterval(interval);
  }, [load]);

  const pct = item ? parsePct(item.changePercent) : 0;
  const up = pct >= 0;
  const accent = up ? Brand.stockGreen : '#E5484D';

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]}>
      <ScrollView
        contentContainerStyle={[styles.content, { paddingBottom: BottomTabInset + Spacing.four }]}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); load(); }} tintColor={Brand.stockGreen} />
        }
      >
        <View style={styles.header}>
          <BackButton colors={colors} />
          <Text style={[styles.headerLabel, { color: colors.textSecondary }]}>جزئیات نماد</Text>
        </View>

        {loading ? (
          <View style={{ paddingTop: Spacing.two }}>
            {[1, 2, 3].map((i) => <StockRowSkeleton key={i} />)}
          </View>
        ) : notFound ? (
          <View style={styles.center}>
            <Text style={[styles.notFoundTitle, { color: colors.text }]}>نماد یافت نشد</Text>
            <Text style={[styles.notFoundSub, { color: colors.textSecondary }]}>برای این نماد داده قابل اتکا پیدا نشد.</Text>
            <Pressable onPress={() => router.back()} style={[styles.notFoundBtn, { backgroundColor: colors.backgroundElement }]}>
              <Text style={[styles.notFoundBtnText, { color: colors.text }]}>← بازگشت</Text>
            </Pressable>
          </View>
        ) : (
          <>
            {item && <PriceCard item={item} colors={colors} />}

            {recommendationLoading ? (
              <View style={[styles.recLoading, { backgroundColor: colors.backgroundElement }]}>
                <ActivityIndicator color={Brand.stockGreen} />
                <Text style={[styles.recLoadingText, { color: colors.textSecondary }]}>در حال دریافت تحلیل کیا‌شا…</Text>
              </View>
            ) : recommendation ? (
              <RecommendationCard recommendation={recommendation} colors={colors} />
            ) : recommendationError ? (
              <View style={[styles.recError, { backgroundColor: colors.backgroundElement }]}>
                <Text style={[styles.recErrorText, { color: colors.textSecondary }]}>{recommendationError}</Text>
                <Pressable onPress={() => { setRecommendationLoading(true); load(); }}>
                  <Text style={[styles.retry, { color: Brand.stockGreen }]}>تلاش دوباره</Text>
                </Pressable>
              </View>
            ) : null}

            {item && <MiniBarChart item={item} colors={colors} />}

            {item && (
              <View style={[styles.table, { backgroundColor: colors.backgroundElement }]}>
                <Text style={[styles.tableTitle, { color: colors.text }]}>اطلاعات بازار</Text>
                <InfoRow label="قیمت پایانی" value={`${formatPrice(item.closingPrice)} ریال`} accent={colors.text} colors={colors} />
                <InfoRow label="آخرین قیمت" value={`${formatPrice(item.lastPrice)} ریال`} accent={colors.text} colors={colors} />
                <InfoRow label="قیمت دیروز" value={`${formatPrice(item.yesterdayPrice)} ریال`} colors={colors} />
                <InfoRow label="تغییر" value={`${item.change ?? 0}`} colors={colors} />
                <InfoRow label="درصد تغییر" value={`${up ? '▲' : '▼'} ${Math.abs(pct).toFixed(2)}٪`} accent={accent} colors={colors} />
                <InfoRow label="کد نماد" value={item.code} colors={colors} />
              </View>
            )}

            <Text style={[styles.disclaimer, { color: colors.textSecondary }]}>
              تحلیل کیا‌شا بر پایه داده واقعی TSETMC و CODAL است و توصیه قطعی سرمایه‌گذاری نیست.
            </Text>
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  content: { paddingHorizontal: Spacing.three },
  header: { flexDirection: 'row-reverse', alignItems: 'center', justifyContent: 'space-between', paddingVertical: Spacing.three },
  headerLabel: { fontFamily: Fonts.sans, fontSize: 13 },
  center: { alignItems: 'center', marginTop: Spacing.six, gap: Spacing.two },
  notFoundTitle: { fontFamily: Fonts.sans, fontSize: 20 },
  notFoundSub: { fontFamily: Fonts.sans, fontSize: 14, textAlign: 'center', paddingHorizontal: Spacing.four },
  notFoundBtn: { marginTop: Spacing.three, paddingHorizontal: Spacing.four, paddingVertical: Spacing.two, borderRadius: Spacing.two },
  notFoundBtnText: { fontFamily: Fonts.sans, fontSize: 15 },
  recLoading: { marginTop: Spacing.three, borderRadius: Spacing.three, padding: Spacing.four, alignItems: 'center', gap: Spacing.two },
  recLoadingText: { fontFamily: Fonts.sans, fontSize: 13 },
  recError: { marginTop: Spacing.three, borderRadius: Spacing.three, padding: Spacing.three, alignItems: 'center', gap: Spacing.two },
  recErrorText: { fontFamily: Fonts.sans, fontSize: 13, textAlign: 'center', lineHeight: 20 },
  retry: { fontFamily: Fonts.sans, fontSize: 13, fontWeight: '700' },
  table: { borderRadius: Spacing.two, padding: Spacing.three, marginTop: Spacing.three },
  tableTitle: { fontFamily: Fonts.sans, fontSize: 15, textAlign: 'right', marginBottom: Spacing.two },
  disclaimer: { fontFamily: Fonts.sans, fontSize: 11, textAlign: 'center', marginTop: Spacing.three, lineHeight: 18 },
});
