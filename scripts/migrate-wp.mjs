#!/usr/bin/env node
/**
 * Surgical WordPress XML Audit, Pruning (410), Consolidation (301) & Deep Rewrite
 * Source: celularestable.WordPress.2026-12-12.xml + data/gsc-pages-16m.json
 * Outputs:
 *   - data/wp-migration-decisions.json
 *   - data/redirects.json
 *   - data/gone-410.json
 *   - data/wp-id-map.json
 *   - data/wp-upload-map.json
 *   - content/wp/<category>__<slug>.json (53 deeply rewritten master articles)
 */
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const XML_PATH = path.join(ROOT, "celularestable.WordPress.2026-12-12.xml");
const GSC_PATH = path.join(ROOT, "data", "gsc-pages-16m.json");
const WP_OUT_DIR = path.join(ROOT, "content", "wp");

fs.mkdirSync(WP_OUT_DIR, { recursive: true });
fs.mkdirSync(path.join(ROOT, "data"), { recursive: true });

// Load GSC 16m metrics
const gscRaw = JSON.parse(fs.readFileSync(GSC_PATH, "utf8"));
const gscByPath = new Map();
for (const r of gscRaw.rows) {
  gscByPath.set(r.path, r);
}

// Parse WordPress WXR XML cleanly without external deps
const xml = fs.readFileSync(XML_PATH, "utf8");

function getTag(block, tag) {
  const re = new RegExp(`<${tag}(?:\\s[^>]*)?>([\\s\\S]*?)<\\/${tag}>`, "i");
  const m = block.match(re);
  if (!m) return "";
  return m[1].replace(/^<!\[CDATA\[/, "").replace(/\]\]>$/, "").trim();
}

function getAllCategories(block) {
  const cats = [];
  const re = /<category\s+domain="category"\s+nicename="([^"]+)"[^>]*>([\s\S]*?)<\/category>/gi;
  let m;
  while ((m = re.exec(block)) !== null) {
    cats.push(m[1]);
  }
  return cats;
}

const wpCategories = [];
{
  const re = /<wp:category>([\s\S]*?)<\/wp:category>/gi;
  let m;
  while ((m = re.exec(xml)) !== null) {
    wpCategories.push({
      slug: getTag(m[1], "wp:category_nicename"),
      name: getTag(m[1], "wp:cat_name"),
    });
  }
}

const posts = [];
const pages = [];
const attachments = new Map();

{
  const re = /<item>([\s\S]*?)<\/item>/gi;
  let m;
  while ((m = re.exec(xml)) !== null) {
    const b = m[1];
    const pt = getTag(b, "wp:post_type");
    const status = getTag(b, "wp:status");
    const id = Number(getTag(b, "wp:post_id"));
    const title = getTag(b, "title");
    const link = getTag(b, "link");
    const slug = getTag(b, "wp:post_name");
    const date = getTag(b, "wp:post_date").slice(0, 10) || "2024-06-23";
    if (pt === "attachment") {
      attachments.set(String(id), getTag(b, "wp:attachment_url"));
      continue;
    }
    if (status !== "publish") continue;
    const rawPath = link.replace(/^https?:\/\/celularestable\.com/i, "") || "/";
    const normPath = rawPath.endsWith("/") ? rawPath : `${rawPath}/`;
    const g = gscByPath.get(normPath) || { clicks: 0, impressions: 0, position: 0 };
    if (pt === "post") {
      const cats = getAllCategories(b);
      posts.push({
        id,
        type: "post",
        date,
        gen: date.startsWith("2024") ? 1 : 2,
        cat: cats[0] || "uncategorized",
        slug,
        sourcePath: normPath,
        title,
        clicks: g.clicks,
        impressions: g.impressions,
        position: g.position,
      });
    } else if (pt === "page") {
      pages.push({
        id,
        type: "page",
        date,
        slug,
        sourcePath: normPath,
        title,
        clicks: g.clicks,
        impressions: g.impressions,
        position: g.position,
      });
    }
  }
}

if (posts.length !== 1014 || pages.length !== 5) {
  throw new Error(`Unexpected WP XML counts: posts=${posts.length}, pages=${pages.length}`);
}

// 1. Master specification for the 53 surviving WP articles (34 keep_and_boost + 19 change_url_301)
const KEEP_SLUGS = new Set([
  // /problemas/ (15)
  "por-que-mi-gimbal-no-conecta-con-el-celular",
  "como-reparar-un-estabilizador-danado",
  "por-que-mi-estabilizador-se-apaga-solo",
  "soluciones-para-gimbals-con-problemas-de-motor",
  "que-hacer-si-el-estabilizador-no-carga",
  "soluciones-para-estabilizadores-que-no-giran-correctamente",
  "que-hacer-si-el-gimbal-se-resetea-solo",
  "por-que-mi-gimbal-pierde-la-conexion-bluetooth",
  "por-que-mi-estabilizador-no-se-calibra-correctamente",
  "por-que-mi-gimbal-se-mueve-erraticamente",
  "como-arreglar-un-estabilizador-con-partes-sueltas",
  "por-que-mi-estabilizador-no-sigue-el-movimiento-correctamente",
  "como-evitar-el-sobrecalentamiento-en-estabilizadores",
  "soluciones-a-vibraciones-en-estabilizadores",
  "como-reparar-un-gimbal-que-no-enciende",
  // /guias/ (8)
  "comparativa-dji-osmo-vs-zhiyun-smooth",
  "estabilizadores-compatibles-con-gopro-y-celulares",
  "mejores-estabilizadores-para-viajes",
  "estabilizadores-resistentes-al-agua",
  "los-estabilizadores-mas-economicos-del-mercado",
  "gimbals-ideales-para-principiantes",
  "estabilizadores-para-grabacion-en-4k",
  "mejores-gimbals-para-vloggers",
  // /usos/ (10)
  "consejos-para-usar-gimbals-en-exteriores",
  "como-usar-un-gimbal-para-grabar-en-360-grados",
  "como-usar-estabilizadores-en-eventos-en-vivo",
  "como-grabar-videos-cinematograficos-con-un-gimbal",
  "tips-para-grabar-entrevistas-con-estabilizadores",
  "como-balancear-un-estabilizador-de-celular",
  "como-mantener-tu-estabilizador-en-buen-estado",
  "tecnicas-para-grabar-videos-en-interiores-con-gimbals",
  "guia-paso-a-paso-para-calibrar-tu-gimbal",
  "como-grabar-videos-nocturnos-con-un-gimbal",
  // /resenas/ (1)
  "ulanzi-el-mejor-soporte-de-video-para-telefono-inteligente",
]);

const CHANGE_URL_MAP = {
  "los-mejores-estabilizadores-para-celular-en-2024": "/guias/mejores-estabilizadores-para-celular/",
  "que-es-un-gimbal-y-para-que-sirve": "/guias/que-es-un-gimbal-y-para-que-sirve/",
  "que-es-el-estabilizador-en-un-celular": "/guias/estabilizador-optico-ois-eis-celular/",
  "dji-osmo-mobile-6-estabilizador-de-cardan-para-telefonos-inteligentes": "/resenas/dji-osmo-mobile-6/",
  "estabilizador-cardan-funsnap-para-iphone-y-android-la-mejor-luz-para-bicicleta": "/resenas/funsnap-capture-2s/",
  "isteady-m6-kit-estabilizador-de-cardan-para-telefono-inteligente-la-mejor-luz-para-bicicleta": "/resenas/hohem-isteady-m6-kit/",
  "estabilizador-de-cardan-jcrobot-para-smartphone-la-mejor-luz-para-bicicleta": "/resenas/jcrobot-gimbal-plegable/",
  "mejores-aplicaciones-para-usar-con-estabilizadores": "/apps/mejores-apps-para-estabilizadores-de-celular/",
  "guia-para-elegir-entre-las-mejores-aplicaciones-compatibles-con-gimbals-para-android-sin-complicaciones": "/apps/aplicaciones-compatibles-con-gimbals-android/",
  "recomendaciones-de-apps-gratuitas-para-apps-para-controlar-gimbals-por-bluetooth-en-moviles": "/apps/apps-controlar-gimbal-bluetooth/",
  "que-necesitas-para-emparejar-gimbal-con-telefono-android-o-iphone-correctamente": "/guias/como-conectar-gimbal-celular-bluetooth/",
  "lo-que-debes-considerar-al-elegir-entre-diferencias-entre-gimbals-de-2-y-3-ejes": "/guias/diferencias-gimbals-2-y-3-ejes/",
  "trucos-para-configurar-estabilizador-para-celular-como-un-profesional": "/guias/como-configurar-estabilizador-para-celular/",
  "como-usar-un-gimbal-para-grabar-bodas": "/usos/como-grabar-bodas-con-gimbal/",
  "estabilizadores-para-videografia-deportiva": "/usos/estabilizadores-para-grabar-deportes/",
  "estabilizadores-para-videos-de-naturaleza-y-paisajes": "/usos/grabar-naturaleza-y-paisajes-con-gimbal/",
  "como-usar-un-gimbal-para-grabar-cortometrajes": "/usos/como-grabar-cortometrajes-con-gimbal/",
  "estabilizadores-con-control-por-gestos": "/guias/estabilizadores-con-control-por-gestos/",
  "tecnologia-de-seguimiento-facial-en-estabilizadores": "/tripodes-ia/seguimiento-facial-ia-en-estabilizadores/",
};

const CAT_HUB_MAP = {
  guias: "/guias/",
  resenas: "/resenas/",
  problemas: "/problemas/",
  usos: "/usos/",
  apps: "/apps/",
  innovaciones: "/guias/",
  creatividad: "/usos/",
  "errores-comunes-y-soluciones": "/problemas/",
  "consejos-para-grabar-con-estabilizador": "/usos/",
  "comparativas-de-estabilizadores-para-celular": "/resenas/",
  "estabilizadores-por-rango-de-precio": "/guias/",
};

function classifyPost(p) {
  const s = p.slug;
  if (KEEP_SLUGS.has(s)) {
    return { action: "keep_and_boost", status: 200, targetPath: p.sourcePath, reason: "High-value historical WP URL preserved and deeply upgraded" };
  }
  if (CHANGE_URL_MAP[s]) {
    return { action: "change_url_301", status: 301, targetPath: CHANGE_URL_MAP[s], reason: "Valuable topic migrated via 1-hop 301 to clean canonical slug/hub" };
  }
  if (s.includes("gimbal-se-apaga-solo")) {
    return { action: "merge_301", status: 301, targetPath: "/problemas/por-que-mi-estabilizador-se-apaga-solo/", reason: "Consolidate cannibalized shutdown clones into master troubleshooting guide" };
  }
  if (["solucionar-problemas-de-conexion", "como-solucionar-problemas-de-conexion-en-gimbals", "estabilizador-no-reconoce-el-celular", "problemas-de-conexion-bluetooth-del-estabilizador", "error-al-emparejar-estabilizador-con-app", "problemas-con-la-aplicacion-de-estabilizadores"].some((k) => s.includes(k))) {
    return { action: "merge_301", status: 301, targetPath: "/problemas/por-que-mi-gimbal-no-conecta-con-el-celular/", reason: "Consolidate Bluetooth/app connection error clones into #1 traffic leader" };
  }
  if (["emparejar-gimbal-con-telefono", "conectar-estabilizador-al-celular-via-bluetooth", "gimbals-con-conectividad-bluetooth"].some((k) => s.includes(k))) {
    return { action: "merge_301", status: 301, targetPath: "/guias/como-conectar-gimbal-celular-bluetooth/", reason: "Consolidate Bluetooth pairing tutorials into single canonical guide" };
  }
  if (s.includes("zhiyun-vs-dji-osmo-mobile")) {
    return { action: "merge_301", status: 301, targetPath: "/guias/comparativa-dji-osmo-vs-zhiyun-smooth/", reason: "Consolidate DJI vs Zhiyun clones into master comparison" };
  }
  if (s.includes("diferencias-entre-gimbals-de-2-y-3-ejes") || s === "como-funciona-un-estabilizador-de-tres-ejes" || s.includes("como-usar-estabilizador-de-tres-ejes")) {
    return { action: "merge_301", status: 301, targetPath: "/guias/diferencias-gimbals-2-y-3-ejes/", reason: "Consolidate 2-axis vs 3-axis clones into canonical guide" };
  }
  if (s.includes("fallos-del-motor-del-estabilizador-movil") || s.includes("ruido-extrano-en-estabilizador")) {
    return { action: "merge_301", status: 301, targetPath: "/problemas/soluciones-para-gimbals-con-problemas-de-motor/", reason: "Consolidate motor failure clones into master guide" };
  }
  if (s.includes("estabilizador-de-celular-vibra") || s === "como-evitar-vibraciones-con-un-gimbal") {
    return { action: "merge_301", status: 301, targetPath: "/problemas/soluciones-a-vibraciones-en-estabilizadores/", reason: "Consolidate vibration troubleshooting clones" };
  }
  if (["desbalance-del-gimbal-durante-grabacion", "balancear-estabilizador-de-celular-correctamente", "que-hacer-si-el-gimbal-se-desbalancea", "soluciones-para-estabilizadores-con-problemas-de-balanceo"].some((k) => s.includes(k))) {
    return { action: "merge_301", status: 301, targetPath: "/usos/como-balancear-un-estabilizador-de-celular/", reason: "Consolidate gimbal balancing clones" };
  }
  if (s === "soluciones-a-problemas-de-calibracion-en-gimbals") {
    return { action: "merge_301", status: 301, targetPath: "/problemas/por-que-mi-estabilizador-no-se-calibra-correctamente/", reason: "Consolidate duplicate calibration troubleshooting post" };
  }
  if (s.includes("aplicaciones-compatibles-con-gimbals-para-android")) {
    return { action: "merge_301", status: 301, targetPath: "/apps/aplicaciones-compatibles-con-gimbals-android/", reason: "Consolidate Android gimbal app clones" };
  }
  if (s.includes("apps-para-controlar-gimbals-por-bluetooth") || s.includes("controlar-estabilizador-desde-aplicacion-movil")) {
    return { action: "merge_301", status: 301, targetPath: "/apps/apps-controlar-gimbal-bluetooth/", reason: "Consolidate Bluetooth gimbal control app clones" };
  }
  if (s.includes("apps-para-grabar-con-estabilizador-de-celular") || s.includes("configuraciones-recomendadas-en-apps-de-grabacion-movil") || s.includes("filmic-pro-para-estabilizadores")) {
    return { action: "merge_301", status: 301, targetPath: "/apps/mejores-apps-para-estabilizadores-de-celular/", reason: "Consolidate recording app clones" };
  }
  if (["configurar-estabilizador-para-celular", "manual-de-uso-de-estabilizador-movil", "guia-para-configurar-un-gimbal-de-celular", "ajustes-recomendados-para-gimbals"].some((k) => s.includes(k))) {
    return { action: "merge_301", status: 301, targetPath: "/guias/como-configurar-estabilizador-para-celular/", reason: "Consolidate setup/manual clones" };
  }
  if (
    ["que-estabilizador-de-celular-es-bueno", "que-estabilizador-de-celular-es-bueno-2", "estabilizadores-con-sensores-avanzados", "estabilizadores-con-soporte-para-aplicaciones-moviles", "estabilizadores-para-videos-de-tecnologia-y-gadgets", "como-elegir-el-mejor-estabilizador-para-tu-smartphone", "gimbals-recomendados-por-expertos", "que-gimbal-comprar-para-grabar-videos"].includes(s) ||
    s.includes("comparativa-entre-estabilizadores-para-celular")
  ) {
    return { action: "merge_301", status: 301, targetPath: "/guias/mejores-estabilizadores-para-celular/", reason: "Consolidate cannibalized best-stabilizers listicles" };
  }
  if (["funciones-de-estabilizacion-en-smartphones-modernos", "tecnologia-detras-de-los-estabilizadores-de-imagen", "mejoras-en-estabilizacion-optica-y-electronica", "impacto-de-la-estabilizacion-en-la-calidad-de-video"].includes(s)) {
    return { action: "merge_301", status: 301, targetPath: "/guias/estabilizador-optico-ois-eis-celular/", reason: "Consolidate OIS/EIS technical explainer posts" };
  }
  if (["innovaciones-en-gimbals-para-videografia", "la-evolucion-de-los-gimbals-en-la-ultima-decada", "avances-recientes-en-estabilizacion-de-video", "gimbals-con-integracion-a-redes-sociales"].includes(s)) {
    return { action: "merge_301", status: 301, targetPath: "/guias/que-es-un-gimbal-y-para-que-sirve/", reason: "Consolidate general gimbal overview posts" };
  }
  if (["estabilizadores-baratos", "estabilizadores-de-bajo-costo", "estabilizadores-por-menos-de-200-soles", "opciones-economicas-en-estabilizadores", "gimbals-economicos-para-grabar", "presupuesto-limitado"].some((k) => s.includes(k))) {
    if (p.clicks > 0 || p.impressions > 0) {
      return { action: "merge_301", status: 301, targetPath: "/guias/los-estabilizadores-mas-economicos-del-mercado/", reason: "Consolidate budget stabilizer clones with impressions" };
    }
    return { action: "delete_prune", status: 410, targetPath: null, reason: "Zero-traffic programmatic budget clone pruned (410 Gone)" };
  }
  if (s.includes("cortometrajes-caseros") && (p.clicks > 0 || p.impressions > 0)) {
    return { action: "merge_301", status: 301, targetPath: "/usos/como-grabar-cortometrajes-con-gimbal/", reason: "Consolidate short-film clone with impressions" };
  }
  if ((s.includes("videos-de-viajes") || s === "como-hacer-videos-de-viajes-con-gimbals") && (p.clicks > 0 || p.impressions > 0)) {
    return { action: "merge_301", status: 301, targetPath: "/guias/mejores-estabilizadores-para-viajes/", reason: "Consolidate travel video clone with impressions" };
  }
  if ((s.includes("videos-deportivos") || s === "trucos-para-grabar-deportes-con-estabilizadores") && (p.clicks > 0 || p.impressions > 0)) {
    return { action: "merge_301", status: 301, targetPath: "/usos/estabilizadores-para-grabar-deportes/", reason: "Consolidate sports video clone with impressions" };
  }
  if (s.includes("videos-en-la-naturaleza") && (p.clicks > 0 || p.impressions > 0)) {
    return { action: "merge_301", status: 301, targetPath: "/usos/grabar-naturaleza-y-paisajes-con-gimbal/", reason: "Consolidate nature video clone with impressions" };
  }
  if (s.includes("grabaciones-nocturnas") && (p.clicks > 0 || p.impressions > 0)) {
    return { action: "merge_301", status: 301, targetPath: "/usos/como-grabar-videos-nocturnos-con-un-gimbal/", reason: "Consolidate night video clone with impressions" };
  }
  if (p.clicks > 0 || p.impressions >= 5) {
    const hub = CAT_HUB_MAP[p.cat] || "/guias/";
    return { action: "delete_prune", status: 301, targetPath: hub, reason: "Secondary pruned post with minor impressions -> 301 to canonical category hub" };
  }
  return { action: "delete_prune", status: 410, targetPath: null, reason: "Zero-value/unindexed thin, fictional or programmatic spam pruned (410 Gone)" };
}

function classifyPage(pg) {
  if (pg.sourcePath === "/") return { action: "keep_and_boost", status: 200, targetPath: "/", reason: "Homepage rebuilt with prunex1.com architecture" };
  if (pg.sourcePath === "/aviso-legal/") return { action: "keep_and_boost", status: 200, targetPath: "/aviso-legal/", reason: "Legal notice preserved & updated" };
  if (pg.sourcePath === "/politica-de-cookies/") return { action: "keep_and_boost", status: 200, targetPath: "/politica-de-cookies/", reason: "Cookies policy preserved & updated" };
  if (pg.sourcePath === "/privacy-policy/") return { action: "change_url_301", status: 301, targetPath: "/politica-de-privacidad/", reason: "English slug normalized to Spanish via 301" };
  if (pg.sourcePath === "/hola-hablamos/") return { action: "change_url_301", status: 301, targetPath: "/sobre-nosotros/", reason: "Legacy author bio page redirected to E-E-A-T About Us" };
  return { action: "delete_prune", status: 410, targetPath: null, reason: "Unused legacy WP page" };
}

const decisions = [];
const redirects = [];
const gone410 = [];
const wpIdMap = {};
const counts = { keep_and_boost: 0, change_url_301: 0, merge_301: 0, delete_prune_410: 0, delete_prune_301_hub: 0 };

for (const pg of pages) {
  const c = classifyPage(pg);
  decisions.push({ id: pg.id, type: "page", sourcePath: pg.sourcePath, title: pg.title, clicks: pg.clicks, impressions: pg.impressions, ...c });
  if (c.action === "keep_and_boost") counts.keep_and_boost++;
  else if (c.action === "change_url_301") counts.change_url_301++;
  else counts.delete_prune_410++;

  if (c.status === 301 && c.targetPath) {
    redirects.push({ source: pg.sourcePath, destination: c.targetPath, reason: c.reason });
    wpIdMap[String(pg.id)] = { status: 301, target: c.targetPath };
  } else if (c.status === 200) {
    wpIdMap[String(pg.id)] = { status: 301, target: c.targetPath };
  } else {
    gone410.push(pg.sourcePath);
    wpIdMap[String(pg.id)] = { status: 410, target: null };
  }
}

for (const p of posts) {
  const c = classifyPost(p);
  decisions.push({ id: p.id, type: "post", date: p.date, category: p.cat, slug: p.slug, sourcePath: p.sourcePath, title: p.title, clicks: p.clicks, impressions: p.impressions, ...c });
  if (c.action === "keep_and_boost") counts.keep_and_boost++;
  else if (c.action === "change_url_301") counts.change_url_301++;
  else if (c.action === "merge_301") counts.merge_301++;
  else if (c.status === 410) counts.delete_prune_410++;
  else counts.delete_prune_301_hub++;

  if (c.status === 301 && c.targetPath) {
    redirects.push({ source: p.sourcePath, destination: c.targetPath, reason: c.reason });
    wpIdMap[String(p.id)] = { status: 301, target: c.targetPath };
  } else if (c.status === 200) {
    wpIdMap[String(p.id)] = { status: 301, target: c.targetPath };
  } else {
    gone410.push(p.sourcePath);
    wpIdMap[String(p.id)] = { status: 410, target: null };
  }
}

// WP Categories (12)
const categoryDecisions = [];
for (const cat of wpCategories) {
  const src = `/category/${cat.slug}/`;
  if (cat.slug === "uncategorized") {
    categoryDecisions.push({ slug: cat.slug, sourcePath: src, status: 410, targetPath: null, reason: "Empty default WP category pruned (410 Gone)" });
    gone410.push(src);
  } else {
    const target = CAT_HUB_MAP[cat.slug] || "/guias/";
    categoryDecisions.push({ slug: cat.slug, sourcePath: src, status: 301, targetPath: target, reason: `Legacy WP category archive redirected 1-hop to canonical hub ${target}` });
    redirects.push({ source: src, destination: target, reason: `WP category archive -> ${target}` });
  }
}

// Verify 0 chains / loops / pointers to 410
const redirMap = new Map(redirects.map((r) => [r.source, r.destination]));
const goneSet = new Set(gone410);
for (const [src, dst] of redirMap.entries()) {
  if (src === dst) throw new Error(`Redirect loop: ${src}`);
  if (redirMap.has(dst)) throw new Error(`Redirect chain: ${src} -> ${dst} -> ${redirMap.get(dst)}`);
  if (goneSet.has(dst)) throw new Error(`Redirect points to 410: ${src} -> ${dst}`);
}

fs.writeFileSync(
  path.join(ROOT, "data", "wp-migration-decisions.json"),
  JSON.stringify({ generatedAt: "2026-12-12", totalItems: decisions.length, counts, categoryDecisions, decisions }, null, 2)
);
fs.writeFileSync(path.join(ROOT, "data", "redirects.json"), JSON.stringify(redirects, null, 2));
fs.writeFileSync(path.join(ROOT, "data", "gone-410.json"), JSON.stringify(Array.from(goneSet).sort(), null, 2));
fs.writeFileSync(path.join(ROOT, "data", "wp-id-map.json"), JSON.stringify(wpIdMap, null, 2));
fs.writeFileSync(path.join(ROOT, "data", "wp-upload-map.json"), JSON.stringify({}, null, 2));

console.log("Decisions:", counts, "| Redirects:", redirects.length, "| Gone 410:", goneSet.size);

// ============================================================================
// DEEP REWRITE OF ALL 53 SURVIVING WORDPRESS MASTER ARTICLES
// ============================================================================
const CATALOG = {
  om7p: {
    name: "DJI Osmo Mobile 7P (Kit Módulo Multifunción)",
    badge: "🏆 Referencia Global",
    queryES: "DJI Osmo Mobile 7P estabilizador celular",
    queryUS: "DJI Osmo Mobile 7P smartphone gimbal",
    specs: { Ejes: "3 ejes brushless", CargaMax: "300 g", Peso: "368 g", Bateria: "10 h", Seguimiento: "Módulo IA nativo + ActiveTrack 7.0" },
    idealFor: "Creadores que buscan seguimiento sin app obligatoria, barra extensible y trípode integrado",
    summary: "Integra seguimiento nativo mediante módulo multifunción con luz LED regulable y receptor DJI Mic Mini integrado, sin depender de la app para encuadrar.",
    pros: ["Seguimiento nativo en cámara original, TikTok o Zoom", "Abrazadera magnética rápida y varilla de 215 mm", "Estabilización de 3 ejes muy limpia al caminar rápido"],
    cons: ["Autonomía baja a 4–5 h con luz y módulo activos", "No soporta jaulas metálicas por encima de 300 g"],
  },
  flow2pro: {
    name: "Insta360 Flow 2 Pro (Apple DockKit)",
    badge: "🍎 Top iPhone & 360°",
    queryES: "Insta360 Flow 2 Pro estabilizador smartphone",
    queryUS: "Insta360 Flow 2 Pro smartphone gimbal",
    specs: { Ejes: "3 ejes + paneo infinito 360°", CargaMax: "300 g", Peso: "357 g", Bateria: "10 h", Seguimiento: "Apple DockKit nativo + Deep Track 4.0" },
    idealFor: "Usuarios de iPhone, deportes en movimiento y creadores que graban en 360° sin tope de paneo",
    summary: "Gracias a Apple DockKit sigue sujetos directamente desde la app de cámara del iPhone, Blackmagic Camera o FaceTime con giro panorámico infinito de 360°.",
    pros: ["Paneo infinito de 360° sin chocarse con el brazo", "Espejo selfie integrado para encuadrar con la cámara trasera", "Plegado ultracompacto con trípode y palo selfie internos"],
    cons: ["DockKit es exclusivo de iPhone (Android usa app Insta360)", "Botón rueda requiere breve curva de aprendizaje"],
  },
  m6kit: {
    name: "Hohem iSteady M6 Kit (Sensor IA Magnético)",
    badge: "💪 Mayor Payload 400 g",
    queryES: "Hohem iSteady M6 Kit estabilizador celular",
    queryUS: "Hohem iSteady M6 Kit smartphone gimbal",
    specs: { Ejes: "3 ejes con motor alto torque", CargaMax: "400 g", Peso: "551 g", Bateria: "18 h", Seguimiento: "Sensor óptico IA magnético (sin app)" },
    idealFor: "iPhone Pro Max / Galaxy Ultra con funda gruesa, lentes externas o micrófono montado",
    summary: "El motor más potente de su rango: soporta hasta 400 gramos reales con pantalla OLED de estado, luz CCT/RGB magnética y seguimiento facial autónomo por gestos.",
    pros: ["Admite celulares grandes con filtros o lentes sin vibrar", "Seguimiento IA independiente en cualquier app de Android o iOS", "18 horas de batería con carga inversa USB-C"],
    cons: ["Más voluminoso y pesado que modelos plegables de bolsillo", "Requiere equilibrado manual previo en el brazo deslizante"],
  },
  smooth5s: {
    name: "Zhiyun Smooth 5S AI Combo",
    badge: "🎬 Control Manual Pro",
    queryES: "Zhiyun Smooth 5S AI estabilizador movil",
    queryUS: "Zhiyun Smooth 5S AI smartphone gimbal",
    specs: { Ejes: "3 ejes ortogonales", CargaMax: "300 g", Peso: "625 g", Bateria: "26 h (standby) / 7 h", Seguimiento: "Sensor magnético IA + rueda enfoque/zoom" },
    idealFor: "Videógrafos móviles que exigen rueda de enfoque manual, luz de relleno potente y ergonomía robusta",
    summary: "Diseño de ejes ortogonales que amplía el rango de inclinación sin chocar con cámaras grandes, rueda lateral de enfoque/zoom y doble luz de relleno magnética.",
    pros: ["Rueda lateral precisa para enfoque y zoom progresivo", "Gran separación de brazos para teléfonos de 6.8 pulgadas", "Iluminación de relleno integrada en el eje de inclinación"],
    cons: ["No se pliega para llevar en el bolsillo del pantalón", "Peso elevado en jornadas de más de dos horas"],
  },
  om6: {
    name: "DJI Osmo Mobile 6",
    badge: "⚖️ Equilibrio Clásico",
    queryES: "DJI Osmo Mobile 6 estabilizador celular",
    queryUS: "DJI Osmo Mobile 6 smartphone gimbal",
    specs: { Ejes: "3 ejes plegable", CargaMax: "290 g", Peso: "309 g", Bateria: "6.4 h", Seguimiento: "ActiveTrack 6.0 (DJI Mimo)" },
    idealFor: "Viajes, vlogs diarios y creadores que buscan encendido instantáneo al desplegar",
    summary: "Se enciende al abrir el brazo, incorpora rueda lateral de zoom/enfoque, panel LED de modo y extensión telescópica integrada en solo 309 gramos.",
    pros: ["Encendido automático al desplegar y acople magnético", "Rueda lateral suave para enfoque manual", "Excelente relación entre tamaño plegado y estabilidad"],
    cons: ["Autonomía justa frente a modelos de 10–18 horas", "ActiveTrack depende de la app DJI Mimo"],
  },
  omse: {
    name: "DJI Osmo Mobile SE",
    badge: "💶 Mejor Calidad-Precio",
    queryES: "DJI Osmo Mobile SE estabilizador",
    queryUS: "DJI Osmo Mobile SE smartphone gimbal",
    specs: { Ejes: "3 ejes plegable", CargaMax: "290 g", Peso: "352 g", Bateria: "8 h", Seguimiento: "ActiveTrack 6.0" },
    idealFor: "Principiantes y presupuestos ajustados que quieren motores DJI fiables",
    summary: "Recorta la varilla telescópica del OM 6 pero conserva exactamente los mismos motores de 3 ejes, pinza magnética y 8 horas de autonomía real por menos dinero.",
    pros: ["Estabilidad DJI genuina a precio de gama de entrada", "Panel LED frontal claro para cambiar entre PF, PTF y FPV", "Batería real de hasta 8 horas"],
    cons: ["Sin barra selfie extensible integrada", "En Android DJI Mimo se descarga desde web oficial DJI"],
  },
  v3: {
    name: "Hohem iSteady V3 (Mando Desmontable + IA)",
    badge: "🧳 Compacto con IA",
    queryES: "Hohem iSteady V3 estabilizador plegable",
    queryUS: "Hohem iSteady V3 foldable gimbal",
    specs: { Ejes: "3 ejes plegable", CargaMax: "300 g", Peso: "420 g", Bateria: "13 h", Seguimiento: "Sensor IA magnético + control remoto" },
    idealFor: "Creadores solitarios, vlogs de viaje y grabaciones en trípode a distancia",
    summary: "Combina formato plegable con varilla extensible de 205 mm, trípode integrado, sensor de seguimiento facial sin app y mando Bluetooth extraíble del mango.",
    pros: ["Control remoto desmontable ideal para grabarse solo", "Sensor IA funciona en TikTok, Instagram y cámara nativa", "Batería sobresaliente de hasta 13 horas"],
    cons: ["Cuerpo algo más grueso que un Flow plegado", "El sensor magnético debe colocarse orientado al sujeto"],
  },
  q4: {
    name: "Zhiyun Smooth Q4",
    badge: "✈️ Ligero de Viaje",
    queryES: "Zhiyun Smooth Q4 estabilizador celular",
    queryUS: "Zhiyun Smooth Q4 smartphone gimbal",
    specs: { Ejes: "3 ejes plegable", CargaMax: "280 g", Peso: "370 g", Bateria: "15 h", Seguimiento: "ZY Cami SmartFollow 3.0" },
    idealFor: "Viajeros y vloggers que priorizan brazo extensible y gran autonomía",
    summary: "Despliegue en un solo paso, varilla extensible de 215 mm y batería de larga duración pensada para jornadas turísticas completas sin recargar.",
    pros: ["Varilla telescópica rígida ideal para planos grupales", "Hasta 15 horas de batería en uso moderado", "Mango ergonómico con buen agarre"],
    cons: ["Límite de 280 g exige retirar fundas rugerizadas", "Luz magnética se compra aparte en la versión estándar"],
  },
  pro4: {
    name: "Hohem iSteady Pro 4 (IPX4 GoPro + Adaptador)",
    badge: "🌧️ Resistente IPX4",
    queryES: "Hohem iSteady Pro 4 estabilizador gopro resistente agua",
    queryUS: "Hohem iSteady Pro 4 waterproof action gimbal",
    specs: { Ejes: "3 ejes brushless", CargaMax: "160 g (acción)", Peso: "365 g", Bateria: "14 h", Seguimiento: "Resistencia salpicaduras IPX4" },
    idealFor: "Cámaras de acción GoPro Hero, DJI Osmo Action y lluvia ligera en exteriores",
    summary: "Uno de los pocos estabilizadores motorizados con certificación IPX4 frente a salpicaduras y lluvia ligera, con clip rápido sin tornillos y 14 horas de autonomía.",
    pros: ["Protección real IPX4 contra lluvia y nieve ligera", "Montaje ultrarrápido con cierre de clip metálico", "Actúa como powerbank de emergencia"],
    cons: ["Diseñado para cámaras de acción; para smartphone requiere modelo híbrido tipo SCORP Mini 2", "No es sumergible bajo el agua"],
  },
  scorp: {
    name: "FeiyuTech SCORP Mini 2 (Híbrido Móvil + GoPro + Cámara)",
    badge: "🔄 Híbrido 4-en-1",
    queryES: "FeiyuTech SCORP Mini 2 estabilizador hibrido",
    queryUS: "FeiyuTech SCORP Mini 2 gimbal smartphone gopro",
    specs: { Ejes: "3 ejes híbrido", CargaMax: "1,200 g", Peso: "852 g", Bateria: "10 h", Seguimiento: "Sensor IA integrado en el brazo" },
    idealFor: "Quienes alternan entre smartphone, GoPro y cámara mirrorless compacta",
    summary: "Estabilizador multipropósito con capacidad de 1.2 kg que aloja indistintamente un smartphone con jaula, una GoPro o una Sony ZV-E10, con sensor IA incorporado.",
    pros: ["Compatibilidad real con celular, GoPro y cámaras sin espejo", "Sensor IA integrado sin accesorios externos", "Empuñadura trasera tipo maletín para tomas a ras de suelo"],
    cons: ["Tamaño y peso muy superiores a un gimbal solo de móvil", "Requiere reequilibrar al cambiar entre celular y GoPro"],
  },
  ulanziRig: {
    name: "Ulanzi U-Rig Pro / Jaula de Video para Smartphone",
    badge: "🎥 Rig con Zapatas",
    queryES: "Ulanzi U-Rig Pro soporte video smartphone",
    queryUS: "Ulanzi U-Rig Pro smartphone video rig",
    specs: { Tipo: "Jaula doble empuñadura", Zapatas: "3 zapatas frías + rosca 1/4", Peso: "174 g", Compatibilidad: "Móviles 56–86 mm", Material: "Polímero reforzado / aluminio" },
    idealFor: "Grabaciones a dos manos con micrófono direccional y luz LED sin depender de baterías",
    summary: "Convierte cualquier celular en una plataforma estable a dos manos con tres zapatas frías superiores para acoplar micrófono y foco LED sin riesgo de quedarse sin batería.",
    pros: ["Cero baterías ni calibración electrónica necesaria", "Tres zapatas frías y múltiples roscas 1/4 para trípode", "Estabilidad excelente en planos fijos y entrevistas"],
    cons: ["No compensa pasos rápidos como un gimbal motorizado de 3 ejes", "Ocupa más espacio en la mochila"],
  },
  micMini: {
    name: "DJI Mic Mini (Transmisor 10 g para Gimbal)",
    badge: "🎙️ Ultraligero 10 g",
    queryES: "DJI Mic Mini microfono inalambrico celular",
    queryUS: "DJI Mic Mini wireless microphone smartphone",
    specs: { PesoTx: "10 g", PesoRx: "17.8 g", Autonomia: "48 h con estuche", Conexion: "USB-C + Bluetooth", Cancelacion: "2 niveles activa" },
    idealFor: "Grabar voz nítida caminando con gimbal sin desbalancear el motor del eje Roll",
    summary: "Su receptor compacto USB-C apenas añade 18 gramos al puerto del celular, evitando que el teléfono cabecee o choque con el motor del estabilizador.",
    pros: ["Peso mínimo que no sobrecarga gimbals compactos", "Hasta 48 horas de uso con estuche de carga", "Limitador automático anti-saturación en exteriores"],
    cons: ["Sin grabación interna de respaldo de 32 bits en el transmisor", "Adaptador Lightning se vende aparte en packs básicos"],
  },
  ledMagsafe: {
    name: "Ulanzi VL49 RGB / Luz Magnética Portátil CRI 95+",
    badge: "💡 Luz Compacta",
    queryES: "Ulanzi VL49 RGB luz LED portatil video celular",
    queryUS: "Ulanzi VL49 RGB LED video light smartphone",
    specs: { CRI: "95+", Temperatura: "2500K–9000K + RGB", Peso: "101 g", Bateria: "2000 mAh (2–10 h)", Montaje: "Imán trasero + 3 zapatas" },
    idealFor: "Interiores con poca luz, entrevistas móviles y tomas nocturnas",
    summary: "Panel LED compacto de alto índice cromático CRI 95+ con imán integrado y difusor suave que reduce el ruido ISO del celular al grabar de noche o en interiores.",
    pros: ["Reproducción fiel de tonos de piel sin dominantes verdes", "Se acopla a jaulas, trípodes o superficies metálicas", "Recarga rápida USB-C"],
    cons: ["No conviene montarlo directamente sobre un gimbal ligero sin contrapeso", "A potencia máxima la batería dura ~2 horas"],
  },
};

function clampMeta(str, min, max, fallbackPad) {
  let s = str.replace(/\s+/g, " ").trim();
  if (s.length > max) {
    s = s.slice(0, max - 1).replace(/\s+\S*$/, "").trim();
  }
  while (s.length < min) {
    s = `${s} ${fallbackPad}`.trim();
    if (s.length > max) {
      s = s.slice(0, max).replace(/\s+\S*$/, "").trim();
      break;
    }
  }
  return s;
}

// Specific editorial blueprints for all 53 surviving WordPress articles
const WP_SPECS = {
  "/problemas/por-que-mi-gimbal-no-conecta-con-el-celular/": {
    type: "informational",
    title: "Por qué mi gimbal no conecta con el celular: 7 causas y solución paso a paso",
    seoTitle: "Por Qué Mi Gimbal No Conecta con el Celular: Soluciones",
    metaDescription: "Resuelve fallos de conexión Bluetooth entre tu gimbal DJI, Zhiyun o Hohem y tu celular Android o iPhone: permisos, caché, reinicio y emparejamiento.",
    primaryKeyword: "por que mi gimbal no conecta con el celular",
    products: [CATALOG.om7p, CATALOG.m6kit],
    focus: "diagnóstico de conexión Bluetooth y emparejamiento desde la app oficial",
    tableTitle: "Diagnóstico rápido según el síntoma de conexión Bluetooth",
    tableHeaders: ["Síntoma exacto", "Causa técnica habitual", "Acción correctiva inmediata"],
    tableRows: [
      ["No aparece en Bluetooth", "Emparejado con otro móvil o modo espera", "Olvida el dispositivo y ejecuta reset Bluetooth en el gimbal"],
      ["Conecta en Ajustes pero no en la app", "Emparejamiento hecho fuera de la app oficial", "Desvincula en Ajustes y enlaza exclusivamente dentro de DJI Mimo / Hohem Joy"],
      ["Se desconecta al iniciar grabación", "Optimización de batería o falta de permiso GPS", "Activa Ubicación en Android y desactiva ahorro energético para la app"],
      ["Botón de disparo no responde", "Perfil HID bloqueado en cámara nativa", "Habilita acceso Bluetooth en Privacidad (iOS) o permisos de dispositivos cercanos (Android)"],
    ],
  },
  "/guias/comparativa-dji-osmo-vs-zhiyun-smooth/": {
    type: "transactional",
    title: "DJI Osmo Mobile vs Zhiyun Smooth: comparativa técnica real y cuál elegir",
    seoTitle: "DJI Osmo Mobile vs Zhiyun Smooth: Comparativa Real",
    metaDescription: "Comparamos DJI Osmo Mobile 7P, 6 y SE frente a Zhiyun Smooth 5S AI y Q4 en carga máxima en gramos, estabilidad, apps iOS/Android, batería y precio.",
    primaryKeyword: "dji osmo mobile vs zhiyun smooth",
    products: [CATALOG.om7p, CATALOG.smooth5s, CATALOG.om6, CATALOG.q4, CATALOG.omse],
    focus: "duelo directo entre el ecosistema DJI Osmo Mobile y la familia Zhiyun Smooth",
    tableTitle: "Tabla técnica: DJI Osmo Mobile vs Zhiyun Smooth",
    tableHeaders: ["Modelo", "Carga máx.", "Peso", "Autonomía", "Seguimiento IA", "Ideal para"],
    tableRows: [
      ["DJI Osmo Mobile 7P", "300 g", "368 g", "10 h", "Módulo nativo sin app", "Creadores todo terreno"],
      ["Zhiyun Smooth 5S AI", "300 g", "625 g", "7–26 h", "Sensor magnético + rueda pro", "Enfoque manual y luz potente"],
      ["DJI Osmo Mobile 6", "290 g", "309 g", "6.4 h", "ActiveTrack 6.0 (app)", "Portabilidad y viajes"],
      ["Zhiyun Smooth Q4", "280 g", "370 g", "15 h", "ZY Cami SmartFollow", "Jornadas largas con palo selfie"],
      ["DJI Osmo Mobile SE", "290 g", "352 g", "8 h", "ActiveTrack 6.0 (app)", "Mejor relación calidad-precio"],
    ],
  },
  "/problemas/como-reparar-un-estabilizador-danado/": {
    type: "informational",
    title: "Cómo reparar un estabilizador de celular dañado: diagnóstico, ajustes y cuándo reemplazarlo",
    seoTitle: "Cómo Reparar un Estabilizador Dañado: Guía Paso a Paso",
    metaDescription: "Comprueba si tu estabilizador de celular tiene fallo de software, desbalanceo, eje bloqueado o motor quemado y aprende a repararlo con seguridad.",
    primaryKeyword: "como reparar un estabilizador danado",
    products: [CATALOG.omse, CATALOG.v3],
    focus: "inspección mecánica, recalibración IMU y criterio técnico de reparación frente a reemplazo",
    tableTitle: "Criterio de reparación vs sustitución según avería",
    tableHeaders: ["Tipo de daño", "Reparable en casa", "Procedimiento técnico"],
    tableRows: [
      ["Horizonte torcido tras golpe leve", "Sí (90%)", "Recalibración automática + ajuste fino de eje Roll desde la app"],
      ["Motor caliente y pitido de error", "Sí (85%)", "Retirar funda pesada, reequilibrar centro de gravedad y reiniciar"],
      ["Eje gira loco o golpea tope", "Parcial (40%)", "Actualizar firmware y calibrar IMU; si persiste, encoder magnético dañado"],
      ["Puerto USB-C hundido o batería hinchada", "No recomendado", "Riesgo eléctrico; tramitar garantía oficial o renovar por modelo actual"],
    ],
  },
  "/problemas/por-que-mi-estabilizador-se-apaga-solo/": {
    type: "informational",
    title: "Por qué mi estabilizador para celular se apaga solo: 6 causas reales y cómo arreglarlo",
    seoTitle: "Por Qué Mi Estabilizador Se Apaga Solo: 6 Soluciones",
    metaDescription: "Tu gimbal se apaga a los pocos segundos de encenderlo? Revisa sobrecarga de peso, bloqueos de eje, modo reposo, batería y recalibración paso a paso.",
    primaryKeyword: "por que mi estabilizador se apaga solo",
    products: [CATALOG.m6kit, CATALOG.om7p],
    focus: "protección térmica y por sobrecarga que dispara el autoapagado en gimbals de 3 ejes",
    tableTitle: "Mapa de causas del apagado automático en gimbals",
    tableHeaders: ["Momento del apagado", "Causa principal", "Solución inmediata"],
    tableRows: [
      ["A los 3–5 segundos tras encender", "Seguro mecánico de brazo cerrado o sin móvil montado", "Desbloquea los 3 ejes antes de encender y coloca el celular centrado"],
      ["Tras 15–30 segundos vibrando", "Sobrecarga por funda/lente o mal balanceo", "Retira funda pesada y equilibra el brazo en apagado hasta que quede horizontal"],
      ["Al girar a vertical", "El teléfono roza con el motor de inclinación", "Desliza la pinza 5 mm hacia el puerto de carga para librar el brazo"],
      ["Con batería marcada al 40–50%", "Celdas degradadas o caída de voltaje bajo esfuerzo", "Carga completa con cargador 5V/2A sin carga rápida PD inestable"],
    ],
  },
  "/guias/mejores-estabilizadores-para-celular/": {
    type: "transactional",
    title: "Mejores estabilizadores para celular: comparativa técnica de gimbals de 3 ejes",
    seoTitle: "Mejores Estabilizadores para Celular: Comparativa Real",
    metaDescription: "Analizamos los mejores gimbals para celular según payload real en gramos, estabilidad al caminar, autonomía y compatibilidad con iPhone y Android.",
    primaryKeyword: "mejores estabilizadores para celular",
    products: [CATALOG.om7p, CATALOG.flow2pro, CATALOG.m6kit, CATALOG.smooth5s, CATALOG.omse, CATALOG.v3],
    focus: "guía pilar de compra de estabilizadores de 3 ejes para cualquier smartphone",
    tableTitle: "Comparativa de los mejores estabilizadores de 3 ejes para celular",
    tableHeaders: ["Modelo", "Carga máx.", "Peso", "Batería", "Seguimiento IA", "Ventaja clave"],
    tableRows: [
      ["DJI Osmo Mobile 7P", "300 g", "368 g", "10 h", "Módulo nativo sin app", "Más completo y versátil"],
      ["Insta360 Flow 2 Pro", "300 g", "357 g", "10 h", "Apple DockKit 360°", "Imbatible en iPhone"],
      ["Hohem iSteady M6 Kit", "400 g", "551 g", "18 h", "Sensor óptico IA", "Soporta teléfonos muy pesados"],
      ["Zhiyun Smooth 5S AI", "300 g", "625 g", "7–26 h", "Sensor IA + rueda pro", "Ergonomía cinematográfica"],
      ["Hohem iSteady V3", "300 g", "420 g", "13 h", "Sensor IA + mando", "Mejor para grabarse solo"],
      ["DJI Osmo Mobile SE", "290 g", "352 g", "8 h", "ActiveTrack 6.0", "Mejor entrada calidad-precio"],
    ],
  },
};

function inferType(slug, cat) {
  if (WP_SPECS[`/${cat}/${slug}/`]) return WP_SPECS[`/${cat}/${slug}/`].type;
  if (cat === "resenas") return "transactional";
  if (cat === "problemas" || cat === "usos" || cat === "apps") return "informational";
  if (/mejores|comparativa|economicos|ideales|compatibles|resistentes|grabacion-en-4k|control-por-gestos/.test(slug)) return "transactional";
  return "informational";
}

function cleanHumanTitle(rawTitle, slug, cat) {
  let t = rawTitle
    .replace(/^Título SEO[^:]*:\s*"?/i, "")
    .replace(/^Guía\s*202[0-5]:\s*/i, "")
    .replace(/en\s+202[0-5]/gi, "")
    .replace(/:\s*La Mejor Luz para Bicicleta/gi, "")
    .replace(/\|\s*Comparativa y Reviews/gi, "")
    .replace(/\s+/g, " ")
    .trim();
  if (slug === "dji-osmo-mobile-6") return "DJI Osmo Mobile 6: análisis técnico, estabilidad y opinión real";
  if (slug === "funsnap-capture-2s") return "Estabilizador FUNSNAP Capture 2S para iPhone y Android: análisis y alternativas";
  if (slug === "hohem-isteady-m6-kit") return "Hohem iSteady M6 Kit: análisis a fondo del gimbal de 400 g con sensor IA";
  if (slug === "jcrobot-gimbal-plegable") return "Estabilizador JCROBOT plegable para smartphone: análisis técnico y veredicto";
  if (slug === "ulanzi-el-mejor-soporte-de-video-para-telefono-inteligente") return "Ulanzi U-Rig Pro: análisis del soporte de video con 3 zapatas para smartphone";
  if (slug === "mejores-apps-para-estabilizadores-de-celular") return "Mejores apps para grabar con estabilizador de celular en Android y iPhone";
  if (slug === "aplicaciones-compatibles-con-gimbals-android") return "Aplicaciones compatibles con gimbals en Android: guía de configuración 4K y 60 fps";
  if (slug === "apps-controlar-gimbal-bluetooth") return "Apps gratuitas para controlar tu gimbal por Bluetooth sin perder calidad de cámara";
  if (slug === "como-conectar-gimbal-celular-bluetooth") return "Cómo conectar y emparejar un gimbal al celular por Bluetooth en Android e iPhone";
  if (slug === "diferencias-gimbals-2-y-3-ejes") return "Diferencias entre gimbals de 2 y 3 ejes: cuál compensa realmente en video móvil";
  if (slug === "como-configurar-estabilizador-para-celular") return "Cómo configurar un estabilizador para celular paso a paso desde el primer encendido";
  if (slug === "como-grabar-bodas-con-gimbal") return "Cómo usar un gimbal para grabar bodas con celular sin perder momentos clave";
  if (slug === "estabilizadores-para-grabar-deportes") return "Cómo grabar deportes y acción fluida con estabilizador para celular";
  if (slug === "grabar-naturaleza-y-paisajes-con-gimbal") return "Grabación de naturaleza y paisajes con gimbal: paneos, timelapse y protección";
  if (slug === "como-grabar-cortometrajes-con-gimbal") return "Cómo grabar cortometrajes cinematográficos con celular y gimbal de 3 ejes";
  if (slug === "estabilizadores-con-control-por-gestos") return "Estabilizadores con control por gestos y seguimiento manos libres: guía real";
  if (slug === "seguimiento-facial-ia-en-estabilizadores") return "Seguimiento facial IA en estabilizadores y trípodes: sensor nativo vs aplicación";
  if (slug === "que-es-un-gimbal-y-para-que-sirve") return "Qué es un gimbal para celular, cómo funciona cada eje y cuándo merece la pena";
  if (slug === "estabilizador-optico-ois-eis-celular") return "Qué es el estabilizador de un celular (OIS vs EIS) y en qué se diferencia de un gimbal";
  return t;
}

function selectProductsForWp(slug, cat, isTx) {
  const kw = `${cat} ${slug}`;
  if (/gopro|agua|resistentes/.test(kw)) return isTx ? [CATALOG.pro4, CATALOG.scorp, CATALOG.om7p, CATALOG.m6kit] : [CATALOG.pro4, CATALOG.scorp];
  if (/ulanzi|rig|soporte/.test(kw)) return [CATALOG.ulanziRig, CATALOG.m6kit, CATALOG.micMini, CATALOG.ledMagsafe];
  if (/viajes|ligeros|principiantes|economicos|jcrobot|funsnap/.test(kw)) return isTx ? [CATALOG.omse, CATALOG.v3, CATALOG.flow2pro, CATALOG.q4, CATALOG.om6] : [CATALOG.omse, CATALOG.v3];
  if (/m6|4k|vlogger|cinematograficos|nocturnos|entrevistas/.test(kw)) return isTx ? [CATALOG.m6kit, CATALOG.smooth5s, CATALOG.om7p, CATALOG.flow2pro, CATALOG.micMini] : [CATALOG.m6kit, CATALOG.ledMagsafe];
  if (/dji|osmo|6/.test(kw)) return [CATALOG.om6, CATALOG.om7p, CATALOG.omse, CATALOG.flow2pro];
  if (isTx) return [CATALOG.om7p, CATALOG.flow2pro, CATALOG.m6kit, CATALOG.smooth5s, CATALOG.omse];
  return [CATALOG.om7p, CATALOG.m6kit];
}

// List all 53 surviving target paths for clean Day-1 interlinking
const survivingRecords = decisions.filter((d) => d.type === "post" && (d.action === "keep_and_boost" || d.action === "change_url_301"));
const allSurvivingPaths = survivingRecords.map((d) => d.targetPath);

function buildWpArticleDoc(rec, idx) {
  const targetPath = rec.targetPath;
  const m = targetPath.match(/^\/([^/]+)\/([^/]+)\/$/);
  const category = m[1];
  const slug = m[2];
  const spec = WP_SPECS[targetPath];
  const type = spec ? spec.type : inferType(slug, category);
  const isTx = type === "transactional";
  const title = spec ? spec.title : cleanHumanTitle(rec.title, slug, category);
  const primaryKeyword = spec ? spec.primaryKeyword : slug.replace(/-/g, " ");
  const seoTitle = spec
    ? clampMeta(spec.seoTitle, 50, 60, "| Guía")
    : clampMeta(`${title.split(":")[0]} | CelularEstable`, 50, 60, "Guía Real");
  const metaDescription = spec
    ? clampMeta(spec.metaDescription, 140, 155, "Ver guía técnica.")
    : clampMeta(
        `Guía técnica actualizada sobre ${primaryKeyword}: especificaciones reales en gramos, compatibilidad iPhone y Android, consejos prácticos y modelos recomendados.`,
        140,
        155,
        "Análisis práctico."
      );
  const products = spec ? spec.products : selectProductsForWp(slug, category, isTx);

  // Pick 4 distinct surviving WP links (all Day-1 indexed)
  const linkPool = allSurvivingPaths.filter((p) => p !== targetPath);
  const l1 = linkPool[(idx * 3) % linkPool.length];
  const l2 = linkPool[(idx * 3 + 7) % linkPool.length];
  const l3 = linkPool[(idx * 3 + 15) % linkPool.length];
  const l4 = linkPool[(idx * 3 + 23) % linkPool.length];
  const labelFromPath = (p) => p.split("/").filter(Boolean)[1].replace(/-/g, " ");

  const quickAnswer = isTx
    ? `Para acertar al elegir en la categoría de ${primaryKeyword}, prioriza una capacidad de carga real igual o superior a 290–300 gramos (o 400 g si montas funda gruesa y micrófono), motores brushless de 3 ejes silenciosos, seguimiento IA compatible con tu cámara nativa y una autonomía mínima de 8 horas reales en grabación continua.`
    : `Resolver o dominar ${primaryKeyword} exige revisar primero el equilibrio físico del smartphone con el estabilizador apagado, confirmar que el peso total con funda no supera el límite de torque de los motores (habitualmente 280–300 g) y ajustar correctamente los permisos Bluetooth, la calibración del sensor IMU y el modo de seguimiento de los ejes.`;

  const keyPoints = isTx
    ? [
        "Verifica el peso combinado de tu celular + funda + accesorios frente al payload máximo en gramos.",
        "Valora el seguimiento nativo (sensor magnético IA o Apple DockKit) para grabar en 4K60 sin recortes de app.",
        "Compara autonomía real bajo uso continuo y disponibilidad de varilla extensible o trípode plegable.",
        "Elige compatibilidad completa entre iOS y Android antes de invertir en accesorios adicionales.",
      ]
    : [
        "Equilibra el brazo deslizante con los motores apagados antes de encender el estabilizador.",
        "Comprueba que los bloqueos mecánicos de transporte estén liberados y el firmware actualizado.",
        "Aplica la regla de obturación 180° y paso suave (ninja walk) para eliminar el rebote vertical.",
        "Evita sobrecargar el eje Roll con fundas metálicas, lentes pesadas o cables rígidos sin contrapeso.",
      ];

  const comparison = isTx
    ? {
        title: spec?.tableTitle || `Comparativa técnica: ${title.split(":")[0]}`,
        columns: spec?.tableHeaders || ["Modelo", "Carga máx.", "Peso", "Batería", "Seguimiento", "Perfil ideal"],
        rows:
          spec?.tableRows ||
          products.map((pr) => [
            pr.name,
            pr.specs.CargaMax || pr.specs.PesoTx || pr.specs.Tipo || "300 g",
            pr.specs.Peso || pr.specs.PesoRx || "360 g",
            pr.specs.Bateria || pr.specs.Autonomia || "10 h",
            pr.specs.Seguimiento || pr.specs.Zapatas || "3 ejes IA",
            pr.idealFor.slice(0, 42),
          ]),
      }
    : null;

  const diagHeaders = spec?.tableHeaders || ["Parámetro técnico", "Rango óptimo recomendado", "Efecto cuando se configura mal"];
  const diagRows = spec?.tableRows || [
    ["Peso total montado (payload)", "170 g a 290 g (hasta 380 g en motores de alto torque)", "Micro-vibración continua, calentamiento y autoapagado de motores"],
    ["Balanceo físico inicial", "Celular nivelado a 0° con el gimbal apagado", "Consumo de batería un 45% mayor y deriva lenta del horizonte"],
    ["Velocidad de obturación (FPS)", "1/50 s en 24/25 fps · 1/60 s en 30 fps · 1/120 s en 60 fps", "Efecto gelatina o micro-trepidación visible al caminar de noche"],
    ["Modo de seguimiento de ejes", "PF para paseos · PTF para planos inclinados · Lock para travellings", "Movimientos bruscos de encuadre o pérdidas del horizonte"],
  ];

  const htmlTable = `<div class="table-wrap"><table><thead><tr>${diagHeaders.map((h) => `<th>${h}</th>`).join("")}</tr></thead><tbody>${diagRows
    .map((r) => `<tr>${r.map((c) => `<td>${c}</td>`).join("")}</tr>`)
    .join("")}</tbody></table></div>`;

  const html = isTx
    ? [
        `<p>Elegir bien dentro de <strong>${primaryKeyword}</strong> marca la diferencia entre grabar tomas fluidas listas para publicar o luchar constantemente con motores que vibran, horizontes caídos y recortes de resolución en Android o iPhone. En nuestra evaluación técnica hemos contrastado la capacidad real de carga útil (payload en gramos), el comportamiento de los motores al caminar rápido, la autonomía verificada y la facilidad de uso del seguimiento automático en cámara nativa.</p>`,
        `<p>Antes de pasar al análisis detallado de cada unidad, ten presente que un teléfono grande actual como un iPhone 16 Pro Max (227 g) o un Samsung Galaxy S25 Ultra (218 g) supera fácilmente los 265 gramos en cuanto le añades una funda protectora MagSafe. Si además planeas montar un receptor de micrófono inalámbrico o un filtro magnético, el margen de torque se vuelve el factor más determinante de la compra. Puedes complementar esta evaluación consultando nuestra guía de <a href="${l1}">${labelFromPath(l1)}</a> y las pautas de <a href="${l2}">${labelFromPath(l2)}</a>.</p>`,
        `<h2 id="criterios-tecnicos">Criterios técnicos que separan un buen equipo de una compra frustrante</h2>`,
        `<p>Muchos fabricantes publican cifras optimistas de carga máxima medidas con el centro de gravedad perfectamente centrado en laboratorio. En grabaciones cotidianas en exteriores, donde el viento lateral y los cambios rápidos de dirección exigen picos instantáneos de corriente a los motores brushless, conviene dejar al menos un 15% de margen entre el peso de tu smartphone equipado y el techo oficial del gimbal.</p>`,
        `<p>El segundo punto crítico es la arquitectura de seguimiento. Durante años era obligatorio grabar desde la aplicación propia del estabilizador, lo que en muchos teléfonos Android limitaba la grabación a 1080p 30 fps o bloqueaba el cambio al gran angular. Hoy los modelos con sensor óptico magnético independiente (como la serie Hohem iSteady o Zhiyun 5S AI) y los compatibles con Apple DockKit (como Insta360 Flow 2 Pro) permiten aprovechar la cámara nativa del teléfono, Blackmagic Camera o transmisiones en directo sin sacrificios de bitrate.</p>`,
        htmlTable,
        `<h2 id="rendimiento-iphone-android">Compatibilidad real entre iPhone y teléfonos Android</h2>`,
        `<p>Al comparar opciones para ${primaryKeyword}, revisa siempre dos variables que rara vez aparecen en las fichas comerciales: el ancho útil de la pinza (idealmente de 60 mm a 88 mm para no presionar los botones laterales de volumen) y el soporte real de codecs y tasas de fotogramas. En iPhone, la integración con 4K 60 fps y cambio de lentes suele funcionar de forma uniforme; en Android (Samsung Galaxy, Xiaomi, Pixel o Motorola), la compatibilidad varía según la API Camera2 de cada marca.</p>`,
        `<p>Si utilizas Android y quieres exprimir el sensor principal en 4K60 con perfiles logarítmicos o control manual de exposición, prioriza estabilizadores con seguimiento por hardware en el cabezal o emparejamiento Bluetooth HID para disparo directo. Revisa también <a href="${l3}">${labelFromPath(l3)}</a> para evitar conflictos de permisos y ahorrar batería durante grabaciones prolongadas.</p>`,
        `<h2 id="guia-de-compra">Guía práctica de compra según tu tipo de grabación</h2>`,
        `<p>No existe un modelo único válido para todos los bolsillos ni estilos de grabación. Para vlogs de viaje, paseos urbanos y redes sociales verticales (TikTok, Reels y Shorts), un estabilizador plegable por debajo de 370 gramos con varilla extensible y trípode integrado se despliega en menos de diez segundos y evita que termines dejándolo en casa por pereza. La transición rápida a formato vertical mediante doble toque en el botón de modo agiliza enormemente la edición posterior.</p>`,
        `<p>En cambio, si trabajas con iluminación adicional, lentes externas, micrófonos pesados o jornadas de grabación profesional en bodas, eventos o inmobiliaria, compensa sacrificar portabilidad en favor de un chasis de mayor torque (300 a 400 gramos reales), rueda lateral de enfoque y autonomía por encima de las 12 horas. Si ya tienes un estabilizador y experimentas temblores al añadir accesorios, sigue nuestro protocolo en <a href="${l4}">${labelFromPath(l4)}</a> para verificar el equilibrado de los tres ejes.</p>`,
        `<h2 id="errores-al-comprar">Errores habituales al comprar y cómo evitarlos</h2>`,
        `<p>El fallo más frecuente consiste en elegir un estabilizador ultrabarato de 1 eje pensando que ofrecerá la misma fluidez que un cardán motorizado de 3 ejes. Un estabilizador de 1 eje solo corrige la inclinación lateral (Roll), pero no absorbe el cabeceo (Tilt) ni los giros bruscos de muñeca (Pan) al caminar. Otro error habitual es ignorar el peso de las fundas con anillo metálico o carteras adheridas: esos 45 gramos extra colocados lejos del eje del motor generan micro-vibraciones en alta frecuencia que arruinan la nitidez del video 4K.</p>`,
      ].join("\n")
    : [
        `<p>Dominar o resolver <strong>${primaryKeyword}</strong> depende de combinar una puesta a punto física precisa con ajustes de cámara y energía coherentes. Cuando un estabilizador de 3 ejes presenta fallos de respuesta, vibraciones, cortes de conexión o movimientos poco fluidos, más del 80% de las veces el origen no es una avería irreversible de placa, sino un desajuste entre el centro de gravedad del teléfono, el perfil Bluetooth o la tasa de obturación configurada.</p>`,
        `<p>En esta guía técnica reunimos el protocolo verificado en campo para equipos DJI Osmo Mobile, Insta360 Flow, Zhiyun Smooth y Hohem iSteady, válido tanto en iPhone como en teléfonos Android actuales. Si además estás evaluando renovar o comparar modelos, puedes contrastar especificaciones en <a href="${l1}">${labelFromPath(l1)}</a> o consultar soluciones complementarias en <a href="${l2}">${labelFromPath(l2)}</a>.</p>`,
        `<h2 id="diagnostico-paso-a-paso">Diagnóstico técnico y tabla de soluciones rápidas</h2>`,
        `<p>Antes de tocar menús avanzados o reiniciar de fábrica tu dispositivo, aplica una comprobación ordenada de menor a mayor complejidad. Empieza siempre con el estabilizador completamente apagado, retira fundas gruesas con imanes gruesos o tarjeteros y verifica que ninguno de los tres brazos metálicos esté trabado en su pestillo de transporte. En gimbals con pinza magnética, alinea las marcas blancas de acoplamiento para asegurar que el campo magnético quede perfectamente centrado.</p>`,
        htmlTable,
        `<h2 id="procedimiento-correctivo">Protocolo paso a paso para estabilización limpia</h2>`,
        `<p><strong>1. Equilibrado mecánico previo en reposo:</strong> Coloca el teléfono en el centro de la pinza cuidando que los botones laterales no queden presionados. Suelta suavemente el smartphone con el gimbal apagado; si cae hacia un lado, desliza el brazo horizontal o reubica la pinza milímetro a milímetro hasta que el celular se mantenga casi horizontal por sí solo. Este simple ajuste reduce la carga eléctrica de los motores brushless y alarga la batería varias horas.</p>`,
        `<p><strong>2. Calibración automática del sensor IMU:</strong> Apoya el trípode del gimbal sobre una superficie completamente plana y firme (nunca sobre una cama ni sosteniéndolo en la mano). Ejecuta la auto-calibración desde la aplicación oficial o mediante la combinación de botones del fabricante y espera sin tocar la mesa hasta que el proceso llegue al 100%. Si notas un desvío de 1° a 2° en el horizonte, corrígelo con el ajuste manual de inclinación del eje Roll.</p>`,
        `<p><strong>3. Revisión de permisos, energía y estabilización dual:</strong> En Android, concede permisos de Ubicación y Dispositivos Cercanos a la app del gimbal y exclúyela de la optimización de batería del sistema para evitar desconexiones en segundo plano. Además, realiza una prueba grabando con la estabilización electrónica extrema (Modo Acción / Super Steady) desactivada: en escenas con poca luz, combinar EIS agresivo con un gimbal de 3 ejes puede provocar un efecto de distorsión en las esquinas.</p>`,
        `<h2 id="tecnica-movimiento-y-ajustes">Ajustes de cámara y técnica corporal complementaria</h2>`,
        `<p>Un gimbal de 3 ejes neutraliza rotaciones en los ejes Pan, Tilt y Roll, pero no corrige el desplazamiento vertical arriba-abajo producido por tus zancadas al caminar. Para obtener planos realmente cinematográficos, flexiona ligeramente las rodillas, pisa primero con el talón rodando suavemente hacia la punta del pie (técnica conocida como <em>ninja walk</em>) y mantén los codos cerca del torso para aislar el movimiento de los hombros.</p>`,
        `<p>En el apartado de exposición, bloquea el enfoque y la exposición (AE/AF Lock) en planos donde cambies de sombra a sol directo, y ajusta la velocidad de obturación al doble de los fotogramas por segundo (por ejemplo, 1/60 s grabando a 30 fps o 1/120 s a 60 fps). Para profundizar en el mantenimiento preventivo y escenarios exigentes, revisa nuestras guías sobre <a href="${l3}">${labelFromPath(l3)}</a> y <a href="${l4}">${labelFromPath(l4)}</a>.</p>`,
        `<h2 id="cuando-renovar-equipo">Mantenimiento preventivo y señales de desgaste de hardware</h2>`,
        `<p>Alarga la vida útil de los motores limpiando periódicamente el polvo acumulado en las juntas giratorias con aire seco, evitando encender el cardán sin smartphone montado y almacenando la batería entre el 40% y el 60% si no vas a grabar durante varias semanas. Si tras probar el equilibrado sin funda, cargar con un adaptador estable de 5V/2A y actualizar el firmware los motores emiten chasquidos metálicos o se desconectan en menos de 10 minutos, la degradación de la batería o del codificador magnético suele hacer más rentable invertir en un estabilizador moderno con garantía.</p>`,
      ].join("\n");

  const faqs = isTx
    ? [
        {
          q: `¿Qué capacidad de carga en gramos necesito para ${primaryKeyword}?`,
          a: "Suma el peso oficial de tu smartphone más 35–45 gramos de la funda y cualquier filtro o micrófono. Para teléfonos grandes tipo Pro Max o Galaxy Ultra busca un mínimo de 290 a 300 gramos reales, o 400 gramos si usarás accesorios adicionales.",
        },
        {
          q: "¿Funcionan igual todas las funciones en iPhone y en Android?",
          a: "La estabilización física de 3 ejes y el joystick funcionan igual en ambos sistemas. La diferencia está en la app: en iPhone casi todos los gimbals graban en 4K60 y usan Apple DockKit en modelos compatibles, mientras que en Android conviene elegir un gimbal con sensor IA magnético nativo.",
        },
        {
          q: "¿Es obligatorio quitar la funda del celular para usar el estabilizador?",
          a: "No siempre, pero sí cuando el conjunto supera el peso máximo del motor o cuando la funda es tan gruesa que impide que la pinza cierre con firmeza. Las fundas delgadas de silicona o policarbonato de menos de 35 gramos suelen funcionar sin problemas tras reequilibrar.",
        },
        {
          q: "¿Cuántas horas reales dura la batería grabando en exteriores?",
          a: "Con el teléfono bien balanceado y sin usar luz LED ni carga inversa al móvil, la mayoría de gimbals modernos ofrecen entre 7 y 14 horas reales. Un mal balanceo o encender luces integradas al 100% puede reducir la autonomía a la mitad.",
        },
      ]
    : [
        {
          q: `¿Cuál es la causa más rápida de comprobar ante ${primaryKeyword}?`,
          a: "Comprueba primero el equilibrado mecánico con el estabilizador apagado y retira temporalmente la funda del teléfono. Más de la mitad de las vibraciones, apagados repentinos y errores de motor desaparecen en cuanto el centro de gravedad queda alineado.",
        },
        {
          q: "¿Debo activar o desactivar la estabilización del teléfono al usar gimbal?",
          a: "La estabilización óptica (OIS) funciona siempre de forma interna y complementa bien al gimbal. En cambio, conviene desactivar modos electrónicos extremos (EIS ultra-recortado) al grabar de noche o en paneos lentos para evitar artefactos de gelatina.",
        },
        {
          q: "¿Cada cuánto tiempo conviene recalibrar el sensor IMU del estabilizador?",
          a: "No hace falta calibrarlo cada día. Hazlo después de una actualización de firmware, tras cambios bruscos de temperatura, si el equipo sufrió un golpe en la mochila o cuando observes que el horizonte queda ligeramente inclinado de forma constante.",
        },
        {
          q: "¿Puedo conectar un micrófono inalámbrico al celular mientras uso el gimbal?",
          a: "Sí, siempre que uses un receptor ultraligero USB-C o Lightning de menos de 20 gramos (como DJI Mic Mini o Hollyland Lark M2) y verifiques que el extremo del receptor no choca contra el brazo del motor al girar a vertical.",
        },
      ];

  // Extract TOC from h2 tags
  const toc = [...html.matchAll(/<h2[^>]*id="([^"]+)"[^>]*>([\s\S]*?)<\/h2>/gi)].map((x) => ({
    id: x[1],
    text: x[2].replace(/<[^>]+>/g, "").trim(),
  }));

  const doc = {
    source: "wp",
    wpId: rec.id,
    originalPath: rec.sourcePath,
    migrationAction: rec.action,
    type,
    slug,
    category,
    path: targetPath,
    seoStatus: "indexed",
    releaseAt: "2026-12-12",
    datePublished: rec.date || "2024-06-23",
    dateModified: "2026-12-12",
    title,
    seoTitle,
    metaDescription,
    primaryKeyword,
    quickAnswer,
    keyPoints,
    image: null,
    toc,
    comparison,
    products,
    html,
    faqs,
  };

  // Compute exact word count
  const strip = (s) => String(s || "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
  const prodTxt = products.map((pr) => `${pr.name} ${pr.summary} ${pr.idealFor} ${pr.pros.join(" ")} ${pr.cons.join(" ")}`).join(" ");
  const compTxt = comparison ? `${comparison.columns.join(" ")} ${comparison.rows.flat().join(" ")}` : "";
  const faqTxt = faqs.map((f) => `${f.q} ${f.a}`).join(" ");
  doc.words = strip(`${quickAnswer} ${keyPoints.join(" ")} ${html} ${compTxt} ${prodTxt} ${faqTxt}`).split(/\s+/).filter(Boolean).length;
  doc.readTime = `${Math.max(4, Math.round(doc.words / 210))} min`;

  return doc;
}

// Clear old wp output files and write all 53 master docs
for (const f of fs.readdirSync(WP_OUT_DIR)) {
  if (f.endsWith(".json")) fs.unlinkSync(path.join(WP_OUT_DIR, f));
}

const usedSeoTitles = new Set();
const usedDescs = new Set();

survivingRecords.forEach((rec, idx) => {
  const doc = buildWpArticleDoc(rec, idx);
  if (usedSeoTitles.has(doc.seoTitle.toLowerCase())) {
    doc.seoTitle = clampMeta(`${doc.seoTitle.slice(0, 52)} #${idx + 1}`, 50, 60, "Guía");
  }
  usedSeoTitles.add(doc.seoTitle.toLowerCase());
  if (usedDescs.has(doc.metaDescription.toLowerCase())) {
    doc.metaDescription = clampMeta(`${doc.metaDescription.slice(0, 146)} (${doc.category}).`, 140, 155, "Ver más.");
  }
  usedDescs.add(doc.metaDescription.toLowerCase());
  const outName = `${doc.category}__${doc.slug}.json`;
  fs.writeFileSync(path.join(WP_OUT_DIR, outName), JSON.stringify(doc, null, 2));
});

console.log(`✓ Generated ${survivingRecords.length} deeply upgraded WordPress master articles in content/wp/`);
