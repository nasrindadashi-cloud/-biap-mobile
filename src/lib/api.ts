import AsyncStorage from '@react-native-async-storage/async-storage';

export const API_BASE = 'https://biap.dadashi.no/api';
export const KIASHA_API_BASE = process.env.EXPO_PUBLIC_KIASHA_API_BASE || API_BASE;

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

export type KiashaAgentBreakdown = {
  agent: string;
  vote: number;
  confidence: number;
  trust_score?: number;
  maturity?: string;
  weight_pre_norm?: number;
  weight_normalized?: number;
  reasoning: string;
};

export type KiashaRecommendation = {
  code: string;
  name?: string | null;
  call: string;
  score: number;
  generatedAt: string;
  dataSource: 'live' | 'codal' | 'mock' | string;
  dataAvailability?: {
    codal?: boolean;
    codal_metadata?: boolean;
    market_extended?: boolean;
  };
  codalMetadata?: Record<string, unknown> | null;
  codalFundamentals?: {
    symbol?: string;
    revenue_yoy_pct?: number | null;
    net_margin_pct?: number | null;
    net_margin_prev_pct?: number | null;
    audit_opinion?: string | null;
    related_party_flags?: number | null;
    report_title?: string | null;
    report_scope?: string | null;
  } | null;
  livePrice?: {
    lastPrice?: number | null;
    closingPrice?: number | null;
    yesterdayPrice?: number | null;
    changePercent?: number | null;
  } | null;
  breakdown: KiashaAgentBreakdown[];
};

export class ApiError extends Error {
  status?: number;

  constructor(message: string, status?: number) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

async function getHeaders(): Promise<Record<string, string>> {
  const token = await AsyncStorage.getItem('accessToken');
  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

async function fetchJson<T>(url: string, timeoutMs: number): Promise<T> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const headers = await getHeaders();
    const res = await fetch(url, { headers, signal: controller.signal });
    if (!res.ok) {
      let detail = `HTTP ${res.status}`;
      try {
        const body = await res.json();
        if (typeof body?.detail === 'string') detail = body.detail;
      } catch {
        // Response may be HTML/plain text from an upstream proxy.
      }
      throw new ApiError(detail, res.status);
    }
    return await res.json() as T;
  } finally {
    clearTimeout(timer);
  }
}

export async function fetchWatchlist(timeoutMs = 10_000): Promise<StockItem[]> {
  const json = await fetchJson<WatchlistResponse>(`${API_BASE}/stock/watchlist`, timeoutMs);
  return json.symbols ?? [];
}

export async function fetchKiashaRecommendation(
  code: string,
  timeoutMs = 15_000,
): Promise<KiashaRecommendation> {
  return fetchJson<KiashaRecommendation>(
    `${KIASHA_API_BASE}/stock/recommendation/${encodeURIComponent(code)}`,
    timeoutMs,
  );
}

export function formatPrice(n?: number): string {
  if (n === undefined || n === null) return '—';
  return n.toLocaleString('fa-IR');
}

export function parsePct(raw?: string | number): number {
  return Number(raw) || 0;
}
