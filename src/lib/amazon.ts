import { AMAZON_TAG_ES, AMAZON_TAG_US } from "./site";

export type AmazonStoreRegion = "ES" | "US";

export interface ProductRecommendation {
  name: string;
  badge?: string;
  queryES?: string;
  queryUS?: string;
  query?: string;
  specs?: Record<string, string>;
  idealFor?: string;
  summary?: string;
  pros?: string[];
  cons?: string[];
}

export function detectUserAmazonRegion(): AmazonStoreRegion {
  if (typeof window === "undefined") return "US";
  try {
    const saved = window.localStorage.getItem("ce_amazon_region");
    if (saved === "ES" || saved === "US") return saved;
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || "";
    const lang = (navigator.language || "").toLowerCase();
    if (tz.startsWith("Europe/") || lang === "es-es") return "ES";
    return "US";
  } catch {
    return "US";
  }
}

export function saveUserAmazonRegion(region: AmazonStoreRegion) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem("ce_amazon_region", region);
  } catch {
    // ignore
  }
}

export function buildAmazonSearchUrl(
  product: Pick<ProductRecommendation, "name" | "query" | "queryES" | "queryUS">,
  region: AmazonStoreRegion
): string {
  const q =
    region === "ES"
      ? product.queryES || product.query || product.name
      : product.queryUS || product.query || product.name;
  const host = region === "ES" ? "https://www.amazon.es" : "https://www.amazon.com";
  const tag = region === "ES" ? AMAZON_TAG_ES : AMAZON_TAG_US;
  return `${host}/s?k=${encodeURIComponent(q)}&tag=${tag}`;
}
