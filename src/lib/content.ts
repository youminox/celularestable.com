import "server-only";
import fs from "node:fs";
import path from "node:path";
import type { ProductRecommendation } from "./amazon";

export interface Category {
  slug: string;
  name: string;
  shortName: string;
  icon: string;
  description: string;
  metaTitle: string;
  metaDescription: string;
  featured?: boolean;
}

export interface ArticleImage {
  src: string;
  alt: string;
  width: number;
  height: number;
}

export interface ArticleIndexEntry {
  file: string;
  source: "wp" | "new";
  type: "transactional" | "informational";
  slug: string;
  category: string;
  path: string;
  seoStatus: "indexed" | "vault";
  releaseAt: string;
  datePublished: string;
  dateModified: string;
  title: string;
  seoTitle: string;
  metaDescription: string;
  primaryKeyword: string;
  quickAnswer: string;
  image: ArticleImage | null;
  words: number;
  readTime: string;
}

export interface ArticleDoc extends ArticleIndexEntry {
  keyPoints: string[];
  toc: { id: string; text: string }[];
  comparison: { title?: string; columns: string[]; rows: string[][] } | null;
  products: ProductRecommendation[];
  html: string;
  faqs: { q: string; a: string }[];
}

const ROOT = process.cwd();
const DATA_DIR = path.join(ROOT, "data");

let cachedCategories: Category[] | null = null;
let cachedIndex: ArticleIndexEntry[] | null = null;
let cachedRelated: Record<string, string[]> | null = null;

function readJson<T>(rel: string, fallback: T): T {
  try {
    return JSON.parse(fs.readFileSync(path.join(DATA_DIR, rel), "utf8")) as T;
  } catch {
    return fallback;
  }
}

export function getTodayIso(): string {
  return new Date().toISOString().slice(0, 10);
}

/**
 * Evaluates dynamically per Vercel ISR cycle (revalidate = 86400) whether an article
 * is published & indexable. Supports VAULT_DRIP_DISABLED and VAULT_PAUSE_UNTIL.
 */
export function isArticlePublished(
  article: Pick<ArticleIndexEntry, "seoStatus" | "releaseAt">,
  todayIso: string = getTodayIso()
): boolean {
  const status = article.seoStatus ?? "indexed";
  if (status === "indexed") return true;
  if (status !== "vault" || !article.releaseAt) return false;
  if (process.env.VAULT_DRIP_DISABLED === "true") return false;
  const pauseUntil = (process.env.VAULT_PAUSE_UNTIL || "").trim();
  if (pauseUntil && todayIso < pauseUntil) return false;
  return todayIso >= article.releaseAt;
}

export function getCategories(): Category[] {
  if (!cachedCategories) {
    cachedCategories = readJson<Category[]>("categories.json", []);
  }
  return cachedCategories;
}

export function getCategoryBySlug(slug: string): Category | undefined {
  return getCategories().find((c) => c.slug === slug);
}

export function getCategoryMap(): Record<string, Category> {
  const map: Record<string, Category> = {};
  for (const c of getCategories()) map[c.slug] = c;
  return map;
}

export function getAllIndexEntries(): ArticleIndexEntry[] {
  if (!cachedIndex) {
    cachedIndex = readJson<ArticleIndexEntry[]>("articles-index.json", []);
  }
  return cachedIndex;
}

export function getPublishedArticles(todayIso: string = getTodayIso()): ArticleIndexEntry[] {
  return getAllIndexEntries().filter((a) => isArticlePublished(a, todayIso));
}

export function getPublishedByCategory(
  categorySlug: string,
  todayIso: string = getTodayIso()
): ArticleIndexEntry[] {
  return getPublishedArticles(todayIso)
    .filter((a) => a.category === categorySlug)
    .sort((a, b) => {
      if (Boolean(a.image) !== Boolean(b.image)) return a.image ? -1 : 1;
      if (a.source !== b.source) return a.source === "wp" ? -1 : 1;
      return b.dateModified.localeCompare(a.dateModified);
    });
}

export function getFeaturedImageArticles(todayIso: string = getTodayIso()): ArticleIndexEntry[] {
  return getPublishedArticles(todayIso).filter((a) => {
    if (!a.image?.src) return false;
    const abs = path.join(ROOT, "public", a.image.src.replace(/^\//, ""));
    return fs.existsSync(abs);
  });
}

export function getArticleDoc(categorySlug: string, slug: string): ArticleDoc | null {
  const entry = getAllIndexEntries().find((a) => a.category === categorySlug && a.slug === slug);
  if (!entry) return null;
  try {
    const abs = path.join(ROOT, entry.file);
    return JSON.parse(fs.readFileSync(abs, "utf8")) as ArticleDoc;
  } catch {
    return null;
  }
}

export function getSynchronizedRelated(
  doc: Pick<ArticleIndexEntry, "path" | "category" | "seoStatus" | "releaseAt">,
  limit = 6,
  todayIso: string = getTodayIso()
): ArticleIndexEntry[] {
  if (!cachedRelated) {
    cachedRelated = readJson<Record<string, string[]>>("related.json", {});
  }
  const byPath = new Map(getAllIndexEntries().map((a) => [a.path, a]));
  const ownDate = doc.seoStatus === "indexed" ? "2026-12-12" : doc.releaseAt;
  const candidatePaths = cachedRelated[doc.path] || [];
  const results: ArticleIndexEntry[] = [];
  for (const p of candidatePaths) {
    const entry = byPath.get(p);
    if (!entry) continue;
    const candDate = entry.seoStatus === "indexed" ? "2026-12-12" : entry.releaseAt;
    if (isArticlePublished(entry, todayIso) && candDate <= ownDate) {
      results.push(entry);
    }
    if (results.length >= limit) break;
  }
  if (results.length < limit) {
    const seen = new Set([doc.path, ...results.map((r) => r.path)]);
    for (const entry of getPublishedArticles(todayIso)) {
      if (seen.has(entry.path)) continue;
      const candDate = entry.seoStatus === "indexed" ? "2026-12-12" : entry.releaseAt;
      if (candDate <= ownDate && (entry.category === doc.category || entry.source === "wp")) {
        seen.add(entry.path);
        results.push(entry);
        if (results.length >= limit) break;
      }
    }
  }
  return results;
}

export function formatDateEs(iso: string): string {
  try {
    const d = new Date(`${iso.slice(0, 10)}T12:00:00Z`);
    return new Intl.DateTimeFormat("es-ES", {
      day: "numeric",
      month: "long",
      year: "numeric",
    }).format(d);
  } catch {
    return iso;
  }
}
