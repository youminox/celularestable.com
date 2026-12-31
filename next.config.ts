import type { NextConfig } from "next";
import fs from "node:fs";
import path from "node:path";

type RedirectItem = { source: string; destination: string; reason?: string };

const root = process.cwd();
const readJson = <T,>(rel: string, fallback: T): T => {
  try {
    return JSON.parse(fs.readFileSync(path.join(root, rel), "utf8")) as T;
  } catch {
    return fallback;
  }
};

const wpRedirects = readJson<RedirectItem[]>("data/redirects.json", []);
const categories = readJson<{ slug: string }[]>("data/categories.json", []);

const nextConfig: NextConfig = {
  trailingSlash: true,
  poweredByHeader: false,
  outputFileTracingIncludes: {
    "/*": ["./content/**/*", "./data/**/*"],
  },
  images: {
    formats: ["image/avif", "image/webp"],
    deviceSizes: [400, 640, 828, 1080, 1200],
    imageSizes: [96, 128, 256, 384],
    minimumCacheTTL: 31536000,
    remotePatterns: [
      { protocol: "https", hostname: "m.media-amazon.com" },
      { protocol: "https", hostname: "images-na.ssl-images-amazon.com" },
    ],
  },
  async headers() {
    return [
      {
        source: "/img/:path*",
        headers: [
          { key: "Cache-Control", value: "public, max-age=31536000, immutable" },
        ],
      },
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
        ],
      },
    ];
  },
  async redirects() {
    const esc = (s: string) => s.replace(/[():*+?!{}]/g, (c) => "\\" + c);
    const seen = new Set<string>();
    const list: { source: string; destination: string; statusCode: number }[] = [];
    const addLiteral = (source: string, destination: string) => {
      if (seen.has(source) || source === destination) return;
      seen.add(source);
      list.push({ source: esc(source), destination, statusCode: 301 });
    };
    const addPattern = (source: string, destination: string) => {
      if (seen.has(source) || source === destination) return;
      seen.add(source);
      list.push({ source, destination, statusCode: 301 });
    };

    for (const r of wpRedirects) {
      addLiteral(r.source, r.destination);
    }
    for (const c of categories) {
      addLiteral(`/category/${c.slug}/`, `/${c.slug}/`);
      addPattern(`/category/${c.slug}/page/:num/`, `/${c.slug}/`);
    }

    // Legacy category pagination -> canonical hubs
    addPattern("/category/innovaciones/page/:num/", "/guias/");
    addPattern("/category/creatividad/page/:num/", "/usos/");
    addPattern("/category/errores-comunes-y-soluciones/page/:num/", "/problemas/");
    addPattern("/category/consejos-para-grabar-con-estabilizador/page/:num/", "/usos/");
    addPattern("/category/comparativas-de-estabilizadores-para-celular/page/:num/", "/resenas/");
    addPattern("/category/estabilizadores-por-rango-de-precio/page/:num/", "/guias/");

    // Legacy sitemaps, AMP & attachment pages
    list.push(
      { source: "/wp-sitemap.xml", destination: "/sitemap-index.xml", statusCode: 301 },
      { source: "/wp-sitemap-:rest.xml", destination: "/sitemap-index.xml", statusCode: 301 },
      { source: "/sitemap.xml", destination: "/sitemap-index.xml", statusCode: 301 },
      { source: "/sitemap_index.xml", destination: "/sitemap-index.xml", statusCode: 301 },
      { source: "/:cat/:slug/amp/", destination: "/:cat/:slug/", statusCode: 301 },
      { source: "/:cat/:slug/attachment/:name/", destination: "/:cat/:slug/", statusCode: 301 }
    );

    return list;
  },
};

export default nextConfig;
