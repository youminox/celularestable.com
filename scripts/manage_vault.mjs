#!/usr/bin/env node
/**
 * SEO Vault CLI for celularestable.com (inspired by fuxion.site)
 * Usage:
 *   node scripts/manage_vault.mjs status [--as-of YYYY-MM-DD]
 *   node scripts/manage_vault.mjs release --count N
 */
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";

const ROOT = process.cwd();
const INDEX_PATH = path.join(ROOT, "data", "articles-index.json");
const PLAN_PATH = path.join(ROOT, "data", "seo-plan.json");

function isPublished(art, asOf) {
  if (art.seoStatus === "indexed") return true;
  if (art.seoStatus === "vault" && art.releaseAt) return asOf >= art.releaseAt;
  return false;
}

const cmd = process.argv[2];
if (!cmd || !["status", "release"].includes(cmd)) {
  console.log("Uso:\n  node scripts/manage_vault.mjs status [--as-of YYYY-MM-DD]\n  node scripts/manage_vault.mjs release --count N");
  process.exit(1);
}

const articles = JSON.parse(fs.readFileSync(INDEX_PATH, "utf8"));

if (cmd === "status") {
  const asOfIdx = process.argv.indexOf("--as-of");
  const asOf = asOfIdx > -1 ? process.argv[asOfIdx + 1] : new Date().toISOString().slice(0, 10);
  const active = articles.filter((a) => isPublished(a, asOf));
  const wpActive = active.filter((a) => a.source === "wp");
  const day1New = articles.filter((a) => a.source === "new" && a.seoStatus === "indexed");
  const unlockedVault = articles.filter((a) => a.seoStatus === "vault" && a.releaseAt && asOf >= a.releaseAt);
  const pendingVault = articles
    .filter((a) => a.seoStatus === "vault" && a.releaseAt && asOf < a.releaseAt)
    .sort((a, b) => a.releaseAt.localeCompare(b.releaseAt));

  console.log(`=== CELULARESTABLE.COM SEO VAULT STATUS (as of ${asOf}) ===`);
  console.log(`Total articles in repo:        ${articles.length}`);
  console.log(`  Active & indexable now:      ${active.length} (${wpActive.length} WP + ${day1New.length} Day-1 new + ${unlockedVault.length} unlocked from vault)`);
  console.log(`  Scheduled in drip vault:     ${pendingVault.length}`);
  console.log(`  Day-1 new with image:        ${day1New.filter((a) => Boolean(a.image)).length}`);

  const byMonth = {};
  for (const a of pendingVault) {
    const ym = a.releaseAt.slice(0, 7);
    byMonth[ym] = (byMonth[ym] || 0) + 1;
  }
  console.log("\nScheduled drip releases by month:");
  for (const ym of Object.keys(byMonth).sort()) {
    console.log(`  ${ym}: +${byMonth[ym]} articles`);
  }
  console.log("\nNext 10 scheduled releases:");
  for (const a of pendingVault.slice(0, 10)) {
    console.log(`  ${a.releaseAt} | [${a.type}] ${a.path}`);
  }
  process.exit(0);
}

if (cmd === "release") {
  const countIdx = process.argv.indexOf("--count");
  const count = countIdx > -1 ? Math.max(1, parseInt(process.argv[countIdx + 1], 10) || 5) : 5;
  const today = new Date().toISOString().slice(0, 10);
  const pending = articles
    .filter((a) => a.seoStatus === "vault" && a.releaseAt && today < a.releaseAt)
    .sort((a, b) => a.releaseAt.localeCompare(b.releaseAt));

  const promoted = pending.slice(0, count);
  const promotedSlugs = new Set(promoted.map((a) => a.slug));

  for (const a of promoted) {
    const abs = path.join(ROOT, a.file);
    const doc = JSON.parse(fs.readFileSync(abs, "utf8"));
    doc.seoStatus = "indexed";
    doc.releaseAt = today;
    doc.datePublished = today;
    doc.dateModified = today;
    fs.writeFileSync(abs, JSON.stringify(doc, null, 2));
    console.log(`  + Promoted ${a.path} (was ${a.releaseAt} -> ${today})`);
  }

  if (fs.existsSync(PLAN_PATH)) {
    const lines = fs.readFileSync(PLAN_PATH, "utf8").trim().split("\n").map((l) => JSON.parse(l));
    for (const item of lines) {
      if (promotedSlugs.has(item.slug)) {
        item.seoStatus = "indexed";
        item.releaseAt = today;
      }
    }
    fs.writeFileSync(PLAN_PATH, lines.map((l) => JSON.stringify(l)).join("\n") + "\n");
  }

  execFileSync("node", ["scripts/build-index.mjs"], { stdio: "inherit" });
  console.log(`Done: promoted ${promoted.length} articles to indexed.`);
}
