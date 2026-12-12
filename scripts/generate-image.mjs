#!/usr/bin/env node
/**
 * Image Generation Pipeline with STRICT CAP: MAX_TOTAL_IMAGES = 20
 * - Only processes items in data/seo-plan.json with requiresImage === true
 * - Calls Supabase Edge Function celularestable-images (gpt-image-2.5-flare · quality: low · webp)
 * - Compresses with sharp to 1200x675 WebP < 95 KB (strictly < 100 KB)
 * - Logs prompts, settings, angles & alt text in data/used-image-prompts.json (0 similarity)
 * Usage: node scripts/generate-image.mjs --slug <slug> | --pilot | --all
 */
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const MAX_TOTAL_IMAGES = 20;
const MAX_BYTES = 95 * 1000;
const ENDPOINT = "https://ehwjvuhbimqakvzqbvvg.supabase.co/functions/v1/celularestable-images";
const OUT_DIR = path.join(ROOT, "public", "img", "articulos");
const LOG = path.join(ROOT, "data", "used-image-prompts.json");
const PLAN = path.join(ROOT, "data", "seo-plan.json");

const env = Object.fromEntries(
  (fs.existsSync(path.join(ROOT, ".env.local")) ? fs.readFileSync(path.join(ROOT, ".env.local"), "utf8") : "")
    .split("\n")
    .filter((l) => l.includes("="))
    .map((l) => [l.slice(0, l.indexOf("=")).trim(), l.slice(l.indexOf("=") + 1).trim()])
);
const TOKEN = process.env.CE_IMG_TOKEN || env.CE_IMG_TOKEN;
if (!TOKEN) throw new Error("Falta CE_IMG_TOKEN en .env.local");

const log = fs.existsSync(LOG)
  ? JSON.parse(fs.readFileSync(LOG, "utf8"))
  : { max: MAX_TOTAL_IMAGES, apiCalls: 0, images: [] };
const saveLog = () => fs.writeFileSync(LOG, JSON.stringify(log, null, 2));
const plan = fs
  .readFileSync(PLAN, "utf8")
  .trim()
  .split("\n")
  .map((l) => JSON.parse(l));

// 20 distinct real-world mobile videography environments (1 unique setting per image)
const SETTINGS = [
  "a wide pedestrian boulevard in Madrid at warm golden hour",
  "a scenic coastal overlook with ocean cliffs in soft morning light",
  "a minimalist home studio desk with warm key light and dark matte desk mat",
  "a cobblestone historic plaza with warm streetlamp bokeh at dusk",
  "a mountain asphalt curve beside a parked touring motorcycle",
  "a wooded gravel cycling trail with dappled afternoon sunlight",
  "a modern coffee shop interior near a large sunlit window",
  "a bright contemporary kitchen counter prepared for cooking video filming",
  "an outdoor urban concrete skatepark with dramatic late afternoon shadows",
  "a clean podcast and creator desk with acoustic wood slat wall behind",
  "a sunlit botanical garden walkway with lush green foliage",
  "a city rooftop terrace overlooking a modern skyline at blue hour",
  "a modern car interior dashboard parked along a scenic coastal highway",
  "a quiet minimalist bedroom studio with soft diffused window light",
  "a riverside promenade with steel bridge architecture in background",
  "a bright airport concourse with large glass windows and travel luggage",
  "an indoor fitness studio with wooden floor and natural side light",
  "a bustling outdoor artisan market walkway with soft background blur",
  "a dramatic rocky mountain ridge trail under crisp overcast skies",
  "a sleek dark studio workbench with anodized video accessories neatly arranged",
];

const SETTINGS_ES = [
  "en un bulevar peatonal urbano al atardecer",
  "en un mirador costero con luz suave de mañana",
  "en un escritorio minimalista de estudio doméstico",
  "en una plaza empedrada al anochecer con bokeh cálido",
  "junto a una motocicleta de ruta en carretera de montaña",
  "en un sendero arbolado de ciclismo con luz de tarde",
  "en una cafetería luminosa junto a un ventanal",
  "en una encimera de cocina moderna preparada para grabar",
  "en un skatepark urbano de concreto con luz lateral",
  "en un escritorio de creador con panel acústico de madera",
  "en un paseo de jardín botánico con vegetación natural",
  "en una azotea urbana mirando la ciudad en hora azul",
  "en el tablero interior de un automóvil en ruta costera",
  "en un estudio interior minimalista con luz difusa",
  "en un paseo fluvial junto a un puente moderno",
  "en la terminal acristalada de un aeropuerto moderno",
  "en un estudio de entrenamiento con suelo de madera",
  "en un mercado al aire libre con fondo desenfocado",
  "en un sendero de montaña con cielo luminoso",
  "en una mesa técnica de estudio con accesorios de video móvil",
];

const LIGHT = [
  "warm golden-hour rim light",
  "crisp overcast daylight",
  "soft diffused window light",
  "late afternoon directional side light",
  "cool blue-hour ambient glow with warm practicals",
  "clean studio softbox illumination",
];

const ANGLE = [
  "eye-level three-quarter editorial view",
  "close-up product detail shot with shallow depth of field",
  "over-the-shoulder filmmaker perspective",
  "low-angle dynamic tracking composition",
  "three-quarter top-down tabletop perspective",
  "side profile action view",
];

const hash = (s) => parseInt(crypto.createHash("md5").update(s).digest("hex").slice(0, 8), 16);

function buildPrompt(item) {
  const usedSettings = new Set(log.images.map((i) => i.setting));
  const usedSigs = new Set(log.images.map((i) => i.signature));
  let h = hash(item.slug);
  for (let k = 0; k < 400; k++, h++) {
    const idx = h % SETTINGS.length;
    const setting = SETTINGS[idx];
    if (usedSettings.has(setting) && usedSettings.size < SETTINGS.length) continue;
    const light = LIGHT[(h >>> 3) % LIGHT.length];
    const angle = ANGLE[(h >>> 5) % ANGLE.length];
    const signature = `${setting}|${light}|${angle}`;
    if (usedSigs.has(signature)) continue;
    const subject =
      item.imageSubject ||
      `a matte black 3-axis smartphone gimbal stabilizer holding a modern dark-screen smartphone`;
    const prompt = `Editorial photograph of ${subject}, set in ${setting}, ${angle}, ${light}`;
    const alt = `${item.imageAltBase || "Estabilizador para celular"} ${SETTINGS_ES[idx]}`;
    return { prompt, setting, light, angle, subject, signature, alt };
  }
  throw new Error("No quedan combinaciones visuales únicas");
}

async function compress(buf) {
  for (const q of [70, 62, 55, 48, 42, 36]) {
    const out = await sharp(buf)
      .resize(1200, 675, { fit: "cover", position: "attention" })
      .webp({ quality: q, effort: 6 })
      .toBuffer();
    if (out.length < MAX_BYTES) return out;
  }
  return sharp(buf).resize(1000, 563, { fit: "cover" }).webp({ quality: 38 }).toBuffer();
}

async function generate(item) {
  const dest = path.join(OUT_DIR, `${item.slug}.webp`);
  if (fs.existsSync(dest) && fs.statSync(dest).size < MAX_BYTES) {
    console.log("✓ ya existe", item.slug);
    return;
  }
  const done = fs.existsSync(OUT_DIR)
    ? fs.readdirSync(OUT_DIR).filter((f) => f.endsWith(".webp")).length
    : 0;
  if (log.apiCalls >= MAX_TOTAL_IMAGES || done >= MAX_TOTAL_IMAGES) {
    throw new Error(`TOPE ALCANZADO: ${MAX_TOTAL_IMAGES} imágenes. Bloqueada cualquier llamada extra al API.`);
  }
  if (!item.requiresImage) {
    throw new Error(`${item.slug} no tiene requiresImage: true`);
  }
  const p = buildPrompt(item);
  const r = await fetch(ENDPOINT, {
    method: "POST",
    headers: { "content-type": "application/json", "x-ce-token": TOKEN },
    body: JSON.stringify({ slug: item.slug, prompt: p.prompt }),
  });
  const j = await r.json().catch(() => ({}));
  if (!j.ok) throw new Error(`API: ${j.error || r.status}`);
  log.apiCalls++;
  const out = await compress(Buffer.from(j.b64, "base64"));
  fs.mkdirSync(OUT_DIR, { recursive: true });
  fs.writeFileSync(dest, out);
  const meta = await sharp(out).metadata();
  log.images.push({
    slug: item.slug,
    ...p,
    model: j.model,
    quality: "low",
    bytes: out.length,
    w: meta.width,
    h: meta.height,
    createdAt: new Date().toISOString(),
  });
  saveLog();
  console.log(`✓ ${item.slug} · ${(out.length / 1024).toFixed(1)} KB · ${log.apiCalls}/${MAX_TOTAL_IMAGES}`);
}

const slugIdx = process.argv.indexOf("--slug");
const allReq = plan.filter((i) => i.requiresImage);
if (allReq.length > MAX_TOTAL_IMAGES) {
  throw new Error(`El plan marca ${allReq.length} requiresImage (máximo permitido: ${MAX_TOTAL_IMAGES})`);
}

const targets =
  slugIdx > -1
    ? plan.filter((i) => i.slug === process.argv[slugIdx + 1])
    : process.argv.includes("--pilot")
    ? allReq.slice(0, 2)
    : process.argv.includes("--all")
    ? allReq
    : [];

if (!targets.length) {
  console.log("Uso: node scripts/generate-image.mjs --slug <slug> | --pilot | --all");
  process.exit(1);
}

for (const t of targets) {
  try {
    await generate(t);
  } catch (e) {
    console.error("✗", t.slug, e.message);
    if (/TOPE|cap_reached|billing|quota|unauthorized|model/i.test(e.message)) {
      process.exitCode = 1;
      break;
    }
  }
}
