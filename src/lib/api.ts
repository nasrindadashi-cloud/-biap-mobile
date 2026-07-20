import AsyncStorage from '@react-native-async-storage/async-storage';

export const API_BASE = 'https://biap.dadashi.no/api';

export type StockItem = {
  name: string;
  code: string;
  lastPrice?: number;
  closingPrice?: number;
  yesterdayPrice?: number;
  change?: number;
  changePercent?: string | number;
  error?: boolean;
};

export type WatchlistResponse = {
  symbols: StockItem[];
};

async function getHeaders(): Promise<Record<string, string>> {
  const token = await AsyncStorage.getItem('accessToken');
  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

export async function fetchWatchlist(): Promise<StockItem[]> {
  const headers = await getHeaders();
  const res = await fetch(`${API_BASE}/stock/watchlist`, { headers });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const json: WatchlistResponse = await res.json();
  return json.symbols ?? [];
}

export function formatPrice(n?: number): string {
  if (n === undefined || n === null) return '—';
  return n.toLocaleString('fa-IR');
}

export function parsePct(raw?: string | number): number {
  return Number(raw) || 0;
}
