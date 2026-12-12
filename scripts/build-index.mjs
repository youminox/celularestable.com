#!/usr/bin/env node
/**
 * Builds lightweight server-only data/articles-index.json and synchronized data/related.json
 * from content/wp/*.json and content/new/*.json.
 */
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const WP_DIR = path.join(ROOT, "content", "wp");
const NEW_DIR = path.join(ROOT, "content", "new");
const DATA_DIR = path.join(ROOT, "data");
fs.mkdirSync(DATA_DIR, { recursive: true });

function readDirDocs(dir, source) {
  if (!fs.existsSync(dir)) return [];
  const out = [];
  for (const f of fs.readdirSync(dir).filter((x) => x.endsWith(".json")).sort()) {
    const abs = path.join(dir, f);
    const doc = JSON.parse(fs.readFileSync(abs, "utf8"));
    out.push({
      file: path.relative(ROOT, abs),
      source,
      type: doc.type || "informational",
      slug: doc.slug,
      category: doc.category,
      path: doc.path,
      seoStatus: doc.seoStatus || "indexed",
      releaseAt: doc.releaseAt || "2026-12-12",
      datePublished: doc.datePublished || doc.releaseAt || "2026-12-12",
      dateModified: doc.dateModified || doc.releaseAt || "2026-12-12",
      title: doc.title,
      seoTitle: doc.seoTitle || doc.title,
      metaDescription: doc.metaDescription || "",
      primaryKeyword: doc.primaryKeyword || doc.slug.replace(/-/g, " "),
      quickAnswer: doc.quickAnswer || "",
      image: doc.image || null,
      words: doc.words || 1000,
      readTime: doc.readTime || "6 min",
    });
  }
  return out;
}

const wpEntries = readDirDocs(WP_DIR, "wp");
const newEntries = readDirDocs(NEW_DIR, "new");
const all = [...wpEntries, ...newEntries];

// Build synchronized related graph (never links to future vault items: candidateRelease <= ownRelease)
const byCat = new Map();
for (const a of all) {
  if (!byCat.has(a.category)) byCat.set(a.category, []);
  byCat.get(a.category).push(a);
}

const wpPool = wpEntries.slice();
const related = {};

for (let i = 0; i < all.length; i++) {
  const a = all[i];
  const ownDate = a.seoStatus === "indexed" ? "2026-12-12" : a.releaseAt;
  const sameCat = (byCat.get(a.category) || []).filter(
    (c) => c.path !== a.path && (c.seoStatus === "indexed" ? "2026-12-12" : c.releaseAt) <= ownDate
  );

  const picked = [];
  const seen = new Set([a.path]);
  const addFrom = (arr, stride, max) => {
    if (!arr.length) return;
    const start = (i * stride) % arr.length;
    for (let k = 0; k < arr.length && picked.length < max; k++) {
      const cand = arr[(start + k) % arr.length];
      if (!seen.has(cand.path)) {
        seen.add(cand.path);
        picked.push(cand.path);
      }
    }
  };

  addFrom(sameCat, 7, 4);
  addFrom(wpPool, 5, 6);
  related[a.path] = picked.slice(0, 6);
}

fs.writeFileSync(path.join(DATA_DIR, "articles-index.json"), JSON.stringify(all));
fs.writeFileSync(path.join(DATA_DIR, "related.json"), JSON.stringify(related));

const day1 = all.filter((a) => a.seoStatus === "indexed").length;
const vault = all.filter((a) => a.seoStatus === "vault").length;
console.log(`✓ Indexed ${all.length} articles (${wpEntries.length} WP + ${newEntries.length} new | Day-1=${day1}, Vault=${vault})`);
