import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "jsr:@supabase/supabase-js@2";

// celularestable-images — 20 fotografías realistas para artículos transaccionales de celularestable.com
// Modelo: gpt-image-2.5-flare · quality: "low" · output_format: "webp"
// Seguridad: token por cabecera (hash SHA-256) + TOPE DURO de 20 imágenes en servidor.

const SITE_SOURCE = "celularestable.com";
const MAX_IMAGES = 20;
const TOKEN_SHA256 = "1bb521c06d0e65767c844edec8d3730d4f5e59981ffe5980b916ccb364286690";
const MODEL = "gpt-image-2.5-flare";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-ce-token",
};

const STYLE =
  "Ultra-realistic editorial photograph shot on a full-frame camera with a 35mm f/1.8 lens, natural lighting, authentic modern 3-axis smartphone gimbal stabilizer, AI tracking tripod, motorcycle vibration-damped phone mount, or mobile filmmaking rig holding a sleek modern smartphone (camera module facing forward or screen dark/angled away so no UI text appears), anatomically accurate hands and mechanical gimbal arms, crisp matte black anodized aluminum and polycarbonate textures. Absolutely no text, no letters, no numbers, no brand logos, no watermarks, no deformed phone screens or extra fingers.";

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors, "Content-Type": "application/json" } });

async function sha256(s: string) {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s));
  return Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, "0")).join("");
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  try {
    if ((await sha256(req.headers.get("x-ce-token") || "")) !== TOKEN_SHA256) {
      return json({ ok: false, error: "unauthorized" }, 401);
    }
    const openaiKey = Deno.env.get("OPENAI_API_KEY");
    if (!openaiKey) throw new Error("OPENAI_API_KEY not set");
    const supabase = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);

    const { slug, prompt } = await req.json();
    if (!slug || !prompt || !/^[a-z0-9-]+$/.test(slug)) {
      throw new Error("slug (a-z0-9-) and prompt are required");
    }

    // Tope duro en servidor: nunca más de 20 imágenes para celularestable.com
    const { data: used } = await supabase
      .from("token_usage")
      .select("slug")
      .eq("source", SITE_SOURCE)
      .eq("content_type", "ai_image");
    const usedCount = (used || []).length;
    if (usedCount >= MAX_IMAGES) {
      return json({ ok: false, error: `cap_reached: ${MAX_IMAGES} imágenes ya generadas` }, 429);
    }

    const r = await fetch("https://api.openai.com/v1/images/generations", {
      method: "POST",
      headers: { Authorization: `Bearer ${openaiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        model: MODEL,
        prompt: `${prompt}. ${STYLE}`,
        size: "1536x1024",
        quality: "low",
        output_format: "webp",
        n: 1,
      }),
    });
    const j = await r.json();
    const b64 = j?.data?.[0]?.b64_json;
    if (!b64) {
      return json({ ok: false, error: j?.error?.message || `HTTP ${r.status}`, model: MODEL }, 502);
    }

    await supabase.from("token_usage").insert({
      source: SITE_SOURCE,
      content_type: "ai_image",
      model: MODEL,
      prompt_tokens: 0,
      completion_tokens: 0,
      total_tokens: 0,
      images_generated: 1,
      estimated_cost_usd: 0.011,
      slug,
    });
    return json({ ok: true, b64, model: MODEL, used: usedCount + 1, max: MAX_IMAGES });
  } catch (e) {
    return json({ ok: false, error: String((e as Error).message || e) }, 500);
  }
});
