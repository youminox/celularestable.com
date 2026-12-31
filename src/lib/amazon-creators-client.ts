import { AMAZON_TAG_ES } from "./site";

export const AMAZON_PRODUCTS_ENDPOINT =
  "https://ehwjvuhbimqakvzqbvvg.supabase.co/functions/v1/amazon-products";

const ASIN_RE = /^[A-Z0-9]{10}$/;
const LIVE_CACHE_TTL_MS = 10 * 60 * 1000;
const FALLBACK_CACHE_TTL_MS = 2 * 60 * 1000;

export interface AmazonLiveItem {
  asin: string;
  country: string;
  partner_tag: string;
  marketplace: string;
  title: string | null;
  detail_page_url: string | null;
  image_large_url: string | null;
  image_medium_url: string | null;
  price_amount: number | null;
  price_currency: string | null;
  price_display: string | null;
  savings_amount: number | null;
  savings_percentage: number | null;
  list_price_display: string | null;
  availability_type: string | null;
  availability_message: string | null;
  is_buy_box_winner: boolean | null;
  merchant_name: string | null;
  in_stock: boolean;
  is_out_of_stock: boolean;
  fetched_at: string;
  expires_at?: string;
}

export interface AmazonVariation {
  asin: string;
  title: string | null;
  label: string;
  attributes: Record<string, string>;
  detail_page_url: string;
  image_url: string | null;
  price_amount: number | null;
  price_display: string | null;
  savings_percentage: number | null;
  list_price_display: string | null;
  in_stock: boolean;
  is_out_of_stock: boolean;
}

export interface AmazonBundleRequest {
  asins?: string[];
  searchQueries?: string[];
  variationAsin?: string;
}

export interface AmazonBundleResponse {
  ok: boolean;
  action: "bundle";
  country: "ES";
  partner_tag: string;
  live: boolean;
  reason?: string;
  items: Record<string, AmazonLiveItem>;
  searches: Record<string, AmazonLiveItem[]>;
  dimensions: string[];
  variations: AmazonVariation[];
}

export interface AmazonVariationsResponse {
  ok: boolean;
  action: "variations";
  country: "ES";
  partner_tag: string;
  asin: string;
  live: boolean;
  reason?: string;
  dimensions: string[];
  variations: AmazonVariation[];
}

export interface AmazonSearchResponse {
  ok: boolean;
  action: "search";
  country: "ES";
  partner_tag: string;
  live: boolean;
  reason?: string;
  results: AmazonLiveItem[];
}

interface CacheEntry<T> {
  value: T;
  expiresAt: number;
}

const bundleCache = new Map<string, CacheEntry<AmazonBundleResponse>>();
const bundleInflight = new Map<string, Promise<AmazonBundleResponse>>();

const variationsCache = new Map<string, CacheEntry<AmazonVariationsResponse>>();
const variationsInflight = new Map<string, Promise<AmazonVariationsResponse>>();

const searchCache = new Map<string, CacheEntry<AmazonSearchResponse>>();
const searchInflight = new Map<string, Promise<AmazonSearchResponse>>();

function cleanAsins(asins?: string[]): string[] {
  if (!Array.isArray(asins)) return [];
  return Array.from(
    new Set(
      asins
        .map((a) => String(a || "").trim().toUpperCase())
        .filter((a) => ASIN_RE.test(a))
    )
  )
    .sort()
    .slice(0, 10);
}

function cleanQueries(queries?: string[]): string[] {
  if (!Array.isArray(queries)) return [];
  const seen = new Set<string>();
  const out: string[] = [];
  for (const raw of queries) {
    const q = String(raw || "").trim().slice(0, 140);
    if (!q) continue;
    const key = q.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(q);
    if (out.length >= 6) break;
  }
  return out;
}

function cleanAsin(asin?: string): string {
  const clean = String(asin || "").trim().toUpperCase();
  return ASIN_RE.test(clean) ? clean : "";
}

function emptyBundle(reason?: string): AmazonBundleResponse {
  return {
    ok: false,
    action: "bundle",
    country: "ES",
    partner_tag: AMAZON_TAG_ES,
    live: false,
    reason,
    items: {},
    searches: {},
    dimensions: [],
    variations: [],
  };
}

export async function fetchAmazonBundle(
  req: AmazonBundleRequest
): Promise<AmazonBundleResponse> {
  const asins = cleanAsins(req.asins);
  const searchQueries = cleanQueries(req.searchQueries);
  const variationAsin = cleanAsin(req.variationAsin);

  if (asins.length === 0 && searchQueries.length === 0 && !variationAsin) {
    return emptyBundle("empty_request");
  }

  const cacheKey = JSON.stringify({
    asins,
    searchQueries,
    variationAsin,
    tag: AMAZON_TAG_ES,
  });

  const now = Date.now();
  const cached = bundleCache.get(cacheKey);
  if (cached && cached.expiresAt > now) {
    return cached.value;
  }

  const pending = bundleInflight.get(cacheKey);
  if (pending) return pending;

  const promise = (async (): Promise<AmazonBundleResponse> => {
    try {
      const res = await fetch(AMAZON_PRODUCTS_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "bundle",
          country: "ES",
          partner_tag: AMAZON_TAG_ES,
          asins,
          search_queries: searchQueries,
          variation_asin: variationAsin || undefined,
        }),
      });
      if (!res.ok) {
        const fallback = emptyBundle(`http_${res.status}`);
        bundleCache.set(cacheKey, {
          value: fallback,
          expiresAt: Date.now() + FALLBACK_CACHE_TTL_MS,
        });
        return fallback;
      }
      const data = (await res.json()) as Partial<AmazonBundleResponse>;
      const normalized: AmazonBundleResponse = {
        ok: Boolean(data.ok),
        action: "bundle",
        country: "ES",
        partner_tag: data.partner_tag || AMAZON_TAG_ES,
        live: Boolean(data.live),
        reason: data.reason,
        items: data.items && typeof data.items === "object" ? data.items : {},
        searches:
          data.searches && typeof data.searches === "object" ? data.searches : {},
        dimensions: Array.isArray(data.dimensions) ? data.dimensions : [],
        variations: Array.isArray(data.variations) ? data.variations : [],
      };

      const ttl = normalized.live ? LIVE_CACHE_TTL_MS : FALLBACK_CACHE_TTL_MS;
      bundleCache.set(cacheKey, {
        value: normalized,
        expiresAt: Date.now() + ttl,
      });

      if (variationAsin && normalized.variations.length > 0) {
        variationsCache.set(variationAsin, {
          value: {
            ok: true,
            action: "variations",
            country: "ES",
            partner_tag: normalized.partner_tag,
            asin: variationAsin,
            live: true,
            dimensions: normalized.dimensions,
            variations: normalized.variations,
          },
          expiresAt: Date.now() + LIVE_CACHE_TTL_MS,
        });
      }

      return normalized;
    } catch {
      const fallback = emptyBundle("network_error");
      bundleCache.set(cacheKey, {
        value: fallback,
        expiresAt: Date.now() + FALLBACK_CACHE_TTL_MS,
      });
      return fallback;
    } finally {
      bundleInflight.delete(cacheKey);
    }
  })();

  bundleInflight.set(cacheKey, promise);
  return promise;
}

export async function fetchAmazonVariations(
  rawAsin: string
): Promise<AmazonVariationsResponse> {
  const asin = cleanAsin(rawAsin);
  const empty: AmazonVariationsResponse = {
    ok: false,
    action: "variations",
    country: "ES",
    partner_tag: AMAZON_TAG_ES,
    asin,
    live: false,
    dimensions: [],
    variations: [],
  };
  if (!asin) return empty;

  const now = Date.now();
  const cached = variationsCache.get(asin);
  if (cached && cached.expiresAt > now) return cached.value;

  const pending = variationsInflight.get(asin);
  if (pending) return pending;

  const promise = (async (): Promise<AmazonVariationsResponse> => {
    try {
      const res = await fetch(AMAZON_PRODUCTS_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "variations",
          country: "ES",
          partner_tag: AMAZON_TAG_ES,
          asin,
        }),
      });
      if (!res.ok) {
        const fail = { ...empty, reason: `http_${res.status}` };
        variationsCache.set(asin, {
          value: fail,
          expiresAt: Date.now() + FALLBACK_CACHE_TTL_MS,
        });
        return fail;
      }
      const data = (await res.json()) as Partial<AmazonVariationsResponse>;
      const normalized: AmazonVariationsResponse = {
        ok: Boolean(data.ok),
        action: "variations",
        country: "ES",
        partner_tag: data.partner_tag || AMAZON_TAG_ES,
        asin,
        live: Boolean(data.live) && Array.isArray(data.variations) && data.variations.length > 0,
        reason: data.reason,
        dimensions: Array.isArray(data.dimensions) ? data.dimensions : [],
        variations: Array.isArray(data.variations) ? data.variations : [],
      };
      variationsCache.set(asin, {
        value: normalized,
        expiresAt:
          Date.now() + (normalized.live ? LIVE_CACHE_TTL_MS : FALLBACK_CACHE_TTL_MS),
      });
      return normalized;
    } catch {
      const fail = { ...empty, reason: "network_error" };
      variationsCache.set(asin, {
        value: fail,
        expiresAt: Date.now() + FALLBACK_CACHE_TTL_MS,
      });
      return fail;
    } finally {
      variationsInflight.delete(asin);
    }
  })();

  variationsInflight.set(asin, promise);
  return promise;
}

export async function fetchAmazonSearch(
  keywords: string,
  limit = 3
): Promise<AmazonSearchResponse> {
  const cleanKeywords = String(keywords || "").trim().slice(0, 140);
  const empty: AmazonSearchResponse = {
    ok: false,
    action: "search",
    country: "ES",
    partner_tag: AMAZON_TAG_ES,
    live: false,
    results: [],
  };
  if (!cleanKeywords) return empty;

  const key = `${cleanKeywords.toLowerCase()}:${limit}`;
  const now = Date.now();
  const cached = searchCache.get(key);
  if (cached && cached.expiresAt > now) return cached.value;

  const pending = searchInflight.get(key);
  if (pending) return pending;

  const promise = (async (): Promise<AmazonSearchResponse> => {
    try {
      const res = await fetch(AMAZON_PRODUCTS_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "search",
          country: "ES",
          partner_tag: AMAZON_TAG_ES,
          keywords: cleanKeywords,
          limit,
        }),
      });
      if (!res.ok) {
        const fail = { ...empty, reason: `http_${res.status}` };
        searchCache.set(key, {
          value: fail,
          expiresAt: Date.now() + FALLBACK_CACHE_TTL_MS,
        });
        return fail;
      }
      const data = (await res.json()) as Partial<AmazonSearchResponse>;
      const normalized: AmazonSearchResponse = {
        ok: Boolean(data.ok),
        action: "search",
        country: "ES",
        partner_tag: data.partner_tag || AMAZON_TAG_ES,
        live: Boolean(data.live) && Array.isArray(data.results) && data.results.length > 0,
        reason: data.reason,
        results: Array.isArray(data.results) ? data.results : [],
      };
      searchCache.set(key, {
        value: normalized,
        expiresAt:
          Date.now() + (normalized.live ? LIVE_CACHE_TTL_MS : FALLBACK_CACHE_TTL_MS),
      });
      return normalized;
    } catch {
      const fail = { ...empty, reason: "network_error" };
      searchCache.set(key, {
        value: fail,
        expiresAt: Date.now() + FALLBACK_CACHE_TTL_MS,
      });
      return fail;
    } finally {
      searchInflight.delete(key);
    }
  })();

  searchInflight.set(key, promise);
  return promise;
}

export function formatAmazonFetchedAt(iso?: string | null): string {
  if (!iso) return "";
  try {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return "";
    return new Intl.DateTimeFormat("es-ES", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(d);
  } catch {
    return "";
  }
}
