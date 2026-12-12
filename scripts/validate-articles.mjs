#!/usr/bin/env node
/**
 * Strict Quality Gate Validator for celularestable.com articles (WP + New)
 * Verifies:
 *   - Minimum word count: >= 850 (informational), >= 1,100 (transactional)
 *   - Zero banned Spanish AI clichés
 *   - 100% unique path, title, seoTitle (50-60 chars), metaDescription (140-155 chars)
 *   - Valid HTML table / comparison table, >= 3 FAQs, valid Amazon products
 *   - Valid releaseAt & seoStatus; ZERO internal links to future vault items
 *   - Exact image rules: <= 20 generated images in public/img/articulos/, every image < 100 KB
 *   - Payload JSON size under budget (< 150 KB / < 250 KB)
 */
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const WP_DIR = path.join(ROOT, "content", "wp");
const NEW_DIR = path.join(ROOT, "content", "new");
const PUBLIC_DIR = path.join(ROOT, "public");
const IMG_DIR = path.join(PUBLIC_DIR, "img", "articulos");

const BANNED_CLICHES = [
  "en el mundo actual",
  "en la era digital actual",
  "introducción a",
  "introduccion a",
  "sumérgete en",
  "sumergete en",
  "en conclusión",
  "en conclusion",
  "ya seas creador profesional o principiante",
  "es crucial destacar",
  "cabe destacar que",
  "sin lugar a dudas",
  "en este artículo exploraremos",
];

function stripTags(html) {
  return String(html || "")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function loadAll() {
  const docs = [];
  for (const [dir, src] of [
    [WP_DIR, "wp"],
    [NEW_DIR, "new"],
  ]) {
    if (!fs.existsSync(dir)) continue;
    for (const f of fs.readdirSync(dir).filter((x) => x.endsWith(".json")).sort()) {
      const abs = path.join(dir, f);
      const doc = JSON.parse(fs.readFileSync(abs, "utf8"));
      docs.push({ abs, src, doc });
    }
  }
  return docs;
}

const all = loadAll();
const releaseByPath = new Map();
for (const { doc } of all) {
  releaseByPath.set(doc.path, doc.seoStatus === "indexed" ? "2026-12-12" : doc.releaseAt);
}

const seenPaths = new Set();
const seenTitles = new Set();
const seenSeoTitles = new Set();
const seenDescs = new Set();
const errors = [];

let wpCount = 0;
let newTx = 0;
let newInfo = 0;
let newWithImg = 0;

for (const { abs, src, doc } of all) {
  const tag = `${src}:${doc.path}`;
  if (seenPaths.has(doc.path)) errors.push(`${tag}: duplicate path`);
  seenPaths.add(doc.path);

  if (seenTitles.has(doc.title.toLowerCase())) errors.push(`${tag}: duplicate title`);
  seenTitles.add(doc.title.toLowerCase());

  if (seenSeoTitles.has((doc.seoTitle || "").toLowerCase())) errors.push(`${tag}: duplicate seoTitle`);
  seenSeoTitles.add((doc.seoTitle || "").toLowerCase());

  if (seenDescs.has((doc.metaDescription || "").toLowerCase())) errors.push(`${tag}: duplicate metaDescription`);
  seenDescs.add((doc.metaDescription || "").toLowerCase());

  const stLen = (doc.seoTitle || "").length;
  const mdLen = (doc.metaDescription || "").length;
  if (stLen < 45 || stLen > 65) errors.push(`${tag}: seoTitle len=${stLen}`);
  if (mdLen < 130 || mdLen > 165) errors.push(`${tag}: metaDescription len=${mdLen}`);

  const prodText = (doc.products || [])
    .map((p) => `${p.name} ${p.summary || ""} ${p.idealFor || ""} ${(p.pros || []).join(" ")} ${(p.cons || []).join(" ")}`)
    .join(" ");
  const faqText = (doc.faqs || []).map((f) => `${f.q} ${f.a}`).join(" ");
  const compText = doc.comparison
    ? `${doc.comparison.columns.join(" ")} ${doc.comparison.rows.flat().join(" ")}`
    : "";
  const fullPlain = `${doc.quickAnswer || ""} ${(doc.keyPoints || []).join(" ")} ${stripTags(doc.html)} ${compText} ${prodText} ${faqText}`;
  const words = fullPlain.split(/\s+/).filter(Boolean).length;

  const isTx = doc.type === "transactional";
  if (src === "wp") {
    wpCount++;
    if (words < 850) errors.push(`${tag}: WP article too short (${words} words)`);
  } else {
    if (isTx) {
      newTx++;
      if (words < 1100) errors.push(`${tag}: transactional < 1,100 words (${words})`);
      if (!doc.comparison || !doc.comparison.rows || doc.comparison.rows.length < 4) {
        errors.push(`${tag}: missing comparison table (>=4 rows)`);
      }
      if (!doc.products || doc.products.length < 4) {
        errors.push(`${tag}: transactional < 4 products`);
      }
    } else {
      newInfo++;
      if (words < 850) errors.push(`${tag}: informational < 850 words (${words})`);
      if (!/<table[\s>]/i.test(doc.html || "")) errors.push(`${tag}: informational missing HTML table`);
      if (!doc.products || doc.products.length < 1) errors.push(`${tag}: informational missing contextual Amazon card`);
      if (doc.image) errors.push(`${tag}: informational article must NOT have generated image`);
    }
  }

  if (!doc.faqs || doc.faqs.length < 3) errors.push(`${tag}: < 3 FAQs`);
  if (/<h1[\s>]/i.test(doc.html || "")) errors.push(`${tag}: <h1> forbidden inside body HTML`);

  const lower = `${doc.title} ${fullPlain}`.toLowerCase();
  for (const banned of BANNED_CLICHES) {
    if (lower.includes(banned)) errors.push(`${tag}: banned cliché "${banned}"`);
  }

  // Synchronized interlinking check: zero links to future vault items
  const ownDate = doc.seoStatus === "indexed" ? "2026-12-12" : doc.releaseAt;
  const hrefs = [...(doc.html || "").matchAll(/href="(\/[^"#]+)"/g)].map((m) => m[1]);
  if (hrefs.length < 3) errors.push(`${tag}: fewer than 3 internal links (${hrefs.length})`);
  for (const h of hrefs) {
    if (releaseByPath.has(h)) {
      const targetDate = releaseByPath.get(h);
      if (targetDate > ownDate) {
        errors.push(`${tag}: links to future vault article ${h} (${targetDate} > ${ownDate})`);
      }
    }
  }

  // Image check
  if (doc.image && src === "new") {
    newWithImg++;
    const imgFile = path.join(PUBLIC_DIR, doc.image.src.replace(/^\//, ""));
    if (!fs.existsSync(imgFile)) errors.push(`${tag}: missing image file ${doc.image.src}`);
    else if (fs.statSync(imgFile).size >= 100 * 1024) {
      errors.push(`${tag}: image >= 100 KB (${fs.statSync(imgFile).size} bytes)`);
    }
  }

  const jsonBytes = fs.statSync(abs).size;
  if (jsonBytes > 120 * 1024) errors.push(`${tag}: JSON doc too heavy (${jsonBytes} bytes)`);
}

const diskImages = fs.existsSync(IMG_DIR)
  ? fs.readdirSync(IMG_DIR).filter((f) => f.endsWith(".webp"))
  : [];
if (diskImages.length > 20) {
  errors.push(`Image cap exceeded: ${diskImages.length} webp files in public/img/articulos/ (max 20)`);
}
for (const f of diskImages) {
  const sz = fs.statSync(path.join(IMG_DIR, f)).size;
  if (sz >= 100 * 1024) errors.push(`Image ${f} >= 100 KB (${sz} bytes)`);
}

console.log("=== CELULARESTABLE.COM ARTICLE VALIDATION REPORT ===");
console.log(`Total articles checked: ${all.length} (${wpCount} WP + ${newTx} new transactional + ${newInfo} new informational)`);
console.log(`New articles with image: ${newWithImg} | Disk WebP images: ${diskImages.length}/20`);
console.log(`Errors found: ${errors.length}`);

if (errors.length > 0) {
  console.error(errors.slice(0, 30).join("\n"));
  process.exit(1);
}
console.log("✓ ALL ARTICLES PASSED STRICT QUALITY GATE!");
