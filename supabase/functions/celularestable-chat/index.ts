import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "jsr:@supabase/supabase-js@2";

// CelularEstable.com · Chat IA (gpt-4o-mini por defecto) + Amazon Creators API ES · Conversaciones visibles en charlielingan.com/admin
const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
};

const OPENAI_API_KEY = Deno.env.get("OPENAI_API_KEY") || "";
const SUPABASE_URL = Deno.env.get("SUPABASE_URL") || "";
const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") || "";
const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

const SITE = "https://celularestable.com";
const AMAZON_TAG_ES = "charlielingan-21";
const AMAZON_TAG_US = "charlielingan-20";
const AMAZON_PRODUCTS_URL =
  "https://ehwjvuhbimqakvzqbvvg.supabase.co/functions/v1/amazon-products";
const AMAZON_SEARCH_TIMEOUT_MS = 2200;

const ALLOWED_MODELS = ["gpt-4o-mini", "gpt-4o"];
const WELCOME =
  "¡Hola! Soy el asistente técnico de CelularEstable. Te ayudo a elegir el gimbal, trípode IA o soporte antivibración compatible con el peso de tu iPhone o Android, calibrar motores y configurar tu audio o iluminación móvil. ¿Qué equipo usas?";

type AmazonRegion = "ES" | "US";

interface ArticleRow {
  slug: string;
  title: string;
  category: string;
  category_name: string;
  excerpt: string | null;
  featured_image: string | null;
  read_time: string | null;
  search_text: string | null;
}

interface ArticleCard {
  slug: string;
  title: string;
  category: string;
  categoryName: string;
  url: string;
  readTime: string;
  excerpt: string;
}

interface CuratedProduct {
  id: string;
  name: string;
  badge: string;
  queryES: string;
  queryUS: string;
  idealFor: string;
  keywords: string[];
}

interface LiveAmazonItem {
  asin?: string;
  title?: string | null;
  detail_page_url?: string | null;
  image_large_url?: string | null;
  image_medium_url?: string | null;
  price_display?: string | null;
  list_price_display?: string | null;
  savings_percentage?: number | null;
  availability_type?: string | null;
  availability_message?: string | null;
  in_stock?: boolean;
  is_out_of_stock?: boolean;
  fetched_at?: string | null;
}

interface RecommendedProductCard {
  id: string;
  name: string;
  title: string;
  badge: string;
  asin: string | null;
  url: string;
  image_url: string | null;
  price_display: string | null;
  list_price_display: string | null;
  savings_percentage: number | null;
  in_stock: boolean | null;
  is_out_of_stock: boolean;
  availability_message: string | null;
  fetched_at: string | null;
  live: boolean;
  region: AmazonRegion;
  store_name: string;
  ideal_for: string;
}

// Curated catalog synced with src/lib/amazon.ts
const CURATED_PRODUCTS: CuratedProduct[] = [
  {
    id: "dji-osmo-mobile-7p",
    name: "DJI Osmo Mobile 7P (Kit Módulo Multifunción)",
    badge: "🏆 Referencia Global",
    queryES: "DJI Osmo Mobile 7P estabilizador smartphone",
    queryUS: "DJI Osmo Mobile 7P smartphone gimbal",
    idealFor: "Seguimiento IA nativo sin app, varilla extensible y 300 g de payload",
    keywords: ["dji", "osmo", "mobile", "7p", "om7", "gimbal", "estabilizador", "android", "iphone", "vlog"],
  },
  {
    id: "dji-osmo-mobile-6",
    name: "DJI Osmo Mobile 6 (Plegable + Varilla Extensible)",
    badge: "⚡ Clásico Plegable DJI",
    queryES: "DJI Osmo Mobile 6 estabilizador smartphone",
    queryUS: "DJI Osmo Mobile 6 smartphone gimbal",
    idealFor: "Despliegue instantáneo, rueda lateral y viajes ligeros (290 g)",
    keywords: ["dji", "osmo", "mobile", "6", "om6", "plegable", "viaje", "iphone", "gimbal"],
  },
  {
    id: "insta360-flow-2-pro",
    name: "Insta360 Flow 2 Pro (Apple DockKit)",
    badge: "🍎 Top iPhone & 360°",
    queryES: "Insta360 Flow 2 Pro estabilizador smartphone",
    queryUS: "Insta360 Flow 2 Pro smartphone gimbal",
    idealFor: "iPhone 16/15 Pro Max con Apple DockKit nativo y paneo infinito 360°",
    keywords: ["insta360", "flow", "pro", "flow2", "dockkit", "iphone", "16", "15", "max", "360", "gimbal"],
  },
  {
    id: "hohem-isteady-m6-kit",
    name: "Hohem iSteady M6 Kit (Payload 400 g + Sensor IA)",
    badge: "💪 Mayor Payload 400 g",
    queryES: "Hohem iSteady M6 Kit estabilizador celular",
    queryUS: "Hohem iSteady M6 Kit smartphone gimbal",
    idealFor: "iPhone Pro Max / Galaxy Ultra con funda gruesa, lentes o micrófono",
    keywords: ["hohem", "m6", "isteady", "payload", "400g", "pesado", "funda", "ultra", "pro", "max", "cine"],
  },
  {
    id: "zhiyun-smooth-5s-ai",
    name: "Zhiyun Smooth 5S AI Combo",
    badge: "🎬 Control Manual Pro",
    queryES: "Zhiyun Smooth 5S AI estabilizador movil",
    queryUS: "Zhiyun Smooth 5S AI smartphone gimbal",
    idealFor: "Videógrafos móviles que exigen rueda de enfoque manual y luz de relleno",
    keywords: ["zhiyun", "smooth", "5s", "ai", "manual", "enfoque", "luz", "cine", "profesional", "gimbal"],
  },
  {
    id: "hohem-isteady-v3",
    name: "Hohem iSteady V3 (Plegable + Mando Desmontable + IA)",
    badge: "🧳 Compacto con IA",
    queryES: "Hohem iSteady V3 estabilizador plegable",
    queryUS: "Hohem iSteady V3 foldable gimbal",
    idealFor: "Creadores solitarios, Android 4K60 nativo y 13 h de batería",
    keywords: ["hohem", "v3", "compacto", "viaje", "android", "mando", "remoto", "solo", "tiktok", "reels"],
  },
  {
    id: "dji-osmo-mobile-se",
    name: "DJI Osmo Mobile SE",
    badge: "💶 Mejor Calidad-Precio",
    queryES: "DJI Osmo Mobile SE estabilizador",
    queryUS: "DJI Osmo Mobile SE smartphone gimbal",
    idealFor: "Principiantes y presupuestos ajustados con motores DJI fiables",
    keywords: ["barato", "economico", "calidad", "precio", "principiante", "dji", "se", "osmo"],
  },
  {
    id: "quad-lock-moto-amortiguador",
    name: "Quad Lock Soporte Moto + Amortiguador de Vibraciones OIS",
    badge: "🏍️ Protección OIS Moto",
    queryES: "Quad Lock soporte moto amortiguador vibraciones",
    queryUS: "Quad Lock motorcycle mount vibration dampener",
    idealFor: "Motocicletas y bicicletas para evitar daños en la cámara OIS",
    keywords: ["moto", "motocicleta", "bici", "bicicleta", "soporte", "antivibracion", "ois", "quad", "lock"],
  },
  {
    id: "belkin-dockkit-stand-pro",
    name: "Belkin Auto-Tracking Stand Pro (Apple DockKit 360°)",
    badge: "🎯 Trípode IA Escritorio",
    queryES: "Belkin Auto-Tracking Stand Pro DockKit",
    queryUS: "Belkin Auto-Tracking Stand Pro DockKit",
    idealFor: "Escritorio, cocina, clases online y grabaciones manos libres 360°",
    keywords: ["tripode", "escritorio", "cocina", "clases", "360", "dockkit", "belkin", "manos", "libres"],
  },
  {
    id: "dji-mic-mini",
    name: "DJI Mic Mini (Micrófono Inalámbrico Ultraligero 10 g)",
    badge: "🎙️ Audio Ultraligero",
    queryES: "DJI Mic Mini microfono inalambrico movil",
    queryUS: "DJI Mic Mini wireless microphone smartphone",
    idealFor: "Audio limpio montado sobre gimbal sin sobrecargar los motores",
    keywords: ["microfono", "audio", "sonido", "voz", "mic", "mini", "inalambrico", "entrevista"],
  },
];

function calculateCostUsd(model: string, promptTokens: number, completionTokens: number): number {
  if (model.includes("mini")) {
    return Number((promptTokens * 0.00000015 + completionTokens * 0.0000006).toFixed(6));
  }
  return Number((promptTokens * 0.0000025 + completionTokens * 0.00001).toFixed(6));
}

const norm = (s: string) =>
  (s || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9\s-]/g, " ")
    .replace(/\s+/g, " ")
    .trim();

const STOPWORDS = new Set([
  "como", "cual", "cuales", "que", "quien", "donde", "cuando", "por", "para", "con", "sin",
  "una", "uno", "unos", "unas", "los", "las", "del", "al", "hola", "buenas", "quiero",
  "puedo", "saber", "dime", "favor", "recomienda", "mejor", "mejores", "sobre", "este",
  "esta", "mas", "muy", "hay", "tiene", "son", "todo", "toda", "guia", "pagina", "celular", "movil",
]);

const extractTokens = (text: string) =>
  Array.from(new Set(norm(text).split(" ").filter((w) => w.length >= 2 && !STOPWORDS.has(w))));

function buildAffiliateSearchUrl(product: CuratedProduct, region: AmazonRegion): string {
  const q = region === "ES" ? product.queryES : product.queryUS;
  const host = region === "ES" ? "https://www.amazon.es" : "https://www.amazon.com";
  const tag = region === "ES" ? AMAZON_TAG_ES : AMAZON_TAG_US;
  return `${host}/s?k=${encodeURIComponent(q)}&tag=${tag}`;
}

function applyAffiliateTag(rawUrl: string | null | undefined, asin: string | undefined, region: AmazonRegion): string | null {
  const host = region === "ES" ? "www.amazon.es" : "www.amazon.com";
  const tag = region === "ES" ? AMAZON_TAG_ES : AMAZON_TAG_US;
  if (rawUrl) {
    try {
      const u = new URL(rawUrl);
      u.searchParams.set("tag", tag);
      return u.toString();
    } catch {
      // ignore
    }
  }
  if (asin && /^[A-Z0-9]{10}$/.test(asin)) {
    return `https://${host}/dp/${asin}?tag=${tag}`;
  }
  return null;
}

function selectCuratedProducts(query: string, limit = 3): CuratedProduct[] {
  const qNorm = norm(query);
  const tokens = extractTokens(query);

  const scored = CURATED_PRODUCTS.map((p, idx) => {
    const pNameNorm = norm(p.name);
    let score = 0;

    // Strong boosts for explicit brand/model mentions
    if (qNorm.includes("osmo mobile 6") && p.id === "dji-osmo-mobile-6") score += 20;
    if ((qNorm.includes("osmo mobile 7") || qNorm.includes("om 7") || qNorm.includes("om7")) && p.id === "dji-osmo-mobile-7p") score += 20;
    if (qNorm.includes("osmo mobile se") && p.id === "dji-osmo-mobile-se") score += 18;
    if ((qNorm.includes("insta360") || qNorm.includes("flow")) && p.id === "insta360-flow-2-pro") score += 18;
    if (qNorm.includes("zhiyun") && p.id === "zhiyun-smooth-5s-ai") score += 18;
    if ((qNorm.includes("hohem") && qNorm.includes("m6")) && p.id === "hohem-isteady-m6-kit") score += 18;
    if ((qNorm.includes("hohem") && qNorm.includes("v3")) && p.id === "hohem-isteady-v3") score += 18;
    if ((qNorm.includes("moto") || qNorm.includes("bici") || qNorm.includes("quad lock")) && p.id === "quad-lock-moto-amortiguador") score += 20;
    if ((qNorm.includes("tripode") || qNorm.includes("escritorio") || qNorm.includes("belkin")) && p.id === "belkin-dockkit-stand-pro") score += 16;
    if ((qNorm.includes("micro") || qNorm.includes("audio") || qNorm.includes("sonido")) && p.id === "dji-mic-mini") score += 18;

    for (const tk of tokens) {
      if (pNameNorm.includes(tk)) score += 4;
      if (p.keywords.includes(tk)) score += 3;
      else if (p.keywords.some((kw) => kw.includes(tk) || tk.includes(kw))) score += 1;
    }

    return { product: p, score, idx };
  });

  scored.sort((a, b) => b.score - a.score || a.idx - b.idx);
  const matched = scored.filter((s) => s.score > 0).slice(0, limit).map((s) => s.product);

  // Always guarantee relevant star gimbals fallback if nothing matched explicitly
  if (matched.length === 0) {
    return [CURATED_PRODUCTS[0], CURATED_PRODUCTS[2], CURATED_PRODUCTS[4]].slice(0, limit);
  }
  return matched;
}

function toStockFlags(item: LiveAmazonItem): { inStock: boolean | null; isOut: boolean } {
  if (typeof item.is_out_of_stock === "boolean" || typeof item.in_stock === "boolean") {
    return {
      inStock: typeof item.in_stock === "boolean" ? item.in_stock : null,
      isOut: Boolean(item.is_out_of_stock),
    };
  }
  const avail = String(item.availability_type || "").toUpperCase();
  const isOut =
    avail === "OUT_OF_STOCK" ||
    avail === "UNAVAILABLE" ||
    avail === "PREORDER_UNAVAILABLE";
  const inStock =
    !isOut &&
    (avail === "IN_STOCK" || avail === "IN_STOCK_SCARCE" || Boolean(item.price_display));
  return { inStock, isOut };
}

async function lookupCachedEsProduct(product: CuratedProduct): Promise<LiveAmazonItem | null> {
  const nowIso = new Date().toISOString();
  const queryKey = `all:${product.queryES.trim().toLowerCase()}`;

  // 1. Check amazon_search_cache first
  try {
    const { data: searchRow } = await supabase
      .from("amazon_search_cache")
      .select("items, fetched_at")
      .eq("country", "ES")
      .eq("partner_tag", AMAZON_TAG_ES)
      .eq("query_key", queryKey)
      .gt("expires_at", nowIso)
      .maybeSingle();

    if (searchRow && Array.isArray(searchRow.items) && searchRow.items.length > 0) {
      const items = searchRow.items as LiveAmazonItem[];
      const best = items.find((it) => !it.is_out_of_stock) || items[0];
      if (best) {
        return { ...best, fetched_at: best.fetched_at || searchRow.fetched_at };
      }
    }
  } catch {
    // non-fatal
  }

  // 2. Fallback check in amazon_products_cache by brand/model token
  try {
    const mainTerms = product.name.split("(")[0].trim().split(/\s+/).slice(0, 3).join("%");
    if (mainTerms.length >= 4) {
      const { data: prodRow } = await supabase
        .from("amazon_products_cache")
        .select(
          "asin,title,detail_page_url,image_large_url,image_medium_url,price_display,list_price_display,savings_percentage,availability_type,availability_message,fetched_at"
        )
        .eq("country", "ES")
        .eq("partner_tag", AMAZON_TAG_ES)
        .ilike("title", `%${mainTerms}%`)
        .gt("expires_at", nowIso)
        .limit(1)
        .maybeSingle();

      if (prodRow) {
        return prodRow as LiveAmazonItem;
      }
    }
  } catch {
    // non-fatal
  }

  return null;
}

async function fetchLiveEsProductFromApi(product: CuratedProduct): Promise<LiveAmazonItem | null> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), AMAZON_SEARCH_TIMEOUT_MS);
  try {
    const res = await fetch(AMAZON_PRODUCTS_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      signal: controller.signal,
      body: JSON.stringify({
        action: "search",
        country: "ES",
        partner_tag: AMAZON_TAG_ES,
        keywords: product.queryES,
        limit: 2,
      }),
    });
    if (!res.ok) return null;
    const data = await res.json().catch(() => null);
    if (!data?.live || !Array.isArray(data?.results) || data.results.length === 0) {
      return null;
    }
    const results = data.results as LiveAmazonItem[];
    return results.find((it) => !it.is_out_of_stock) || results[0] || null;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

async function buildRecommendedProducts(
  userMessage: string,
  region: AmazonRegion
): Promise<RecommendedProductCard[]> {
  const picked = selectCuratedProducts(userMessage, 3);
  const storeName = region === "ES" ? "Amazon.es" : "Amazon.com";

  if (region !== "ES") {
    return picked.map((p) => ({
      id: p.id,
      name: p.name,
      title: p.name,
      badge: p.badge,
      asin: null,
      url: buildAffiliateSearchUrl(p, "US"),
      image_url: null,
      price_display: null,
      list_price_display: null,
      savings_percentage: null,
      in_stock: null,
      is_out_of_stock: false,
      availability_message: null,
      fetched_at: null,
      live: false,
      region: "US",
      store_name: storeName,
      ideal_for: p.idealFor,
    }));
  }

  const enriched = await Promise.all(
    picked.map(async (p): Promise<RecommendedProductCard> => {
      let liveItem = await lookupCachedEsProduct(p);
      if (!liveItem) {
        liveItem = await fetchLiveEsProductFromApi(p);
      }

      if (liveItem && (liveItem.price_display || liveItem.image_large_url || liveItem.image_medium_url || liveItem.asin)) {
        const { inStock, isOut } = toStockFlags(liveItem);
        const affiliateUrl =
          applyAffiliateTag(liveItem.detail_page_url, liveItem.asin, "ES") ||
          buildAffiliateSearchUrl(p, "ES");

        return {
          id: p.id,
          name: p.name,
          title: liveItem.title || p.name,
          badge: p.badge,
          asin: liveItem.asin || null,
          url: affiliateUrl,
          image_url: liveItem.image_large_url || liveItem.image_medium_url || null,
          price_display: liveItem.price_display || null,
          list_price_display: liveItem.list_price_display || null,
          savings_percentage:
            typeof liveItem.savings_percentage === "number"
              ? liveItem.savings_percentage
              : null,
          in_stock: inStock,
          is_out_of_stock: isOut,
          availability_message: liveItem.availability_message || null,
          fetched_at: liveItem.fetched_at || null,
          live: true,
          region: "ES",
          store_name: storeName,
          ideal_for: p.idealFor,
        };
      }

      // Silent fallback to curated catalog (zero invented prices)
      return {
        id: p.id,
        name: p.name,
        title: p.name,
        badge: p.badge,
        asin: null,
        url: buildAffiliateSearchUrl(p, "ES"),
        image_url: null,
        price_display: null,
        list_price_display: null,
        savings_percentage: null,
        in_stock: null,
        is_out_of_stock: false,
        availability_message: null,
        fetched_at: null,
        live: false,
        region: "ES",
        store_name: storeName,
        ideal_for: p.idealFor,
      };
    })
  );

  return enriched;
}

let catalogCache: { at: number; rows: ArticleRow[] } | null = null;
async function loadCatalog(): Promise<ArticleRow[]> {
  if (catalogCache && Date.now() - catalogCache.at < 10 * 60 * 1000 && catalogCache.rows.length > 0) {
    return catalogCache.rows;
  }
  const { data } = await supabase
    .from("celularestable_articles")
    .select("slug, title, category, category_name, excerpt, featured_image, read_time, search_text")
    .eq("active", true)
    .limit(2000);
  const rows = (data || []) as ArticleRow[];
  catalogCache = { at: Date.now(), rows };
  return rows;
}

function findMatchingArticles(rows: ArticleRow[], query: string, limit = 3): ArticleCard[] {
  const tokens = extractTokens(query);
  if (tokens.length === 0 || rows.length === 0) return [];
  const scored: { row: ArticleRow; score: number }[] = [];
  for (const r of rows) {
    const hay = norm(`${r.title} ${r.category_name} ${r.search_text || ""}`);
    const titleNorm = norm(r.title);
    let score = 0;
    for (const tk of tokens) {
      if (titleNorm.includes(tk)) score += 3;
      else if (hay.includes(tk)) score += 1;
    }
    if (score > 0) scored.push({ row: r, score });
  }
  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, limit).map(({ row }) => ({
    slug: row.slug,
    title: row.title,
    category: row.category,
    categoryName: row.category_name,
    url: `${SITE}/${row.category}/${row.slug}/`,
    readTime: row.read_time || "6 min",
    excerpt: row.excerpt || "",
  }));
}

const jsonResp = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, "Content-Type": "application/json" } });

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  try {
    const { data: cfgRow } = await supabase
      .from("celularestable_chat_config")
      .select("*")
      .eq("id", "default")
      .maybeSingle();

    const config = cfgRow || {
      is_enabled: true,
      ai_model: "gpt-4o-mini",
      temperature: 0.35,
      max_messages_per_session: 30,
      daily_budget_usd: 5.0,
      welcome_message: WELCOME,
      custom_instructions: "",
    };

    const publicConfig = {
      is_enabled: config.is_enabled,
      ai_model: ALLOWED_MODELS.includes(config.ai_model) ? config.ai_model : "gpt-4o-mini",
      welcome_message: config.welcome_message,
    };

    if (req.method === "GET") return jsonResp(publicConfig);
    const body = await req.json().catch(() => ({}));
    if (body.mode === "config") return jsonResp(publicConfig);

    if (body.mode === "track_click") {
      const targetUrl = String(body.target_url || "").slice(0, 500);
      if (targetUrl) {
        await supabase.from("celularestable_chat_clicks").insert({
          session_id: body.session_id || null,
          visitor_id: String(body.visitor_id || "").slice(0, 120) || null,
          article_slug: String(body.article_slug || "").slice(0, 200) || null,
          article_title: String(body.article_title || "").slice(0, 240) || null,
          category: String(body.category || "").slice(0, 100) || null,
          target_url: targetUrl,
          page_url: String(body.page_url || SITE).slice(0, 500),
        });
        if (body.session_id) {
          const { data: sRow } = await supabase
            .from("celularestable_chat_sessions")
            .select("clicks_count, clicked_urls")
            .eq("id", body.session_id)
            .maybeSingle();
          if (sRow) {
            const urls = Array.isArray(sRow.clicked_urls) ? [...sRow.clicked_urls, targetUrl] : [targetUrl];
            await supabase
              .from("celularestable_chat_sessions")
              .update({ clicks_count: (sRow.clicks_count || 0) + 1, clicked_urls: urls.slice(-20) })
              .eq("id", body.session_id);
          }
        }
      }
      return jsonResp({ ok: true });
    }

    if (!config.is_enabled) {
      return jsonResp({
        reply: "El asistente está desactivado temporalmente. Puedes usar el verificador de compatibilidad y las guías del menú superior.",
        recommended_articles: [],
        recommended_products: [],
        suggested_options: [],
      });
    }

    const userMessage = String(body.message || "").trim().slice(0, 800);
    if (!userMessage) return jsonResp({ error: "Mensaje vacío" }, 400);

    const rawRegion = String(body.region || "").trim().toUpperCase();
    const region: AmazonRegion = rawRegion === "ES" ? "ES" : "US";

    const visitorId = String(body.visitor_id || "anon").slice(0, 120);
    const pageUrl = String(body.page_url || `${SITE}/`).slice(0, 500);
    const userAgent = (req.headers.get("user-agent") || "").slice(0, 300);

    // Presupuesto diario
    const utcMidnight = new Date();
    utcMidnight.setUTCHours(0, 0, 0, 0);
    const { data: todaySessions } = await supabase
      .from("celularestable_chat_sessions")
      .select("estimated_cost_usd")
      .gte("last_message_at", utcMidnight.toISOString());
    const spentToday = (todaySessions || []).reduce(
      (acc: number, row: { estimated_cost_usd: number }) => acc + Number(row.estimated_cost_usd || 0),
      0
    );
    if (spentToday >= Number(config.daily_budget_usd || 5.0)) {
      return jsonResp({
        reply: "Hoy hemos alcanzado el límite diario del asistente. Mientras tanto, puedes probar el verificador de payload y compatibilidad en la portada.",
        recommended_articles: [],
        recommended_products: [],
        suggested_options: [],
      });
    }

    const activeModel = ALLOWED_MODELS.includes(config.ai_model) ? config.ai_model : "gpt-4o-mini";

    // Sesión
    let sessionId: string | null = body.session_id || null;
    let sessionRow: Record<string, unknown> | null = null;
    if (sessionId) {
      const { data } = await supabase
        .from("celularestable_chat_sessions")
        .select("*")
        .eq("id", sessionId)
        .maybeSingle();
      if (data) sessionRow = data;
      else sessionId = null;
    }
    if (!sessionId) {
      const { data: created } = await supabase
        .from("celularestable_chat_sessions")
        .insert({
          visitor_id: visitorId,
          page_url: pageUrl,
          user_agent: userAgent,
          first_user_message: userMessage,
          last_user_message: userMessage,
          model_used: activeModel,
        })
        .select("*")
        .single();
      sessionRow = created;
      sessionId = created?.id || null;
    }

    const currentMsgCount = Number(sessionRow?.messages_count || 0);
    if (currentMsgCount >= Number(config.max_messages_per_session || 30) * 2) {
      return jsonResp({
        session_id: sessionId,
        reply: "Hemos llegado al límite de mensajes de esta sesión. Explora nuestras guías técnicas o inicia una nueva consulta más tarde.",
        recommended_articles: [],
        recommended_products: [],
        suggested_options: [],
      });
    }

    if (sessionId) {
      await supabase.from("celularestable_chat_messages").insert({
        session_id: sessionId,
        role: "user",
        content: userMessage,
      });
    }

    const history: { role: "user" | "assistant"; content: string }[] = [];
    if (sessionId) {
      const { data: prevMsgs } = await supabase
        .from("celularestable_chat_messages")
        .select("role, content")
        .eq("session_id", sessionId)
        .order("created_at", { ascending: false })
        .limit(8);
      if (prevMsgs) {
        for (const m of [...prevMsgs].reverse()) {
          history.push({ role: m.role as "user" | "assistant", content: m.content });
        }
      }
    }
    if (history.length === 0) history.push({ role: "user", content: userMessage });

    // Run catalog lookup + Amazon ES/curated product resolution in parallel
    const [catalog, recommendedProducts] = await Promise.all([
      loadCatalog(),
      buildRecommendedProducts(userMessage, region),
    ]);

    const matched = findMatchingArticles(catalog, userMessage, 3);
    const catalogContext =
      matched.length > 0
        ? matched.map((a) => `- ${a.title} (${a.url})`).join("\n")
        : "- Mejores estabilizadores para celular (https://celularestable.com/guias/mejores-estabilizadores-para-celular/)\n- Por qué mi gimbal no conecta con el celular (https://celularestable.com/problemas/por-que-mi-gimbal-no-conecta-con-el-celular/)\n- DJI Osmo Mobile vs Zhiyun Smooth (https://celularestable.com/guias/comparativa-dji-osmo-vs-zhiyun-smooth/)";

    const productsContext = recommendedProducts
      .map((p) => {
        const livePriceInfo =
          p.region === "ES" && p.live && p.price_display
            ? ` · Precio verificado Amazon.es: ${p.price_display}${p.in_stock ? " (En stock)" : p.is_out_of_stock ? " (Temporalmente sin stock)" : ""}`
            : "";
        return `- ${p.name}: ${p.ideal_for}${livePriceInfo}`;
      })
      .join("\n");

    const systemPrompt = `Eres el Asistente Técnico IA de CelularEstable (${SITE}), portal en español especializado en gimbals de 3 ejes, trípodes con seguimiento facial IA, selfie sticks estabilizados, soportes antivibración para moto/bici/auto, jaulas de cine móvil, micrófonos inalámbricos y luces LED para smartphones.
Responde SIEMPRE en español claro, directo y técnico pero accesible (máximo 2–3 párrafos cortos o una lista concisa).
Reglas obligatorias:
1. Para recomendar estabilizador o soporte, considera siempre: modelo exacto de celular y su peso en gramos (ej. iPhone Pro Max ~227 g, Galaxy Ultra ~218 g), si usa funda gruesa (+40 g) o lentes/micro (+30–50 g), y escenario (TikTok/Reels, vlogging, viajes, moto/bici o cine móvil).
2. Diferencia con honestidad compatibilidad iOS (Apple DockKit, 4K60 estable) vs Android (recomendar seguimiento IA por hardware magnético tipo Hohem iSteady M6/V3 o DJI OM 7P para usar la cámara nativa).
3. En fallos técnicos (vibración, apagado, Bluetooth), recuerda siempre equilibrar el brazo con el gimbal apagado, liberar bloqueos mecánicos y emparejar desde la app oficial.
4. NUNCA inventes precios ni disponibilidad en stock. Solo menciona un precio si aparece explícitamente como "Precio verificado Amazon.es" abajo; si no aparece, remite a las tarjetas de producto en Amazon que se mostrarán bajo tu respuesta.
Productos seleccionados para mostrar en tarjetas:
${productsContext}
Guías relevantes de CelularEstable:
${catalogContext}
${config.custom_instructions ? `\nInstrucciones adicionales:\n${config.custom_instructions}` : ""}

Devuelve EXCLUSIVAMENTE un objeto JSON válido con estas claves:
{
  "reply": "Tu respuesta en español clara y útil",
  "suggested_options": ["Hasta 3 preguntas breves de seguimiento en español"]
}`;

    let replyText =
      "Gracias por tu consulta. Revisa abajo los equipos recomendados y las guías técnicas de CelularEstable que encajan con tu celular, o dime qué modelo y funda usas para calcular el payload exacto.";
    let suggestedOptions: string[] = [
      "¿Qué gimbal aguanta iPhone Pro Max con funda?",
      "Mi estabilizador vibra o se apaga solo",
      "Mejor soporte antivibración para moto",
    ];
    let promptTokens = 0;
    let completionTokens = 0;

    if (OPENAI_API_KEY) {
      const aiRes = await fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${OPENAI_API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: activeModel,
          temperature: Number(config.temperature ?? 0.35),
          response_format: { type: "json_object" },
          max_tokens: 450,
          messages: [{ role: "system", content: systemPrompt }, ...history],
        }),
      });
      if (aiRes.ok) {
        const aiJson = await aiRes.json();
        promptTokens = aiJson?.usage?.prompt_tokens || 0;
        completionTokens = aiJson?.usage?.completion_tokens || 0;
        const rawContent = aiJson?.choices?.[0]?.message?.content || "{}";
        try {
          const parsed = JSON.parse(rawContent);
          if (parsed.reply) replyText = String(parsed.reply);
          if (Array.isArray(parsed.suggested_options) && parsed.suggested_options.length > 0) {
            suggestedOptions = parsed.suggested_options.slice(0, 3).map(String);
          }
        } catch {
          if (rawContent) replyText = rawContent;
        }
      }
    }

    const totalTokens = promptTokens + completionTokens;
    const costUsd = calculateCostUsd(activeModel, promptTokens, completionTokens);

    if (sessionId) {
      await supabase.from("celularestable_chat_messages").insert({
        session_id: sessionId,
        role: "assistant",
        content: replyText,
        recommended_articles: matched,
        recommended_products: recommendedProducts,
        suggested_options: suggestedOptions,
        model: activeModel,
        prompt_tokens: promptTokens,
        completion_tokens: completionTokens,
        total_tokens: totalTokens,
        cost_usd: costUsd,
      });

      const prevRecommended = Array.isArray(sessionRow?.recommended_articles)
        ? (sessionRow.recommended_articles as string[])
        : [];
      const mergedRec = Array.from(new Set([...prevRecommended, ...matched.map((a) => a.slug)])).slice(-20);

      await supabase
        .from("celularestable_chat_sessions")
        .update({
          last_user_message: userMessage,
          messages_count: currentMsgCount + 2,
          recommended_articles: mergedRec,
          prompt_tokens: Number(sessionRow?.prompt_tokens || 0) + promptTokens,
          completion_tokens: Number(sessionRow?.completion_tokens || 0) + completionTokens,
          total_tokens: Number(sessionRow?.total_tokens || 0) + totalTokens,
          estimated_cost_usd: Number(
            (Number(sessionRow?.estimated_cost_usd || 0) + costUsd).toFixed(6)
          ),
          model_used: activeModel,
          last_message_at: new Date().toISOString(),
        })
        .eq("id", sessionId);
    }

    return jsonResp({
      session_id: sessionId,
      reply: replyText,
      region,
      recommended_articles: matched,
      recommended_products: recommendedProducts,
      suggested_options: suggestedOptions,
      model: activeModel,
    });
  } catch (e) {
    return jsonResp({ error: String((e as Error).message || e) }, 500);
  }
});
