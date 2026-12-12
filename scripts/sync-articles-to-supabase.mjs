#!/usr/bin/env node
/**
 * Syncs currently active (published Day-1 + unlocked vault) articles into Supabase celularestable_articles
 * via the token-guarded celularestable-sync Edge Function.
 */
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const ENDPOINT = "https://ehwjvuhbimqakvzqbvvg.supabase.co/functions/v1/celularestable-sync";
const env = Object.fromEntries(
  (fs.existsSync(path.join(ROOT, ".env.local")) ? fs.readFileSync(path.join(ROOT, ".env.local"), "utf8") : "")
    .split("\n")
    .filter((l) => l.includes("="))
    .map((l) => [l.slice(0, l.indexOf("=")).trim(), l.slice(l.indexOf("=") + 1).trim()])
);
const TOKEN = process.env.CE_IMG_TOKEN || env.CE_IMG_TOKEN;
if (!TOKEN) throw new Error("Falta CE_IMG_TOKEN en .env.local");

const cats = Object.fromEntries(
  JSON.parse(fs.readFileSync(path.join(ROOT, "data", "categories.json"), "utf8")).map((c) => [c.slug, c.name])
);
const index = JSON.parse(fs.readFileSync(path.join(ROOT, "data", "articles-index.json"), "utf8"));
const today = new Date().toISOString().slice(0, 10);

const active = index.filter(
  (a) => a.seoStatus === "indexed" || (a.seoStatus === "vault" && a.releaseAt && today >= a.releaseAt)
);

const rows = active.map((a) => ({
  slug: a.slug,
  title: a.title,
  category: a.category,
  category_name: cats[a.category] || a.category,
  excerpt: a.metaDescription || a.quickAnswer || "",
  featured_image: a.image?.src || null,
  read_time: a.readTime || "6 min",
  search_text: `${a.primaryKeyword || ""} ${a.title} ${a.metaDescription || ""}`.slice(0, 1500),
}));

const r = await fetch(ENDPOINT, {
  method: "POST",
  headers: { "content-type": "application/json", "x-ce-token": TOKEN },
  body: JSON.stringify({ rows, deactivateMissing: true }),
});
const j = await r.json().catch(() => ({}));
if (!r.ok || !j.ok) {
  throw new Error(`Sync failed (${r.status}): ${JSON.stringify(j)}`);
}
console.log(`✓ Synced ${j.upserted} active articles to public.celularestable_articles`);
