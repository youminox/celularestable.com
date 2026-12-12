"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { CHAT_ENDPOINT, OPEN_CHAT_EVENT } from "@/lib/chat-constants";

interface RecArticle {
  slug: string;
  title: string;
  category: string;
  categoryName: string;
  url: string;
  readTime: string;
}

interface ChatMsg {
  role: "user" | "assistant";
  content: string;
  articles?: RecArticle[];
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
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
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

  const sendMessage = async (text: string) => {
    const clean = text.trim();
    if (!clean || loading) return;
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
          message: clean,
        }),
      });
      const data = await res.json();
      if (data.session_id) setSessionId(data.session_id);
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: data.reply || "No pude responder ahora mismo. Intenta de nuevo en unos segundos.",
          articles: Array.isArray(data.recommended_articles) ? data.recommended_articles : [],
          options: Array.isArray(data.suggested_options) ? data.suggested_options : [],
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
        <div className="flex h-[520px] max-h-[82vh] w-[350px] max-w-[calc(100vw-2rem)] flex-col overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-2xl">
          <div className="flex items-center justify-between bg-[#070b14] px-4 py-3.5 text-white">
            <div>
              <p className="font-display text-sm font-extrabold">Asesor Técnico IA</p>
              <p className="text-[11px] text-cyan-300">CelularEstable · Gimbals & Video Móvil</p>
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
              <div key={i} className={`flex flex-col ${m.role === "user" ? "items-end" : "items-start"}`}>
                <div
                  className={`max-w-[88%] rounded-2xl px-3.5 py-2.5 leading-relaxed ${
                    m.role === "user"
                      ? "bg-cyan-600 text-white"
                      : "bg-white text-slate-800 border border-slate-200"
                  }`}
                >
                  {m.content}
                </div>

                {m.articles && m.articles.length > 0 && (
                  <div className="mt-2 w-[88%] space-y-1.5">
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
              <div className="text-xs font-semibold text-slate-400 px-2">Analizando equipo...</div>
            )}
            <div ref={endRef} />
          </div>

          <form onSubmit={onSubmit} className="flex gap-2 border-t border-slate-200 bg-white p-3">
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
