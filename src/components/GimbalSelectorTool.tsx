"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  buildAmazonSearchUrl,
  detectUserAmazonRegion,
  type AmazonStoreRegion,
} from "@/lib/amazon";

const PHONES = [
  { id: "iphone-promax", label: "iPhone 16 / 15 Pro Max", weight: 227, os: "iOS" },
  { id: "galaxy-ultra", label: "Samsung Galaxy S25 / S24 Ultra", weight: 225, os: "Android" },
  { id: "xiaomi-ultra", label: "Xiaomi 14 / 15 Ultra", weight: 220, os: "Android" },
  { id: "iphone-pro", label: "iPhone 16 / 15 Pro o Estándar", weight: 185, os: "iOS" },
  { id: "android-mid", label: "Android Gama Media (6.5–6.7\")", weight: 195, os: "Android" },
  { id: "foldable", label: "Plegable tipo Galaxy Z Fold", weight: 239, os: "Android" },
];

const ACCESSORIES = [
  { id: "case", label: "Funda protectora / MagSafe", grams: 40 },
  { id: "lens", label: "Lente externo o filtro ND magnético", grams: 38 },
  { id: "mic", label: "Receptor micrófono USB-C / Lightning", grams: 20 },
  { id: "light", label: "Luz LED de relleno acoplada", grams: 45 },
];

const SCENARIOS = [
  { id: "reels", label: "TikTok / Reels vertical y vlogging diario" },
  { id: "travel", label: "Viajes ligeros y caminatas largas" },
  { id: "cinema", label: "Cine móvil ProRes / control manual" },
  { id: "moto", label: "Motocicleta, bicicleta o deportes" },
  { id: "desk", label: "Escritorio, cocina o clases manos libres 360°" },
];

export default function GimbalSelectorTool() {
  const [phoneId, setPhoneId] = useState("iphone-promax");
  const [accIds, setAccIds] = useState<string[]>(["case"]);
  const [scenario, setScenario] = useState("reels");
  const [region, setRegion] = useState<AmazonStoreRegion>("US");

  useEffect(() => {
    setRegion(detectUserAmazonRegion());
  }, []);

  const toggleAcc = (id: string) =>
    setAccIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));

  const phone = PHONES.find((p) => p.id === phoneId) || PHONES[0];
  const accWeight = ACCESSORIES.filter((a) => accIds.includes(a.id)).reduce(
    (sum, a) => sum + a.grams,
    0
  );
  const totalGrams = phone.weight + accWeight;
  const recommendedPayload = Math.ceil((totalGrams * 1.15) / 10) * 10;

  let recTitle = "DJI Osmo Mobile 7P (Payload 300 g + Módulo IA)";
  let recQuery = "DJI Osmo Mobile 7P estabilizador smartphone";
  let recGuide = "/guias/mejores-estabilizadores-para-celular/";
  let recReason =
    "Su módulo multifunción sigue tu rostro en cámara nativa sin depender de apps y soporta cómodamente tu peso total con margen de seguridad.";
  let warning = "";

  if (scenario === "moto") {
    recTitle = "Quad Lock / Peak Design con Amortiguador de Vibraciones OIS";
    recQuery = "Quad Lock soporte moto amortiguador vibraciones";
    recGuide = "/soportes-antivibracion/";
    recReason =
      "En motocicleta jamás debes montar un gimbal motorizado ni un soporte rígido sin elastómeros: las frecuencias del motor (50–200 Hz) dañan la cámara OIS.";
  } else if (scenario === "desk") {
    recTitle =
      phone.os === "iOS"
        ? "Belkin Auto-Tracking Stand Pro (Apple DockKit 360°)"
        : "Trípode Seguimiento Facial IA 360° sin App (Hohem / Ulanzi)";
    recQuery =
      phone.os === "iOS"
        ? "Belkin Auto-Tracking Stand Pro DockKit"
        : "tripode seguimiento facial inteligente 360 sin app";
    recGuide = "/tripodes-ia/";
    recReason =
      "Para grabarte solo en escritorio, cocina o entrenamientos, un trípode IA 360° elimina el peso en mano y sigue tus gestos automáticamente.";
  } else if (totalGrams >= 290 || scenario === "cinema") {
    recTitle = "Hohem iSteady M6 Kit (Payload 400 g + Sensor IA)";
    recQuery = "Hohem iSteady M6 Kit estabilizador 400g";
    recGuide = "/resenas/hohem-isteady-m6-kit/";
    recReason =
      "Tu conjunto supera los 290 g o exige control manual pesado. Los gimbals plegables básicos (280–290 g) vibrarán o se apagarán; el motor de 400 g del iSteady M6 trabaja sobrado.";
    warning =
      "Alerta de torque: los gimbals compactos económicos (máx. 280 g) se sobrecargarán con esta configuración.";
  } else if (phone.os === "iOS" && (scenario === "reels" || scenario === "travel")) {
    recTitle = "Insta360 Flow 2 Pro (Apple DockKit + Paneo 360°)";
    recQuery = "Insta360 Flow 2 Pro estabilizador iPhone";
    recGuide = "/guias/mejores-estabilizadores-para-viajes/";
    recReason =
      "Con iPhone por debajo de 290 g, DockKit permite seguimiento nativo en la app Cámara, Blackmagic Camera o Instagram con plegado de bolsillo.";
  } else if (scenario === "travel") {
    recTitle = "Hohem iSteady V3 (Plegable 300 g + Mando Desmontable)";
    recQuery = "Hohem iSteady V3 estabilizador plegable";
    recGuide = "/guias/mejores-estabilizadores-para-viajes/";
    recReason =
      "Combina seguimiento IA sin app (clave en Android para mantener 4K60 nativo), varilla extensible, trípode y 13 horas de batería.";
  }

  const amazonHref = buildAmazonSearchUrl({ name: recTitle, query: recQuery }, region);

  return (
    <div className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 shadow-xl shadow-slate-900/5">
      <div className="grid gap-8 lg:grid-cols-[1.15fr_0.85fr]">
        <div className="space-y-6">
          <div>
            <label
              htmlFor="ce-phone-select"
              className="block text-xs font-extrabold uppercase tracking-widest text-slate-500"
            >
              1. Elige tu modelo o gama de celular
            </label>
            <select
              id="ce-phone-select"
              value={phoneId}
              onChange={(e) => setPhoneId(e.target.value)}
              className="mt-2 w-full rounded-xl border border-slate-300 bg-slate-50 px-4 py-3 text-sm font-bold text-slate-900 focus:border-cyan-500 focus:outline-none"
            >
              {PHONES.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.label} (~{p.weight} g · {p.os})
                </option>
              ))}
            </select>
          </div>

          <div>
            <p className="text-xs font-extrabold uppercase tracking-widest text-slate-500">
              2. Accesorios que montarás sobre el celular
            </p>
            <div className="mt-2.5 grid gap-2 sm:grid-cols-2">
              {ACCESSORIES.map((a) => {
                const active = accIds.includes(a.id);
                return (
                  <button
                    key={a.id}
                    type="button"
                    onClick={() => toggleAcc(a.id)}
                    className={`flex items-center justify-between rounded-xl border px-3.5 py-2.5 text-left text-xs font-bold transition cursor-pointer ${
                      active
                        ? "border-cyan-500 bg-cyan-50 text-cyan-950"
                        : "border-slate-200 bg-white text-slate-700 hover:border-slate-300"
                    }`}
                  >
                    <span>{a.label}</span>
                    <span className="ml-2 shrink-0 rounded-md bg-slate-900/5 px-1.5 py-0.5 text-[11px]">
                      +{a.grams} g
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <p className="text-xs font-extrabold uppercase tracking-widest text-slate-500">
              3. Escenario principal de grabación
            </p>
            <div className="mt-2.5 flex flex-wrap gap-2">
              {SCENARIOS.map((sc) => (
                <button
                  key={sc.id}
                  type="button"
                  onClick={() => setScenario(sc.id)}
                  className={`rounded-full border px-3.5 py-2 text-xs font-bold transition cursor-pointer ${
                    scenario === sc.id
                      ? "border-slate-900 bg-slate-900 text-white"
                      : "border-slate-200 bg-slate-50 text-slate-700 hover:border-cyan-500"
                  }`}
                >
                  {sc.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="flex flex-col justify-between rounded-2xl bg-[#070b14] p-6 text-white">
          <div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-extrabold uppercase tracking-widest text-cyan-400">
                Cálculo de Payload Real
              </span>
              <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-xs font-bold text-slate-200">
                {phone.os}
              </span>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-3">
              <div className="rounded-xl bg-white/5 p-3.5 border border-white/10">
                <p className="text-[11px] uppercase tracking-wider text-slate-400">
                  Peso total montado
                </p>
                <p className="mt-1 font-display text-3xl font-extrabold text-white">
                  {totalGrams} <span className="text-base text-cyan-400">g</span>
                </p>
              </div>
              <div className="rounded-xl bg-white/5 p-3.5 border border-white/10">
                <p className="text-[11px] uppercase tracking-wider text-slate-400">
                  Torque recomendado
                </p>
                <p className="mt-1 font-display text-3xl font-extrabold text-amber-400">
                  ≥ {recommendedPayload} <span className="text-base">g</span>
                </p>
              </div>
            </div>

            {warning && (
              <p className="mt-4 rounded-xl border border-amber-400/40 bg-amber-500/15 px-3.5 py-2.5 text-xs font-semibold text-amber-200">
                ⚠️ {warning}
              </p>
            )}

            <div className="mt-5 border-t border-white/10 pt-5">
              <p className="text-[11px] font-bold uppercase tracking-widest text-slate-400">
                Equipo óptimo recomendado
              </p>
              <h3 className="mt-1 font-display text-xl font-extrabold text-white">
                {recTitle}
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-slate-300">{recReason}</p>
            </div>
          </div>

          <div className="mt-6 flex flex-col gap-2.5">
            <a
              href={amazonHref}
              target="_blank"
              rel="nofollow sponsored noopener noreferrer"
              className="btn btn-amber w-full text-center text-sm"
            >
              Ver en {region === "ES" ? "Amazon.es" : "Amazon.com"} ↗
            </a>
            <Link
              href={recGuide}
              className="btn btn-glass w-full text-center text-xs"
            >
              Leer guía comparativa completa →
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
