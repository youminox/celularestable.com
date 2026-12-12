#!/usr/bin/env node
/**
 * Verifies 100% of historical WordPress URLs from data/wp-migration-decisions.json
 * Static mode:
 *   - 1,019 posts/pages + 12 WP categories accounted for
 *   - 0 redirect chains, 0 loops, 0 pointers to 410
 *   - All 53 surviving WP article JSON files exist on disk
 * Live HTTP mode (--live http://localhost:3105):
 *   - Verifies exact 200 / 301 (1-hop) / 410 responses for all 1,019 WP items, 12 WP categories,
 *     11 canonical Hubs, legal pages, /ads.txt, /sitemap-index.xml, legacy WP junk routes,
 *     and verifies a sample vault article emits <meta name="robots" content="noindex, follow">.
 */
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const decisionsData = JSON.parse(fs.readFileSync(path.join(ROOT, "data", "wp-migration-decisions.json"), "utf8"));
const redirects = JSON.parse(fs.readFileSync(path.join(ROOT, "data", "redirects.json"), "utf8"));
const gone410 = new Set(JSON.parse(fs.readFileSync(path.join(ROOT, "data", "gone-410.json"), "utf8")));
const categories = JSON.parse(fs.readFileSync(path.join(ROOT, "data", "categories.json"), "utf8"));

const { decisions, categoryDecisions, counts } = decisionsData;

console.log("=== STATIC WP MIGRATION VERIFICATION (celularestable.com) ===");
if (decisions.length !== 1019) {
  throw new Error(`Expected 1,019 WordPress posts+pages, got ${decisions.length}`);
}
if (categoryDecisions.length !== 12) {
  throw new Error(`Expected 12 WordPress categories, got ${categoryDecisions.length}`);
}
console.log(`✓ Total audited WordPress posts & pages: ${decisions.length} + ${categoryDecisions.length} WP categories`);
console.log("✓ Counts:", counts);

// Redirect graph integrity
const redirMap = new Map(redirects.map((r) => [r.source, r.destination]));
let chains = 0;
let loops = 0;
let bad410 = 0;
for (const [src, dst] of redirMap.entries()) {
  if (src === dst) loops++;
  if (redirMap.has(dst)) chains++;
  if (gone410.has(dst)) bad410++;
}
if (chains > 0 || loops > 0 || bad410 > 0) {
  throw new Error(`Redirect integrity failure: chains=${chains}, loops=${loops}, pointsTo410=${bad410}`);
}
console.log(`✓ Redirect graph clean: ${redirects.length} direct 1-hop 301s, 0 chains, 0 loops`);

// Check all 53 surviving WP JSON docs exist on disk
const wpFiles = new Set(fs.readdirSync(path.join(ROOT, "content", "wp")).filter((f) => f.endsWith(".json")));
const survivingPaths = decisions
  .filter((d) => d.type === "post" && (d.action === "keep_and_boost" || d.action === "change_url_301"))
  .map((d) => d.targetPath);

let missingDocs = 0;
for (const p of survivingPaths) {
  const m = p.match(/^\/([^/]+)\/([^/]+)\/$/);
  if (!m || !wpFiles.has(`${m[1]}__${m[2]}.json`)) {
    console.error("Missing WP doc for:", p);
    missingDocs++;
  }
}
if (missingDocs > 0) {
  throw new Error(`Missing ${missingDocs} surviving WP article JSON files`);
}
console.log(`✓ All ${survivingPaths.length} surviving WP article JSON files verified on disk.`);

const liveIdx = process.argv.indexOf("--live");
if (liveIdx === -1) {
  console.log("Static verification PASSED. Pass --live http://localhost:3105 to run live HTTP verification.");
  process.exit(0);
}

const base = process.argv[liveIdx + 1].replace(/\/$/, "");
console.log(`\n=== LIVE HTTP VERIFICATION AGAINST ${base} ===`);

async function checkUrl(urlPath, expectedStatus, expectedLocation = null) {
  const res = await fetch(`${base}${urlPath}`, { redirect: "manual" });
  if (res.status !== expectedStatus) {
    return `FAIL ${urlPath}: expected ${expectedStatus}, got ${res.status} (loc=${res.headers.get("location")})`;
  }
  if (expectedStatus === 301 && expectedLocation) {
    const loc = res.headers.get("location") || "";
    const normLoc = loc.replace(/^https?:\/\/[^/]+/, "");
    if (normLoc !== expectedLocation) {
      return `FAIL ${urlPath}: expected 301->${expectedLocation}, got 301->${normLoc}`;
    }
  }
  return null;
}

const failures = [];
const queue = [];

for (const d of decisions) {
  if (d.status === 200) queue.push(() => checkUrl(d.sourcePath, 200));
  else if (d.status === 301) queue.push(() => checkUrl(d.sourcePath, 301, d.targetPath));
  else if (d.status === 410) queue.push(() => checkUrl(d.sourcePath, 410));
}
for (const c of categoryDecisions) {
  queue.push(() => checkUrl(c.sourcePath, c.status, c.targetPath));
}
for (const c of categories) {
  queue.push(() => checkUrl(`/${c.slug}/`, 200));
}
for (const p of [
  "/aviso-legal/",
  "/politica-de-privacidad/",
  "/politica-de-cookies/",
  "/terminos-y-condiciones/",
  "/aviso-afiliados-amazon/",
  "/sobre-nosotros/",
  "/contacto/",
  "/ads.txt",
  "/sitemap-index.xml",
  "/robots.txt",
]) {
  queue.push(() => checkUrl(p, 200));
}
for (const junk of ["/wp-admin/", "/wp-login.php", "/xmlrpc.php", "/wp-json/", "/feed/", "/comments/feed/", "/author/charlie2mlgmail-com/page/31/"]) {
  queue.push(() => checkUrl(junk, 410));
}
queue.push(() => checkUrl("/wp-sitemap.xml", 301, "/sitemap-index.xml"));
queue.push(() => checkUrl("/?p=228", 301, "/problemas/por-que-mi-gimbal-no-conecta-con-el-celular/"));

// Check vault noindex if articles-index exists
const idxPath = path.join(ROOT, "data", "articles-index.json");
if (fs.existsSync(idxPath)) {
  const idx = JSON.parse(fs.readFileSync(idxPath, "utf8"));
  const sampleVault = idx.find((a) => a.seoStatus === "vault" && a.releaseAt > "2026-12-12");
  if (sampleVault) {
    queue.push(async () => {
      const res = await fetch(`${base}${sampleVault.path}`);
      if (res.status !== 200) return `FAIL vault ${sampleVault.path}: expected 200, got ${res.status}`;
      const html = await res.text();
      if (!/noindex,\s*follow/i.test(html)) {
        return `FAIL vault ${sampleVault.path}: missing noindex, follow meta robots`;
      }
      return null;
    });
  }
}

const CONCURRENCY = 20;
let checked = 0;
await Promise.all(
  Array.from({ length: CONCURRENCY }, async () => {
    while (queue.length > 0) {
      const fn = queue.shift();
      if (!fn) continue;
      const err = await fn();
      checked++;
      if (err) failures.push(err);
    }
  })
);

console.log(`Checked ${checked} live URLs -> Failures: ${failures.length}`);
if (failures.length > 0) {
  console.error(failures.slice(0, 25).join("\n"));
  process.exit(1);
}
console.log("✓ 100% LIVE MIGRATION VERIFICATION PASSED (0 accidental 404s, 0 chains, exact 200/301/410)!");
