#!/usr/bin/env node
/**
 * Generates branded OpenGraph / Discover fallback image public/og-default.webp (1200x630, < 25 KB)
 * locally via sharp from SVG (0 external API calls, outside public/img/articulos/ to preserve exact 20-image cap).
 */
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const ROOT = process.cwd();
const OUT = path.join(ROOT, "public", "og-default.webp");

const svg = `<svg width="1200" height="630" viewBox="0 0 1200 630" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#070b14"/>
      <stop offset="55%" stop-color="#0f172a"/>
      <stop offset="100%" stop-color="#082f49"/>
    </linearGradient>
    <linearGradient id="acc" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="#22d3ee"/>
      <stop offset="55%" stop-color="#38bdf8"/>
      <stop offset="100%" stop-color="#fbbf24"/>
    </linearGradient>
    <radialGradient id="glow1" cx="0.82" cy="0.2" r="0.45">
      <stop offset="0%" stop-color="#06b6d4" stop-opacity="0.32"/>
      <stop offset="100%" stop-color="#06b6d4" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="glow2" cx="0.15" cy="0.88" r="0.45">
      <stop offset="0%" stop-color="#f59e0b" stop-opacity="0.22"/>
      <stop offset="100%" stop-color="#f59e0b" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="1200" height="630" fill="url(#bg)"/>
  <rect width="1200" height="630" fill="url(#glow1)"/>
  <rect width="1200" height="630" fill="url(#glow2)"/>
  <g stroke="#94a3b8" stroke-opacity="0.08" stroke-width="1">
    <line x1="0" y1="126" x2="1200" y2="126"/><line x1="0" y1="252" x2="1200" y2="252"/>
    <line x1="0" y1="378" x2="1200" y2="378"/><line x1="0" y1="504" x2="1200" y2="504"/>
    <line x1="200" y1="0" x2="200" y2="630"/><line x1="400" y1="0" x2="400" y2="630"/>
    <line x1="600" y1="0" x2="600" y2="630"/><line x1="800" y1="0" x2="800" y2="630"/>
    <line x1="1000" y1="0" x2="1000" y2="630"/>
  </g>
  <rect x="82" y="88" width="290" height="40" rx="20" fill="#06b6d4" fill-opacity="0.14" stroke="#22d3ee" stroke-opacity="0.4"/>
  <text x="108" y="114" font-family="system-ui, -apple-system, Segoe UI, sans-serif" font-size="16" font-weight="800" letter-spacing="2.4" fill="#67e8f9">CELULARESTABLE.COM</text>
  <text x="82" y="238" font-family="system-ui, -apple-system, Segoe UI, sans-serif" font-size="72" font-weight="900" fill="#ffffff">Estabilización y</text>
  <text x="82" y="320" font-family="system-ui, -apple-system, Segoe UI, sans-serif" font-size="72" font-weight="900" fill="url(#acc)">Video Móvil Real</text>
  <text x="82" y="395" font-family="system-ui, -apple-system, Segoe UI, sans-serif" font-size="27" font-weight="500" fill="#cbd5e1">Comparativas técnicas de gimbals de 3 ejes, trípodes IA 360°,</text>
  <text x="82" y="434" font-family="system-ui, -apple-system, Segoe UI, sans-serif" font-size="27" font-weight="500" fill="#cbd5e1">soportes antivibración, audio y calibración para iPhone y Android.</text>
  <g transform="translate(82, 495)">
    <rect width="215" height="46" rx="12" fill="#ffffff" fill-opacity="0.08" stroke="#ffffff" stroke-opacity="0.16"/>
    <text x="20" y="29" font-family="system-ui, sans-serif" font-size="18" font-weight="700" fill="#e2e8f0">Payload Verificado</text>
    <rect x="235" width="225" height="46" rx="12" fill="#ffffff" fill-opacity="0.08" stroke="#ffffff" stroke-opacity="0.16"/>
    <text x="255" y="29" font-family="system-ui, sans-serif" font-size="18" font-weight="700" fill="#e2e8f0">Pruebas iOS &amp; Android</text>
    <rect x="480" width="210" height="46" rx="12" fill="#ffffff" fill-opacity="0.08" stroke="#ffffff" stroke-opacity="0.16"/>
    <text x="500" y="29" font-family="system-ui, sans-serif" font-size="18" font-weight="700" fill="#e2e8f0">Guías Paso a Paso</text>
  </g>
</svg>`;

const buf = await sharp(Buffer.from(svg)).webp({ quality: 82, effort: 6 }).toBuffer();
fs.writeFileSync(OUT, buf);
console.log(`✓ Generated public/og-default.webp (${(buf.length / 1024).toFixed(1)} KB, 1200x630)`);
