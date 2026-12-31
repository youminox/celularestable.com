"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { CHAT_ENDPOINT, OPEN_CHAT_EVENT } from "@/lib/chat-constants";
import {
  detectUserAmazonRegion,
  type AmazonStoreRegion,
} from "@/lib/amazon";

interface RecArticle {
  slug: string;
  title: string;
  category: string;
  categoryName: string;
  url: string;
  readTime: string;
}

interface RecProduct {
  id?: string;
  name: string;
  title?: string;
  badge?: string;
  asin?: string | null;
  url: string;
  image_url?: string | null;
  price_display?: string | null;
  list_price_display?: string | null;
  savings_percentage?: number | null;
  in_stock?: boolean | null;
  is_out_of_stock?: boolean;
  fetched_at?: string | null;
  live?: boolean;
  region?: AmazonStoreRegion;
  store_name?: string;
  ideal_for?: string;
}

interface ChatMsg {
  role: "user" | "assistant";
  content: string;
  articles?: RecArticle[];
  products?: RecProduct[];
  options?: string[];
}

function getVisitorId(): string {
  try {
    const k = "ce_visitor_id";
    let id = window.localStorage.getItem(k);
    if (!id) {
      id = `ce_${Math.random().toString(36).slice(2, 11)}`;
      window.localStorage.setItem(k, id);
    }
    return id;
  } catch {
    return "ce_anon";
  }
}

export default function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [enabled, setEnabled] = useState(true);
  const [region, setRegion] = useState<AmazonStoreRegion>("US");
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [brokenImages, setBrokenImages] = useState<Record<string, boolean>>({});
  const [messages, setMessages] = useState<ChatMsg[]>([
    {
      role: "assistant",
      content:
        "¡Hola! Soy el asistente técnico de CelularEstable. Te ayudo a elegir gimbal, comprobar compatibilidad con tu iPhone o Android y solucionar vibraciones o calibración. ¿Qué equipo usas?",
      options: [
        "¿Qué gimbal aguanta iPhone Pro Max con funda?",
        "Mi estabilizador vibra o se apaga solo",
        "Mejor soporte antivibración para moto",
      ],
    },
  ]);

  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setRegion(detectUserAmazonRegion());

    fetch(CHAT_ENDPOINT)
      .then((r) => r.json())
      .then((cfg) => {
        if (cfg && cfg.is_enabled === false) setEnabled(false);
        if (cfg?.welcome_message) {
          setMessages((prev) =>
            prev.length === 1
              ? [{ ...prev[0], content: String(cfg.welcome_message) }]
              : prev
          );
        }
      })
      .catch(() => {});

    const onOpen = (e: Event) => {
      const ce = e as CustomEvent<{ prompt?: string }>;
      setOpen(true);
      if (ce.detail?.prompt) setInput(ce.detail.prompt);
    };
    window.addEventListener(OPEN_CHAT_EVENT, onOpen);
    return () => window.removeEventListener(OPEN_CHAT_EVENT, onOpen);
  }, []);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, open]);

  if (!enabled) return null;

  const markBrokenImage = (url: string) => {
    setBrokenImages((prev) => (prev[url] ? prev : { ...prev, [url]: true }));
  };

  const sendMessage = async (text: string) => {
    const clean = text.trim();
    if (!clean || loading) return;
    const currentRegion = detectUserAmazonRegion();
    setRegion(currentRegion);
    setMessages((prev) => [...prev, { role: "user", content: clean }]);
    setInput("");
    setLoading(true);
    try {
      const res = await fetch(CHAT_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          session_id: sessionId,
          visitor_id: getVisitorId(),
          page_url: window.location.href,
          region: currentRegion,
          message: clean,
        }),
      });
      const data = await res.json();
      if (data.session_id) setSessionId(data.session_id);
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content:
            data.reply ||
            "No pude responder ahora mismo. Intenta de nuevo en unos segundos.",
          articles: Array.isArray(data.recommended_articles)
            ? data.recommended_articles
            : [],
          products: Array.isArray(data.recommended_products)
            ? data.recommended_products
            : [],
          options: Array.isArray(data.suggested_options)
            ? data.suggested_options
            : [],
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content:
            "Hubo un problema temporal de conexión. Puedes usar el verificador de payload o explorar las guías del menú superior.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const trackClick = (a: RecArticle) => {
    fetch(CHAT_ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        mode: "track_click",
        session_id: sessionId,
        visitor_id: getVisitorId(),
        article_slug: a.slug,
        article_title: a.title,
        category: a.category,
        target_url: a.url,
        page_url: window.location.href,
      }),
    }).catch(() => {});
  };

  const trackProductClick = (p: RecProduct) => {
    fetch(CHAT_ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        mode: "track_click",
        session_id: sessionId,
        visitor_id: getVisitorId(),
        article_slug: p.asin || p.id || "amazon-product",
        article_title: p.title || p.name,
        category: "amazon-product",
        target_url: p.url,
        page_url: window.location.href,
      }),
    }).catch(() => {});
  };

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    sendMessage(input);
  };

  return (
    <div className="fixed bottom-4 right-4 z-50">
      {!open ? (
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Abrir chat asistente técnico"
          className="flex items-center gap-2.5 rounded-full bg-slate-950 px-4 py-3 text-xs sm:text-sm font-bold text-white shadow-2xl border border-cyan-500/40 hover:bg-slate-900 cursor-pointer"
        >
          <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
          <span>Asesor Gimbals IA</span>
        </button>
      ) : (
        <div className="flex h-[540px] max-h-[84vh] w-[365px] max-w-[calc(100vw-2rem)] flex-col overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-2xl">
          <div className="flex items-center justify-between bg-[#070b14] px-4 py-3.5 text-white">
            <div>
              <p className="font-display text-sm font-extrabold">Asesor Técnico IA</p>
              <p className="text-[11px] text-cyan-300">
                CelularEstable · Gimbals & Video Móvil ({region === "ES" ? "🇪🇸 ES" : "🇺🇸 US"})
              </p>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Cerrar chat"
              className="grid h-8 w-8 place-items-center rounded-full bg-white/10 text-white hover:bg-white/20 cursor-pointer"
            >
              ✕
            </button>
          </div>

          <div className="flex-1 space-y-3 overflow-y-auto bg-slate-50 p-3.5 text-xs sm:text-sm">
            {messages.map((m, i) => (
              <div
                key={i}
                className={`flex flex-col ${m.role === "user" ? "items-end" : "items-start"}`}
              >
                <div
                  className={`max-w-[90%] rounded-2xl px-3.5 py-2.5 leading-relaxed ${
                    m.role === "user"
                      ? "bg-cyan-600 text-white"
                      : "bg-white text-slate-800 border border-slate-200"
                  }`}
                >
                  {m.content}
                </div>

                {m.products && m.products.length > 0 && (
                  <div className="mt-2 w-[92%] space-y-2">
                    {m.products.map((p, pIdx) => {
                      const showLivePrice =
                        p.region === "ES" &&
                        p.live === true &&
                        Boolean(p.price_display);
                      const showListPrice =
                        showLivePrice &&
                        Boolean(
                          p.list_price_display &&
                            p.list_price_display !== p.price_display
                        );
                      const showSavings =
                        showLivePrice &&
                        typeof p.savings_percentage === "number" &&
                        p.savings_percentage > 0;
                      const showImg = Boolean(
                        p.image_url && !brokenImages[p.image_url]
                      );
                      const storeLabel =
                        p.store_name ||
                        (p.region === "ES" ? "Amazon.es" : "Amazon.com");

                      return (
                        <div
                          key={`${p.asin || p.id || p.name}-${pIdx}`}
                          className="rounded-2xl border border-amber-300/80 bg-white p-2.5 shadow-2xs"
                        >
                          <div className="flex items-start gap-2.5">
                            {showImg && p.image_url && (
                              <a
                                href={p.url}
                                target="_blank"
                                rel="nofollow sponsored noopener noreferrer"
                                onClick={() => trackProductClick(p)}
                                className="flex h-16 w-16 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white p-1.5"
                              >
                                <img
                                  src={p.image_url}
                                  alt={p.title || p.name}
                                  loading="lazy"
                                  onError={() => markBrokenImage(p.image_url!)}
                                  className="h-full w-full object-contain"
                                />
                              </a>
                            )}

                            <div className="min-w-0 flex-1">
                              {p.badge && (
                                <span className="inline-block rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-extrabold text-amber-900">
                                  {p.badge}
                                </span>
                              )}
                              <p className="mt-1 text-xs font-extrabold leading-snug text-slate-900 line-clamp-2">
                                {p.title || p.name}
                              </p>

                              {showLivePrice && (
                                <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                                  <span className="font-display text-sm font-extrabold text-slate-950">
                                    {p.price_display}
                                  </span>
                                  {showListPrice && (
                                    <span className="text-[10px] text-slate-400 line-through">
                                      {p.list_price_display}
                                    </span>
                                  )}
                                  {showSavings && (
                                    <span className="rounded-full bg-emerald-100 px-1.5 py-0.5 text-[10px] font-extrabold text-emerald-800">
                                      -{p.savings_percentage}%
                                    </span>
                                  )}
                                  {p.is_out_of_stock ? (
                                    <span className="text-[10px] font-bold text-amber-700">
                                      Sin stock
                                    </span>
                                  ) : p.in_stock ? (
                                    <span className="text-[10px] font-bold text-emerald-700">
                                      ✓ En stock
                                    </span>
                                  ) : null}
                                </div>
                              )}

                              <a
                                href={p.url}
                                target="_blank"
                                rel="nofollow sponsored noopener noreferrer"
                                onClick={() => trackProductClick(p)}
                                className="mt-2 inline-flex w-full items-center justify-center gap-1 rounded-xl bg-gradient-to-r from-amber-400 to-amber-500 px-2.5 py-1.5 text-[11px] font-extrabold text-slate-950 transition hover:from-amber-300 hover:to-amber-400"
                              >
                                {showLivePrice
                                  ? `Comprar en ${storeLabel}`
                                  : `Ver en ${storeLabel}`}
                                <span aria-hidden>↗</span>
                              </a>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}

                {m.articles && m.articles.length > 0 && (
                  <div className="mt-2 w-[90%] space-y-1.5">
                    {m.articles.map((a) => (
                      <a
                        key={a.slug}
                        href={a.url}
                        onClick={() => trackClick(a)}
                        className="block rounded-xl border border-cyan-200 bg-cyan-50/70 px-3 py-2 text-xs font-bold text-cyan-950 hover:bg-cyan-100"
                      >
                        📄 {a.title}
                      </a>
                    ))}
                  </div>
                )}

                {m.options && m.options.length > 0 && i === messages.length - 1 && (
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {m.options.map((opt) => (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => sendMessage(opt)}
                        className="rounded-full border border-slate-300 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:border-cyan-500 hover:text-cyan-800 cursor-pointer"
                      >
                        {opt}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ))}
            {loading && (
              <div className="text-xs font-semibold text-slate-400 px-2">
                Analizando equipo...
              </div>
            )}
            <div ref={endRef} />
          </div>

          <form
            onSubmit={onSubmit}
            className="flex gap-2 border-t border-slate-200 bg-white p-3"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ej: iPhone 16 Pro Max con funda..."
              className="flex-1 rounded-xl border border-slate-300 px-3 py-2 text-xs sm:text-sm focus:border-cyan-500 focus:outline-none"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="rounded-xl bg-cyan-600 px-3.5 py-2 text-xs font-extrabold text-white hover:bg-cyan-700 disabled:opacity-50 cursor-pointer"
            >
              Enviar
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
