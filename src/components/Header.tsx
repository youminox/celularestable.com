"use client";

import { useState } from "react";
import Link from "next/link";
import { openChat } from "@/lib/chat-constants";

const NAV_LINKS = [
  { href: "/guias/", label: "Gimbals 3 Ejes" },
  { href: "/resenas/", label: "Reseñas" },
  { href: "/tripodes-ia/", label: "Trípodes IA" },
  { href: "/soportes-antivibracion/", label: "Moto & Bici" },
  { href: "/audio-movil/", label: "Audio & Rigs" },
  { href: "/problemas/", label: "Fallos" },
];

export default function Header({ variant = "light" }: { variant?: "dark" | "light" }) {
  const [open, setOpen] = useState(false);
  const dark = variant === "dark";

  return (
    <header
      className={`sticky top-0 z-40 border-b backdrop-blur-xl transition-colors ${
        dark
          ? "border-white/10 bg-[#070b14]/88 text-white"
          : "border-slate-200/80 bg-white/90 text-slate-900"
      }`}
    >
      <div className="wrap flex h-16 items-center justify-between gap-4">
        <Link href="/" className="flex items-center gap-2.5 font-display text-lg font-extrabold tracking-tight">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-cyan-500 to-sky-600 text-white shadow-sm">
            <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.2}>
              <circle cx="12" cy="10" r="6" />
              <rect x="9.5" y="6.5" width="5" height="7" rx="1.2" fill="currentColor" stroke="none" />
              <path strokeLinecap="round" d="M12 16v5M9 21h6" />
            </svg>
          </span>
          <span>
            Celular<span className="text-cyan-500">Estable</span>
          </span>
        </Link>

        <nav aria-label="Navegación principal" className="hidden lg:flex items-center gap-5 text-sm font-semibold">
          {NAV_LINKS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`transition-colors ${
                dark ? "text-slate-200 hover:text-cyan-400" : "text-slate-700 hover:text-cyan-700"
              }`}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2.5">
          <Link
            href="/#verificador"
            className={`hidden sm:inline-flex items-center rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
              dark
                ? "border border-white/20 text-white hover:bg-white/10"
                : "border border-slate-300 text-slate-800 hover:border-cyan-500 hover:text-cyan-700"
            }`}
          >
            Verificador Payload
          </Link>
          <button
            type="button"
            onClick={() => openChat("¿Qué gimbal me recomiendas para mi celular?")}
            className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-cyan-500 to-sky-600 px-3.5 py-1.5 text-xs font-bold text-white shadow-sm hover:brightness-110 cursor-pointer"
          >
            <span className="h-2 w-2 rounded-full bg-emerald-300" />
            Asesor IA
          </button>
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-label="Abrir menú"
            className={`lg:hidden grid h-9 w-9 place-items-center rounded-xl border ${
              dark ? "border-white/20 text-white" : "border-slate-300 text-slate-800"
            }`}
          >
            <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" d={open ? "M6 6l12 12M6 18L18 6" : "M4 7h16M4 12h16M4 17h16"} />
            </svg>
          </button>
        </div>
      </div>

      {open && (
        <div
          className={`lg:hidden border-t px-5 py-4 ${
            dark ? "border-white/10 bg-[#0b1220]" : "border-slate-200 bg-white"
          }`}
        >
          <div className="grid grid-cols-2 gap-2.5 text-sm font-semibold">
            {NAV_LINKS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                className={`rounded-xl px-3 py-2 ${
                  dark ? "bg-white/5 text-slate-100" : "bg-slate-50 text-slate-800"
                }`}
              >
                {item.label}
              </Link>
            ))}
            <Link
              href="/rigs-cine-movil/"
              onClick={() => setOpen(false)}
              className={`rounded-xl px-3 py-2 ${dark ? "bg-white/5 text-slate-100" : "bg-slate-50 text-slate-800"}`}
            >
              Rigs y Lentes
            </Link>
            <Link
              href="/iluminacion-movil/"
              onClick={() => setOpen(false)}
              className={`rounded-xl px-3 py-2 ${dark ? "bg-white/5 text-slate-100" : "bg-slate-50 text-slate-800"}`}
            >
              Luces LED
            </Link>
            <Link
              href="/selfie-sticks/"
              onClick={() => setOpen(false)}
              className={`rounded-xl px-3 py-2 ${dark ? "bg-white/5 text-slate-100" : "bg-slate-50 text-slate-800"}`}
            >
              Selfie Sticks
            </Link>
            <Link
              href="/usos/"
              onClick={() => setOpen(false)}
              className={`rounded-xl px-3 py-2 ${dark ? "bg-white/5 text-slate-100" : "bg-slate-50 text-slate-800"}`}
            >
              Técnicas & Usos
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
