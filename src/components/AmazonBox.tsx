"use client";

import { useEffect, useMemo, useState } from "react";
import {
  buildAmazonSearchUrl,
  detectUserAmazonRegion,
  saveUserAmazonRegion,
  type AmazonStoreRegion,
  type ProductRecommendation,
} from "@/lib/amazon";
import {
  fetchAmazonBundle,
  fetchAmazonSearch,
  fetchAmazonVariations,
  formatAmazonFetchedAt,
  type AmazonBundleResponse,
  type AmazonLiveItem,
  type AmazonVariation,
} from "@/lib/amazon-creators-client";
import { AMAZON_DISCLOSURE } from "@/lib/site";

interface ResolvedProductOffer {
  liveItem: AmazonLiveItem | null;
  alternatives: AmazonLiveItem[];
  variations: AmazonVariation[];
  selectedVariation: AmazonVariation | null;
}

function getQueryES(p: ProductRecommendation): string {
  return (p.queryES || p.query || p.name).trim();
}

function getExplicitAsinES(p: ProductRecommendation): string {
  return String(p.asinES || p.asin || "").trim().toUpperCase();
}

export default function AmazonBox({
  products,
  title = "Modelos analizados y ofertas verificadas en Amazon",
  compact = false,
  eyebrow = "Selección Técnica Verificada",
}: {
  products: ProductRecommendation[];
  title?: string;
  compact?: boolean;
  eyebrow?: string;
}) {
  const [region, setRegion] = useState<AmazonStoreRegion>("US");
  const [viewMode, setViewMode] = useState<"cards" | "table">("cards");
  const [bundle, setBundle] = useState<AmazonBundleResponse | null>(null);
  const [extraVariations, setExtraVariations] = useState<
    Record<string, AmazonVariation[]>
  >({});
  const [extraAlternatives, setExtraAlternatives] = useState<
    Record<string, AmazonLiveItem[]>
  >({});
  const [selectedVarByKey, setSelectedVarByKey] = useState<
    Record<string, string>
  >({});
  const [brokenImages, setBrokenImages] = useState<Record<string, boolean>>({});

  useEffect(() => {
    setRegion(detectUserAmazonRegion());
  }, []);

  const productsSignature = useMemo(
    () =>
      (products || [])
        .map((p) => `${getExplicitAsinES(p)}|${getQueryES(p)}`)
        .join("||"),
    [products]
  );

  // Fetch live ES bundle via Creators API (deduplicated & cached)
  useEffect(() => {
    if (region !== "ES" || !products || products.length === 0) return;

    let cancelled = false;
    const asins: string[] = [];
    const searchQueries: string[] = [];

    for (const p of products) {
      const asin = getExplicitAsinES(p);
      if (asin && /^[A-Z0-9]{10}$/.test(asin)) {
        asins.push(asin);
      } else {
        const q = getQueryES(p);
        if (q && searchQueries.length < 6) searchQueries.push(q);
      }
    }

    const variationAsin = asins[0] || undefined;

    fetchAmazonBundle({ asins, searchQueries, variationAsin }).then(
      async (res) => {
        if (cancelled) return;
        setBundle(res);
        if (!res.live) return;

        // Collect resolved primary ASINs for variations (up to 3) and OOS fallback search
        const resolvedAsins: string[] = [];
        const oosQueries: { key: string; query: string; excludeAsin: string }[] = [];

        products.forEach((p, idx) => {
          const expAsin = getExplicitAsinES(p);
          const q = getQueryES(p);
          const item =
            (expAsin && res.items[expAsin]) ||
            (Array.isArray(res.searches[q]) ? res.searches[q][0] : null) ||
            null;
          if (!item) return;

          if (item.asin && item.asin !== variationAsin && resolvedAsins.length < 3) {
            resolvedAsins.push(item.asin);
          }

          if (item.is_out_of_stock) {
            const existingAlts = (res.searches[q] || []).filter(
              (alt) => alt.asin !== item.asin && alt.in_stock && !alt.is_out_of_stock
            );
            if (existingAlts.length === 0) {
              oosQueries.push({
                key: `${p.name}-${idx}`,
                query: q,
                excludeAsin: item.asin,
              });
            }
          }
        });

        // Fetch GetVariations for resolved ASINs (e.g. Creator Combo / colors)
        if (resolvedAsins.length > 0) {
          const varResults = await Promise.all(
            resolvedAsins.map((a) => fetchAmazonVariations(a))
          );
          if (!cancelled) {
            setExtraVariations((prev) => {
              const next = { ...prev };
              varResults.forEach((vr) => {
                if (vr.live && vr.variations.length > 1) {
                  next[vr.asin] = vr.variations;
                }
              });
              return next;
            });
          }
        }

        // Fetch in-stock alternatives via SearchItems for any out-of-stock ASIN
        if (oosQueries.length > 0) {
          const altResults = await Promise.all(
            oosQueries.map(async (oq) => {
              const sr = await fetchAmazonSearch(oq.query, 4);
              const alts = sr.results
                .filter(
                  (alt) =>
                    alt.asin !== oq.excludeAsin &&
                    alt.in_stock &&
                    !alt.is_out_of_stock
                )
                .slice(0, 2);
              return { key: oq.key, alts };
            })
          );
          if (!cancelled) {
            setExtraAlternatives((prev) => {
              const next = { ...prev };
              altResults.forEach(({ key, alts }) => {
                if (alts.length > 0) next[key] = alts;
              });
              return next;
            });
          }
        }
      }
    );

    return () => {
      cancelled = true;
    };
  }, [region, productsSignature, products]);

  const switchRegion = (r: AmazonStoreRegion) => {
    setRegion(r);
    saveUserAmazonRegion(r);
  };

  const markBrokenImage = (url: string) => {
    setBrokenImages((prev) => (prev[url] ? prev : { ...prev, [url]: true }));
  };

  const isEsLive = region === "ES" && Boolean(bundle?.live);

  const resolvedOffers: ResolvedProductOffer[] = useMemo(() => {
    return (products || []).map((p, idx) => {
      if (!isEsLive || !bundle) {
        return {
          liveItem: null,
          alternatives: [],
          variations: [],
          selectedVariation: null,
        };
      }

      const key = `${p.name}-${idx}`;
      const expAsin = getExplicitAsinES(p);
      const q = getQueryES(p);
      const searchHits = Array.isArray(bundle.searches[q])
        ? bundle.searches[q]
        : [];
      const liveItem =
        (expAsin && bundle.items[expAsin]) || searchHits[0] || null;

      const asin = liveItem?.asin || expAsin;
      const bundleVars =
        asin &&
        bundle.variations.length > 1 &&
        (asin === getExplicitAsinES(products[0]) ||
          bundle.variations.some((v) => v.asin === asin))
          ? bundle.variations
          : [];
      const variations =
        (asin && extraVariations[asin]?.length > 1
          ? extraVariations[asin]
          : bundleVars) || [];

      const selectedAsin = selectedVarByKey[key];
      const selectedVariation =
        variations.find((v) => v.asin === selectedAsin) || null;

      const fromSearchAlts = searchHits
        .filter(
          (alt) =>
            alt.asin !== liveItem?.asin && alt.in_stock && !alt.is_out_of_stock
        )
        .slice(0, 2);
      const alternatives =
        fromSearchAlts.length > 0
          ? fromSearchAlts
          : extraAlternatives[key] || [];

      return {
        liveItem,
        alternatives,
        variations,
        selectedVariation,
      };
    });
  }, [
    products,
    isEsLive,
    bundle,
    extraVariations,
    extraAlternatives,
    selectedVarByKey,
  ]);

  const latestFetchedAt = useMemo(() => {
    if (!isEsLive) return "";
    let latest = "";
    for (const offer of resolvedOffers) {
      const ts = offer.liveItem?.fetched_at || "";
      if (ts && ts > latest) latest = ts;
    }
    return formatAmazonFetchedAt(latest);
  }, [isEsLive, resolvedOffers]);

  // Top spec keys for comparative table view
  const tableSpecKeys = useMemo(() => {
    const counts = new Map<string, number>();
    for (const p of products || []) {
      if (!p.specs) continue;
      for (const k of Object.keys(p.specs)) {
        counts.set(k, (counts.get(k) || 0) + 1);
      }
    }
    return Array.from(counts.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 4)
      .map(([k]) => k);
  }, [products]);

  if (!products || products.length === 0) return null;

  const storeName = region === "ES" ? "Amazon.es" : "Amazon.com";
  const showViewToggle = products.length > 1;

  return (
    <section
      aria-label="Recomendaciones en Amazon"
      className="my-10 rounded-3xl border border-amber-300/70 bg-gradient-to-br from-amber-50/70 via-white to-slate-50 p-5 sm:p-7 shadow-sm"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-amber-200/80 pb-4">
        <div>
          <p className="text-xs font-extrabold uppercase tracking-widest text-amber-700">
            {eyebrow}
          </p>
          <h2 className="mt-1 font-display text-xl sm:text-2xl font-extrabold text-slate-900">
            {title}
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {showViewToggle && (
            <div
              role="group"
              aria-label="Cambiar vista de productos"
              className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-white p-1 text-xs font-bold text-slate-600 shadow-2xs"
            >
              <button
                type="button"
                onClick={() => setViewMode("cards")}
                className={`rounded-full px-3 py-1 transition cursor-pointer ${
                  viewMode === "cards"
                    ? "bg-slate-900 text-white font-extrabold"
                    : "hover:text-slate-900"
                }`}
              >
                Tarjetas
              </button>
              <button
                type="button"
                onClick={() => setViewMode("table")}
                className={`rounded-full px-3 py-1 transition cursor-pointer ${
                  viewMode === "table"
                    ? "bg-slate-900 text-white font-extrabold"
                    : "hover:text-slate-900"
                }`}
              >
                Tabla comparativa
              </button>
            </div>
          )}

          <div className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-white px-2.5 py-1 text-xs font-bold text-slate-600 shadow-2xs">
            <span className="pr-1 text-slate-400">Tienda:</span>
            <button
              type="button"
              onClick={() => switchRegion("ES")}
              className={`rounded-full px-2.5 py-0.5 transition cursor-pointer ${
                region === "ES"
                  ? "bg-amber-500 text-slate-950 font-extrabold"
                  : "hover:text-slate-900"
              }`}
            >
              🇪🇸 España
            </button>
            <button
              type="button"
              onClick={() => switchRegion("US")}
              className={`rounded-full px-2.5 py-0.5 transition cursor-pointer ${
                region === "US"
                  ? "bg-amber-500 text-slate-950 font-extrabold"
                  : "hover:text-slate-900"
              }`}
            >
              🇺🇸 USA / LatAm
            </button>
          </div>
        </div>
      </div>

      {viewMode === "table" && showViewToggle ? (
        <div className="mt-6 overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-2xs">
          <table className="w-full border-collapse text-left text-xs sm:text-sm">
            <thead className="bg-slate-900 text-slate-50">
              <tr>
                <th className="px-4 py-3 font-bold">Modelo</th>
                {tableSpecKeys.map((k) => (
                  <th key={k} className="px-3 py-3 font-bold whitespace-nowrap">
                    {k}
                  </th>
                ))}
                <th className="px-3 py-3 font-bold whitespace-nowrap">
                  {isEsLive ? "Precio Amazon.es" : `Oferta ${storeName}`}
                </th>
                <th className="px-4 py-3 font-bold text-right">Enlace</th>
              </tr>
            </thead>
            <tbody>
              {products.map((p, idx) => {
                const offer = resolvedOffers[idx];
                const active = offer.selectedVariation || offer.liveItem;
                const livePrice =
                  isEsLive && active?.price_display ? active.price_display : null;
                const listPrice =
                  isEsLive &&
                  active?.list_price_display &&
                  active.list_price_display !== active.price_display
                    ? active.list_price_display
                    : null;
                const savingsPct =
                  isEsLive &&
                  typeof active?.savings_percentage === "number" &&
                  active.savings_percentage > 0
                    ? active.savings_percentage
                    : null;
                const isOut = isEsLive && Boolean(active?.is_out_of_stock);
                const inStock =
                  isEsLive && Boolean(active?.in_stock) && !isOut;
                const imgUrl = isEsLive
                  ? (offer.selectedVariation?.image_url ||
                      offer.liveItem?.image_medium_url ||
                      offer.liveItem?.image_large_url ||
                      "")
                  : "";
                const showImg = Boolean(imgUrl && !brokenImages[imgUrl]);
                const href =
                  (isEsLive && active?.detail_page_url) ||
                  buildAmazonSearchUrl(p, region);

                return (
                  <tr
                    key={`${p.name}-${idx}`}
                    className={idx % 2 === 0 ? "bg-white" : "bg-slate-50/70"}
                  >
                    <td className="px-4 py-3 border-b border-slate-100">
                      <div className="flex items-center gap-3 min-w-[210px]">
                        {showImg && (
                          <div className="h-12 w-12 shrink-0 rounded-xl border border-slate-200 bg-white p-1 flex items-center justify-center">
                            <img
                              src={imgUrl}
                              alt={p.name}
                              loading="lazy"
                              onError={() => markBrokenImage(imgUrl)}
                              className="h-full w-full object-contain"
                            />
                          </div>
                        )}
                        <div>
                          {p.badge && (
                            <span className="inline-block rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-extrabold text-amber-900 mb-1">
                              {p.badge}
                            </span>
                          )}
                          <p className="font-bold text-slate-900 leading-snug">
                            {idx + 1}. {p.name}
                          </p>
                        </div>
                      </div>
                    </td>
                    {tableSpecKeys.map((k) => (
                      <td
                        key={k}
                        className="px-3 py-3 border-b border-slate-100 text-slate-700"
                      >
                        {p.specs?.[k] || "—"}
                      </td>
                    ))}
                    <td className="px-3 py-3 border-b border-slate-100 whitespace-nowrap">
                      {livePrice ? (
                        <div className="space-y-0.5">
                          <div className="flex items-center gap-1.5">
                            <span className="font-display text-base font-extrabold text-slate-950">
                              {livePrice}
                            </span>
                            {savingsPct && (
                              <span className="rounded-full bg-emerald-100 px-1.5 py-0.5 text-[10px] font-extrabold text-emerald-800">
                                -{savingsPct}%
                              </span>
                            )}
                          </div>
                          {listPrice && (
                            <p className="text-[11px] text-slate-400 line-through">
                              {listPrice}
                            </p>
                          )}
                          {isOut ? (
                            <p className="text-[11px] font-bold text-amber-700">
                              Temporalmente sin stock
                            </p>
                          ) : inStock ? (
                            <p className="text-[11px] font-bold text-emerald-700">
                              ✓ En stock
                            </p>
                          ) : null}
                        </div>
                      ) : isOut ? (
                        <span className="inline-flex rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-bold text-amber-900">
                          Temporalmente sin stock
                        </span>
                      ) : (
                        <span className="text-xs font-semibold text-slate-500">
                          Consultar precio actual
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3 border-b border-slate-100 text-right whitespace-nowrap">
                      <a
                        href={href}
                        target="_blank"
                        rel="nofollow sponsored noopener noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-amber-400 to-amber-500 px-3.5 py-2 text-xs font-extrabold text-slate-950 shadow-2xs transition hover:from-amber-300 hover:to-amber-400"
                      >
                        Ver en {storeName}
                        <span aria-hidden>↗</span>
                      </a>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ) : (
        <div
          className={`mt-6 grid gap-5 ${compact ? "md:grid-cols-2" : "grid-cols-1"}`}
        >
          {products.map((p, idx) => {
            const key = `${p.name}-${idx}`;
            const offer = resolvedOffers[idx];
            const active = offer.selectedVariation || offer.liveItem;
            const livePrice =
              isEsLive && active?.price_display ? active.price_display : null;
            const listPrice =
              isEsLive &&
              active?.list_price_display &&
              active.list_price_display !== active.price_display
                ? active.list_price_display
                : null;
            const savingsPct =
              isEsLive &&
              typeof active?.savings_percentage === "number" &&
              active.savings_percentage > 0
                ? active.savings_percentage
                : null;
            const isOut = isEsLive && Boolean(active?.is_out_of_stock);
            const inStock = isEsLive && Boolean(active?.in_stock) && !isOut;
            const imgUrl = isEsLive
              ? (offer.selectedVariation?.image_url ||
                  offer.liveItem?.image_large_url ||
                  offer.liveItem?.image_medium_url ||
                  "")
              : "";
            const showImg = Boolean(imgUrl && !brokenImages[imgUrl]);
            const href =
              (isEsLive && active?.detail_page_url) ||
              buildAmazonSearchUrl(p, region);

            return (
              <article
                key={key}
                className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-2xs transition hover:border-amber-400/80"
              >
                <div className="flex flex-col sm:flex-row sm:items-start gap-4">
                  {showImg && (
                    <a
                      href={href}
                      target="_blank"
                      rel="nofollow sponsored noopener noreferrer"
                      className="mx-auto sm:mx-0 flex h-36 w-36 shrink-0 items-center justify-center rounded-2xl border border-slate-200/80 bg-white p-3 shadow-2xs"
                    >
                      <img
                        src={imgUrl}
                        alt={active?.title || p.name}
                        loading="lazy"
                        onError={() => markBrokenImage(imgUrl)}
                        className="h-full w-full object-contain"
                      />
                    </a>
                  )}

                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          {p.badge && (
                            <span className="inline-flex items-center rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-extrabold text-amber-900">
                              {p.badge}
                            </span>
                          )}
                          {savingsPct && (
                            <span className="inline-flex items-center rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-extrabold text-emerald-800">
                              -{savingsPct}%
                            </span>
                          )}
                          {inStock && livePrice && (
                            <span className="inline-flex items-center rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 text-[11px] font-extrabold text-emerald-800">
                              ✓ En stock
                            </span>
                          )}
                        </div>

                        <h3 className="mt-2 font-display text-lg sm:text-xl font-extrabold text-slate-900">
                          {idx + 1}. {p.name}
                        </h3>
                        {p.idealFor && (
                          <p className="mt-1 text-xs font-semibold text-cyan-800">
                            Perfil ideal: {p.idealFor}
                          </p>
                        )}
                      </div>

                      <div className="flex flex-col items-start sm:items-end gap-2 shrink-0">
                        {livePrice && (
                          <div className="flex items-baseline gap-2">
                            <span className="font-display text-2xl font-extrabold text-slate-950">
                              {livePrice}
                            </span>
                            {listPrice && (
                              <span className="text-xs font-semibold text-slate-400 line-through">
                                {listPrice}
                              </span>
                            )}
                          </div>
                        )}

                        <a
                          href={href}
                          target="_blank"
                          rel="nofollow sponsored noopener noreferrer"
                          className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-gradient-to-r from-amber-400 to-amber-500 px-4 py-2.5 text-xs sm:text-sm font-extrabold text-slate-950 shadow-xs transition hover:from-amber-300 hover:to-amber-400"
                        >
                          {livePrice
                            ? `Comprar en ${storeName}`
                            : `Ver precio en ${storeName}`}
                          <span aria-hidden>↗</span>
                        </a>
                      </div>
                    </div>

                    {isOut && (
                      <div className="mt-3 rounded-xl border border-amber-300 bg-amber-50 p-3.5">
                        <p className="text-xs font-extrabold text-amber-900">
                          ⚠️ Temporalmente sin stock en Amazon.es
                        </p>
                        {offer.alternatives.length > 0 && (
                          <div className="mt-2.5 space-y-2">
                            <p className="text-[11px] font-bold uppercase tracking-wider text-amber-800">
                              Alternativas disponibles en stock ahora:
                            </p>
                            <div className="grid gap-2 sm:grid-cols-2">
                              {offer.alternatives.map((alt) => {
                                const altHref =
                                  alt.detail_page_url ||
                                  buildAmazonSearchUrl(
                                    { name: alt.title || p.name, queryES: alt.title || p.name },
                                    "ES"
                                  );
                                const altImg =
                                  alt.image_medium_url || alt.image_large_url || "";
                                return (
                                  <a
                                    key={alt.asin}
                                    href={altHref}
                                    target="_blank"
                                    rel="nofollow sponsored noopener noreferrer"
                                    className="flex items-center gap-2.5 rounded-xl border border-amber-200 bg-white p-2 text-xs hover:border-amber-400 transition"
                                  >
                                    {altImg && !brokenImages[altImg] && (
                                      <img
                                        src={altImg}
                                        alt={alt.title || "Alternativa en stock"}
                                        loading="lazy"
                                        onError={() => markBrokenImage(altImg)}
                                        className="h-10 w-10 shrink-0 rounded-lg bg-white object-contain"
                                      />
                                    )}
                                    <div className="min-w-0 flex-1">
                                      <p className="truncate font-bold text-slate-900">
                                        {alt.title || alt.asin}
                                      </p>
                                      <div className="mt-0.5 flex items-center gap-1.5">
                                        {alt.price_display && (
                                          <span className="font-extrabold text-slate-950">
                                            {alt.price_display}
                                          </span>
                                        )}
                                        <span className="text-[10px] font-bold text-emerald-700">
                                          ✓ En stock
                                        </span>
                                      </div>
                                    </div>
                                    <span className="shrink-0 font-bold text-amber-700" aria-hidden>
                                      ↗
                                    </span>
                                  </a>
                                );
                              })}
                            </div>
                          </div>
                        )}
                      </div>
                    )}

                    {isEsLive && offer.variations.length > 1 && (
                      <div className="mt-3.5 rounded-xl border border-slate-200 bg-slate-50/80 p-3">
                        <p className="text-[11px] font-extrabold uppercase tracking-wider text-slate-600">
                          Versiones / Packs disponibles en Amazon.es:
                        </p>
                        <div className="mt-2 flex flex-wrap gap-1.5">
                          {offer.variations.map((v) => {
                            const isSelected =
                              (offer.selectedVariation?.asin ||
                                offer.liveItem?.asin) === v.asin;
                            return (
                              <button
                                key={v.asin}
                                type="button"
                                onClick={() =>
                                  setSelectedVarByKey((prev) => ({
                                    ...prev,
                                    [key]: v.asin,
                                  }))
                                }
                                className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-bold transition cursor-pointer ${
                                  isSelected
                                    ? "border-amber-500 bg-amber-100 text-slate-950"
                                    : "border-slate-200 bg-white text-slate-700 hover:border-slate-300"
                                }`}
                              >
                                <span>{v.label}</span>
                                {v.price_display && (
                                  <span className="text-[11px] font-extrabold text-slate-900">
                                    · {v.price_display}
                                  </span>
                                )}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    {p.summary && (
                      <p className="mt-3 text-sm leading-relaxed text-slate-700">
                        {p.summary}
                      </p>
                    )}
                  </div>
                </div>

                {p.specs && Object.keys(p.specs).length > 0 && (
                  <dl className="mt-4 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2">
                    {Object.entries(p.specs).map(([k, v]) => (
                      <div
                        key={k}
                        className="rounded-xl bg-slate-50 px-3 py-2 border border-slate-100"
                      >
                        <dt className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                          {k}
                        </dt>
                        <dd className="mt-0.5 text-xs font-bold text-slate-900">
                          {v}
                        </dd>
                      </div>
                    ))}
                  </dl>
                )}

                {!compact &&
                  ((p.pros && p.pros.length > 0) ||
                    (p.cons && p.cons.length > 0)) && (
                    <div className="mt-4 grid gap-3 sm:grid-cols-2">
                      {p.pros && p.pros.length > 0 && (
                        <div className="rounded-xl bg-emerald-50/70 p-3.5 border border-emerald-200/70">
                          <p className="text-xs font-extrabold uppercase tracking-wider text-emerald-800">
                            Puntos fuertes
                          </p>
                          <ul className="mt-2 space-y-1.5 text-xs text-slate-700">
                            {p.pros.map((pro) => (
                              <li key={pro} className="flex items-start gap-1.5">
                                <span className="text-emerald-600 font-bold">✓</span>
                                <span>{pro}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                      {p.cons && p.cons.length > 0 && (
                        <div className="rounded-xl bg-rose-50/70 p-3.5 border border-rose-200/70">
                          <p className="text-xs font-extrabold uppercase tracking-wider text-rose-800">
                            Aspectos a considerar
                          </p>
                          <ul className="mt-2 space-y-1.5 text-xs text-slate-700">
                            {p.cons.map((con) => (
                              <li key={con} className="flex items-start gap-1.5">
                                <span className="text-rose-600 font-bold">−</span>
                                <span>{con}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  )}
              </article>
            );
          })}
        </div>
      )}

      <div className="mt-4 space-y-1 text-[11px] leading-relaxed text-slate-500">
        {latestFetchedAt && (
          <p className="font-medium text-slate-600">
            Precios y disponibilidad de Amazon.es consultados el {latestFetchedAt}. Los
            precios y la disponibilidad están sujetos a cambios en el momento de la compra.
          </p>
        )}
        <p>{AMAZON_DISCLOSURE}</p>
      </div>
    </section>
  );
}
