import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "jsr:@supabase/supabase-js@2";

// CelularEstable.com · Chat IA (gpt-4o-mini por defecto) · Conversaciones visibles en charlielingan.com/admin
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
const ALLOWED_MODELS = ["gpt-4o-mini", "gpt-4o"];
const WELCOME =
  "¡Hola! Soy el asistente técnico de CelularEstable. Te ayudo a elegir el gimbal, trípode IA o soporte antivibración compatible con el peso de tu iPhone o Android, calibrar motores y configurar tu audio o iluminación móvil. ¿Qué equipo usas?";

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
  Array.from(new Set(norm(text).split(" ").filter((w) => w.length >= 3 && !STOPWORDS.has(w))));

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
        suggested_options: [],
      });
    }

    const userMessage = String(body.message || "").trim().slice(0, 800);
    if (!userMessage) return jsonResp({ error: "Mensaje vacío" }, 400);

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

    const catalog = await loadCatalog();
    const matched = findMatchingArticles(catalog, userMessage, 3);
    const catalogContext =
      matched.length > 0
        ? matched.map((a) => `- ${a.title} (${a.url})`).join("\n")
        : "- Mejores estabilizadores para celular (https://celularestable.com/guias/mejores-estabilizadores-para-celular/)\n- Por qué mi gimbal no conecta con el celular (https://celularestable.com/problemas/por-que-mi-gimbal-no-conecta-con-el-celular/)\n- DJI Osmo Mobile vs Zhiyun Smooth (https://celularestable.com/guias/comparativa-dji-osmo-vs-zhiyun-smooth/)";

    const systemPrompt = `Eres el Asistente Técnico IA de CelularEstable (${SITE}), portal en español especializado en gimbals de 3 ejes, trípodes con seguimiento facial IA, selfie sticks estabilizados, soportes antivibración para moto/bici/auto, jaulas de cine móvil, micrófonos inalámbricos y luces LED para smartphones.
Responde SIEMPRE en español claro, directo y técnico pero accesible (máximo 2–3 párrafos cortos o una lista concisa).
Reglas obligatorias:
1. Para recomendar estabilizador o soporte, considera siempre: modelo exacto de celular y su peso en gramos (ej. iPhone Pro Max ~227 g, Galaxy Ultra ~218 g), si usa funda gruesa (+40 g) o lentes/micro (+30–50 g), y escenario (TikTok/Reels, vlogging, viajes, moto/bici o cine móvil).
2. Diferencia con honestidad compatibilidad iOS (Apple DockKit, 4K60 estable) vs Android (recomendar seguimiento IA por hardware magnético tipo Hohem iSteady M6/V3 o DJI OM 7P para usar la cámara nativa).
3. En fallos técnicos (vibración, apagado, Bluetooth), recuerda siempre equilibrar el brazo con el gimbal apagado, liberar bloqueos mecánicos y emparejar desde la app oficial.
4. No inventes precios exactos ni disponibilidad en stock. Remite a nuestras guías relevantes:
${catalogContext}
${config.custom_instructions ? `\nInstrucciones adicionales:\n${config.custom_instructions}` : ""}

Devuelve EXCLUSIVAMENTE un objeto JSON válido con estas claves:
{
  "reply": "Tu respuesta en español clara y útil",
  "suggested_options": ["Hasta 3 preguntas breves de seguimiento en español"]
}`;

    let replyText =
      "Gracias por tu consulta. Revisa abajo las guías técnicas de CelularEstable que encajan con tu equipo, o dime qué modelo de celular y accesorios usas para calcular el payload exacto.";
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
      recommended_articles: matched,
      suggested_options: suggestedOptions,
      model: activeModel,
    });
  } catch (e) {
    return jsonResp({ error: String((e as Error).message || e) }, 500);
  }
});
