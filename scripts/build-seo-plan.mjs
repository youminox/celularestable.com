#!/usr/bin/env node
/**
 * Master Semantic Plan & ISR Drip Calendar Builder for celularestable.com
 * Generates data/seo-plan.json (JSONL, 1 object per line):
 *   - 800 transactional + 800 informational = 1,600 unique new articles
 *   - 0% cannibalization against all 53 surviving WordPress URLs
 *   - Exact 20 flagship Day-1 transactional articles with requiresImage: true
 *   - Day-1 wave (20% = 320): 160 transactional (incl. all 20 images) + 160 informational
 *   - Vault drip (80% = 1,280): 10% monthly (160/mo) distributed uniformly daily (~5-6/day, 240 days)
 *     in Round-Robin order across all 10 silos and alternating transactional/informational.
 */
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const WP_DIR = path.join(ROOT, "content", "wp");
const PLAN_OUT = path.join(ROOT, "data", "seo-plan.json");

const wpDocs = fs
  .readdirSync(WP_DIR)
  .filter((f) => f.endsWith(".json"))
  .map((f) => JSON.parse(fs.readFileSync(path.join(WP_DIR, f), "utf8")));

const wpPaths = new Set(wpDocs.map((d) => d.path));
const wpSlugs = new Set(wpDocs.map((d) => d.slug));
const wpKeywords = new Set(wpDocs.map((d) => d.primaryKeyword.toLowerCase()));

function slugify(s) {
  return String(s)
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .replace(/-{2,}/g, "-");
}

function addDays(baseIso, offsetDays) {
  const d = new Date(`${baseIso}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + offsetDays);
  return d.toISOString().slice(0, 10);
}

// ============================================================================
// 20 FLAGSHIP DAY-1 TRANSACTIONAL ARTICLES (requiresImage: true — EXACT CAP 20)
// ============================================================================
const FLAGSHIP_20 = [
  // guias (5)
  {
    category: "guias",
    slug: "mejores-gimbals-iphone-pro-max",
    primaryKeyword: "mejores gimbals para iphone pro max",
    title: "Mejores gimbals para iPhone Pro Max: 6 modelos que aguantan funda y lentes",
    imageSubject: "a creator's hands holding a matte black 3-axis smartphone gimbal carrying a large titanium pro smartphone on an urban walk",
    imageAltBase: "Gimbal de 3 ejes sujetando un iPhone Pro Max",
    angle: "phone_flagship",
    entity: "iPhone Pro Max",
  },
  {
    category: "guias",
    slug: "mejores-gimbals-samsung-galaxy-ultra",
    primaryKeyword: "mejores gimbals para samsung galaxy ultra",
    title: "Mejores gimbals para Samsung Galaxy Ultra: compatibilidad 4K60 y alto torque",
    imageSubject: "a robust matte black 3-axis smartphone gimbal holding a rectangular flagship Android smartphone with quad rear cameras",
    imageAltBase: "Estabilizador de alto torque con Samsung Galaxy Ultra",
    angle: "phone_flagship",
    entity: "Samsung Galaxy Ultra",
  },
  {
    category: "guias",
    slug: "mejores-estabilizadores-calidad-precio",
    primaryKeyword: "mejores estabilizadores celular calidad precio",
    title: "Mejores estabilizadores para celular calidad precio: comparativa real en Amazon",
    imageSubject: "a compact foldable 3-axis phone gimbal standing on its mini tripod holding a sleek smartphone",
    imageAltBase: "Estabilizador de 3 ejes calidad precio sobre trípode",
    angle: "budget_value",
    entity: "calidad precio",
  },
  {
    category: "guias",
    slug: "mejores-gimbals-tiktok-reels-vertical",
    primaryKeyword: "mejores gimbals para tiktok y reels",
    title: "Mejores gimbals para TikTok y Reels: rotación vertical rápida y seguimiento IA",
    imageSubject: "a smartphone mounted vertically in a sleek 3-axis gimbal stabilizer with extended selfie rod during a street vlog",
    imageAltBase: "Gimbal en modo vertical grabando Reels y TikTok",
    angle: "vertical_social",
    entity: "TikTok y Reels",
  },
  {
    category: "guias",
    slug: "mejores-estabilizadores-alto-payload-400g",
    primaryKeyword: "estabilizadores celular alto payload 400g",
    title: "Mejores estabilizadores de alto payload (300–400 g) para celulares pesados con accesorios",
    imageSubject: "a heavy-duty professional 3-axis smartphone gimbal carrying a smartphone rigged with a compact lens filter and wireless mic receiver",
    imageAltBase: "Gimbal de 400 gramos con celular equipado con accesorios",
    angle: "heavy_payload",
    entity: "alto payload 400g",
  },
  // resenas (3)
  {
    category: "resenas",
    slug: "dji-osmo-mobile-7p-vs-insta360-flow-2-pro",
    primaryKeyword: "dji osmo mobile 7p vs insta360 flow 2 pro",
    title: "DJI Osmo Mobile 7P vs Insta360 Flow 2 Pro: duelo técnico real de 3 ejes",
    imageSubject: "two sleek matte smartphone 3-axis gimbals positioned side by side on a clean dark creator studio desk",
    imageAltBase: "Comparativa física de dos gimbals de 3 ejes modernos",
    angle: "brand_vs",
    entity: "DJI Osmo Mobile 7P vs Insta360 Flow 2 Pro",
  },
  {
    category: "resenas",
    slug: "zhiyun-smooth-5s-ai-analisis-y-comparativa",
    primaryKeyword: "zhiyun smooth 5s ai analisis",
    title: "Zhiyun Smooth 5S AI: análisis técnico de su rueda manual, luz LED y seguimiento IA",
    imageSubject: "a cinematic orthogonal 3-axis smartphone gimbal with side focus wheel and warm magnetic fill light in action",
    imageAltBase: "Gimbal cinematográfico con rueda de enfoque y luz LED",
    angle: "model_review",
    entity: "Zhiyun Smooth 5S AI",
  },
  {
    category: "resenas",
    slug: "hohem-isteady-v3-analisis-plegable-ia",
    primaryKeyword: "hohem isteady v3 analisis",
    title: "Hohem iSteady V3: análisis del gimbal plegable con sensor IA nativo y mando extraíble",
    imageSubject: "a compact foldable smartphone gimbal with integrated magnetic tracking module and telescopic rod on a travel viewpoint",
    imageAltBase: "Gimbal plegable con sensor IA magnético en mirador",
    angle: "model_review",
    entity: "Hohem iSteady V3",
  },
  // tripodes-ia (2)
  {
    category: "tripodes-ia",
    slug: "mejores-tripodes-seguimiento-facial-ia-sin-app",
    primaryKeyword: "mejores tripodes seguimiento facial ia sin app",
    title: "Mejores trípodes con seguimiento facial IA 360° sin app: comparativa real",
    imageSubject: "a sleek motorized 360-degree AI face-tracking phone tripod stand mounted on a creator desk holding a smartphone",
    imageAltBase: "Trípode con seguimiento facial IA 360 grados sin app",
    angle: "ai_tripod",
    entity: "seguimiento facial IA sin app",
  },
  {
    category: "tripodes-ia",
    slug: "mejores-soportes-apple-dockkit-iphone",
    primaryKeyword: "mejores soportes apple dockkit iphone",
    title: "Mejores soportes y bases Apple DockKit con MagSafe para grabar solo con iPhone",
    imageSubject: "a minimalist motorized magnetic smartphone tracking dock rotating on a modern desk with a dark-screen smartphone attached",
    imageAltBase: "Base motorizada MagSafe DockKit sobre escritorio",
    angle: "dockkit",
    entity: "Apple DockKit MagSafe",
  },
  // selfie-sticks (2)
  {
    category: "selfie-sticks",
    slug: "mejores-selfie-sticks-estabilizados-viaje",
    primaryKeyword: "mejores selfie sticks con estabilizador",
    title: "Mejores selfie sticks con estabilizador de 1 y 2 ejes para viajes y bolsillo",
    imageSubject: "a slim extendable aluminum stabilized selfie stick tripod holding a smartphone outdoors with mountain background",
    imageAltBase: "Selfie stick estabilizado extensible de aluminio",
    angle: "selfie_stab",
    entity: "selfie sticks estabilizados",
  },
  {
    category: "selfie-sticks",
    slug: "mejores-empunaduras-magsafe-grip-camara",
    primaryKeyword: "mejores empunaduras magsafe grip camara",
    title: "Mejores empuñaduras MagSafe con obturador Bluetooth para fotografiar y grabar",
    imageSubject: "a photographer holding an ergonomic magnetic camera shutter grip attached to the back of a modern smartphone",
    imageAltBase: "Empuñadura ergonómica MagSafe con botón obturador",
    angle: "magsafe_grip",
    entity: "empuñaduras MagSafe",
  },
  // soportes-antivibracion (2)
  {
    category: "soportes-antivibracion",
    slug: "mejores-soportes-antivibracion-moto-ois",
    primaryKeyword: "mejores soportes celular moto antivibracion",
    title: "Mejores soportes antivibración para celular en moto: protege tu cámara OIS",
    imageSubject: "a rugged black machined aluminum motorcycle handlebar phone mount with rubber vibration dampener holding a smartphone on a motorcycle",
    imageAltBase: "Soporte antivibración de aluminio para celular en manubrio de moto",
    angle: "moto_ois",
    entity: "moto antivibración OIS",
  },
  {
    category: "soportes-antivibracion",
    slug: "mejores-soportes-bicicleta-mtb-antivibracion",
    primaryKeyword: "mejores soportes celular bicicleta mtb antivibracion",
    title: "Mejores soportes antivibración de celular para bicicleta MTB, gravel y ruta",
    imageSubject: "a secure locking shock-absorbing smartphone mount clipped to a mountain bike stem on a forest trail",
    imageAltBase: "Soporte antivibración para smartphone en manubrio de bicicleta MTB",
    angle: "bike_mount",
    entity: "bicicleta MTB antivibración",
  },
  // rigs-cine-movil (2)
  {
    category: "rigs-cine-movil",
    slug: "mejores-jaulas-rigs-cine-movil-smartphone",
    primaryKeyword: "mejores jaulas rigs cine movil smartphone",
    title: "Mejores jaulas y rigs de cine móvil para smartphone: SmallRig, Ulanzi y Neewer",
    imageSubject: "a matte black anodized aluminum smartphone cinema cage rig with dual side handles, top shotgun microphone, and matte box filter",
    imageAltBase: "Jaula rig de aluminio de cine móvil con doble empuñadura",
    angle: "cinema_rig",
    entity: "jaulas y rigs de cine móvil",
  },
  {
    category: "rigs-cine-movil",
    slug: "mejores-filtros-nd-variables-lentes-movil",
    primaryKeyword: "mejores filtros nd variables para celular",
    title: "Mejores filtros ND variables y lentes externas para grabar cine con celular",
    imageSubject: "a close-up of a circular magnetic variable ND optical filter mounted over a smartphone camera lens array on a rig",
    imageAltBase: "Filtro ND variable magnético montado en cámara de smartphone",
    angle: "nd_filters",
    entity: "filtros ND variables y lentes",
  },
  // audio-movil (2)
  {
    category: "audio-movil",
    slug: "mejores-microfonos-inalambricos-para-gimbal",
    primaryKeyword: "mejores microfonos inalambricos para gimbal",
    title: "Mejores micrófonos inalámbricos ultraligeros para grabar con gimbal sin desbalancear",
    imageSubject: "a miniature clip-on wireless lavalier microphone transmitter and ultra-compact USB-C receiver plugged into a smartphone on a 3-axis gimbal",
    imageAltBase: "Micrófono inalámbrico compacto USB-C montado en gimbal",
    angle: "wireless_mic",
    entity: "micrófonos inalámbricos para gimbal",
  },
  {
    category: "audio-movil",
    slug: "dji-mic-mini-vs-hollyland-lark-m2-gimbal",
    primaryKeyword: "dji mic mini vs hollyland lark m2",
    title: "DJI Mic Mini vs Hollyland Lark M2: cuál desequilibra menos tu estabilizador móvil",
    imageSubject: "two ultra-compact button-sized wireless microphone transmitters with sleek charging case on a creator studio desk",
    imageAltBase: "Dos micrófonos inalámbricos ultraligeros con estuche de carga",
    angle: "mic_vs",
    entity: "DJI Mic Mini vs Hollyland Lark M2",
  },
  // iluminacion-movil (2)
  {
    category: "iluminacion-movil",
    slug: "mejores-luces-led-portatiles-para-gimbal",
    primaryKeyword: "mejores luces led portatiles para gimbal",
    title: "Mejores luces LED portátiles y magnéticas para grabar con gimbal y celular",
    imageSubject: "a pocket-sized magnetic bi-color LED video fill light glowing softly while attached to a smartphone gimbal setup at dusk",
    imageAltBase: "Luz LED portátil magnética acoplada a estabilizador de celular",
    angle: "led_gimbal",
    entity: "luces LED portátiles para gimbal",
  },
  {
    category: "iluminacion-movil",
    slug: "mejores-kits-vlogging-completo-celular",
    primaryKeyword: "mejores kits vlogging completo para celular",
    title: "Mejores kits completos de vlogging móvil (trípode, micrófono y luz LED)",
    imageSubject: "a complete mobile vlogging kit with tabletop tripod, smartphone clamp, compact LED panel light, and directional microphone with furry deadcat",
    imageAltBase: "Kit completo de vlogging móvil con trípode, luz LED y micrófono",
    angle: "vlog_kit",
    entity: "kits completos de vlogging",
  },
];

// ============================================================================
// DETERMINISTIC 1-TO-1 SEMANTIC MATRIX FOR ALL 1,600 ARTICLES
// Targets per silo: { tx, info }
// ============================================================================
const SILO_TARGETS = {
  guias: { tx: 130, info: 95 },
  resenas: { tx: 100, info: 30 },
  "tripodes-ia": { tx: 85, info: 75 },
  "selfie-sticks": { tx: 80, info: 65 },
  "soportes-antivibracion": { tx: 95, info: 85 },
  "rigs-cine-movil": { tx: 90, info: 75 },
  "audio-movil": { tx: 85, info: 75 },
  "iluminacion-movil": { tx: 75, info: 65 },
  problemas: { tx: 25, info: 115 },
  usos: { tx: 35, info: 120 },
};

const SILO_GENERATORS = {
  guias: {
    tx: () => {
      const out = [];
      const phones = [
        ["iphone-16-pro", "iPhone 16 Pro"], ["iphone-16", "iPhone 16"], ["iphone-15-pro-max", "iPhone 15 Pro Max"],
        ["iphone-15-pro", "iPhone 15 Pro"], ["iphone-14-pro-max", "iPhone 14 Pro Max"], ["iphone-13-pro", "iPhone 13 Pro"],
        ["samsung-s25-ultra", "Samsung Galaxy S25 Ultra"], ["samsung-s24-ultra", "Samsung Galaxy S24 Ultra"],
        ["samsung-s24-plus", "Samsung Galaxy S24 Plus"], ["samsung-a55", "Samsung Galaxy A55"],
        ["samsung-z-fold", "Samsung Galaxy Z Fold"], ["samsung-z-flip", "Samsung Galaxy Z Flip"],
        ["xiaomi-15-ultra", "Xiaomi 15 Ultra"], ["xiaomi-14-ultra", "Xiaomi 14 Ultra"], ["xiaomi-14t-pro", "Xiaomi 14T Pro"],
        ["redmi-note-14-pro", "Redmi Note 14 Pro"], ["poco-f6-pro", "POCO F6 Pro"], ["google-pixel-9-pro", "Google Pixel 9 Pro"],
        ["google-pixel-8-pro", "Google Pixel 8 Pro"], ["motorola-edge-50-ultra", "Motorola Edge 50 Ultra"],
        ["oneplus-13", "OnePlus 13"], ["honor-magic-6-pro", "Honor Magic 6 Pro"], ["oppo-find-x8-pro", "OPPO Find X8 Pro"],
        ["vivo-x200-pro", "Vivo X200 Pro"], ["sony-xperia-1-vi", "Sony Xperia 1 VI"], ["huawei-pura-70-ultra", "Huawei Pura 70 Ultra"],
        ["nothing-phone-2", "Nothing Phone 2"], ["celulares-grandes-6-8-pulgadas", "celulares grandes de 6.8 pulgadas"],
        ["celulares-pesados-con-funda-gruesa", "celulares pesados con funda gruesa"], ["celulares-plegables", "celulares plegables"],
        ["celulares-gama-media-android", "celulares Android gama media"], ["celulares-con-lentes-externos", "celulares con lentes externos"],
      ];
      for (const [s, n] of phones) {
        out.push({ slug: `mejores-gimbals-para-${s}`, primaryKeyword: `mejores gimbals para ${n.toLowerCase()}`, title: `Mejores gimbals y estabilizadores para ${n}: peso, pinza y compatibilidad`, entity: n, angle: "phone_compat" });
      }
      const budgets = [
        ["menos-de-50-dolares", "menos de 50 dólares"], ["menos-de-80-dolares", "menos de 80 dólares"],
        ["menos-de-100-dolares", "menos de 100 dólares"], ["menos-de-150-dolares", "menos de 150 dólares"],
        ["menos-de-200-dolares", "menos de 200 dólares"], ["menos-de-100-euros", "menos de 100 euros"],
        ["menos-de-150-euros", "menos de 150 euros"], ["gama-media-creadores", "gama media para creadores"],
        ["gama-alta-profesional", "gama alta profesional"], ["economicos-3-ejes", "económicos de 3 ejes reales"],
      ];
      for (const [s, n] of budgets) {
        out.push({ slug: `estabilizadores-celular-${s}`, primaryKeyword: `estabilizadores celular ${n}`, title: `Mejores estabilizadores para celular de ${n}: comparativa de motores`, entity: n, angle: "budget" });
      }
      const features = [
        ["varilla-extensible-integrada", "varilla extensible integrada"], ["tripode-incorporado", "trípode incorporado"],
        ["luz-led-magnetica", "luz LED magnética de relleno"], ["rueda-de-enfoque-manual", "rueda lateral de enfoque y zoom"],
        ["pantalla-oled-estado", "pantalla OLED de estado"], ["carga-inversa-powerbank", "carga inversa tipo powerbank"],
        ["bateria-larga-duracion", "mayor autonomía de batería (+12 h)"], ["sensor-ia-sin-app", "sensor IA sin aplicación"],
        ["pinza-magnetica-rapida", "pinza magnética de acople rápido"], ["paneo-infinito-360", "paneo infinito de 360 grados"],
        ["mando-remoto-desmontable", "mando Bluetooth desmontable"], ["plegables-de-bolsillo", "plegables ultracompactos de bolsillo"],
        ["doble-empunadura-bajo-angulo", "empuñadura de ángulo bajo (sling)"], ["rosca-universal-accesorios", "rosca 1/4 para micrófono y luz"],
        ["carga-rapida-usb-c", "carga rápida USB-C PD"], ["compatibles-blackmagic-camera", "compatibles con Blackmagic Camera"],
        ["compatibles-camara-nativa-android", "compatibles con cámara nativa Android"], ["soporte-contrapesos-lentes", "soporte para contrapesos y lentes"],
        ["motores-silenciosos-entrevistas", "motores ultrasilenciosos para entrevistas"], ["resistentes-viento-exteriores", "motores potentes contra viento fuerte"],
      ];
      for (const [s, n] of features) {
        out.push({ slug: `gimbals-celular-con-${s}`, primaryKeyword: `gimbals celular con ${n}`, title: `Mejores gimbals para celular con ${n}: análisis y comparativa`, entity: n, angle: "feature" });
      }
      const niches = [
        ["videos-inmobiliarios-bienes-raices", "videos inmobiliarios y bienes raíces"], ["restaurantes-y-gastronomia", "restaurantes y gastronomía"],
        ["barberias-y-estetica", "barberías y salones de estética"], ["gimnasios-y-fitness", "gimnasios y entrenamiento fitness"],
        ["bodas-y-quinceaneras", "bodas y eventos sociales"], ["conciertos-y-festivales", "conciertos y música en vivo"],
        ["periodismo-movil-mojo", "periodismo móvil (MoJo)"], ["youtube-shorts-creadores", "YouTube Shorts y vlogs"],
        ["instagram-reels-negocios", "Instagram Reels para negocios"], ["streaming-twitch-irl", "streaming IRL en Twitch y Kick"],
        ["senderismo-y-montana", "senderismo y rutas de montaña"], ["running-y-maratones", "running y carreras en movimiento"],
        ["skate-y-deportes-urbanos", "skate y deportes urbanos"], ["ciclismo-tomas-seguimiento", "tomas de seguimiento en ciclismo"],
        ["turismo-mochileros", "viajes de mochileros y equipaje ligero"], ["video-producto-ecommerce", "video de producto para ecommerce"],
        ["automoviles-car-spotting", "videos de autos y car spotting"], ["arquitectura-y-diseno-interiores", "arquitectura y diseño de interiores"],
        ["clases-baile-coreografias", "clases de baile y coreografías"], ["documentales-independientes", "documentales independientes con móvil"],
        ["familias-y-ninos", "grabar niños y recuerdos familiares"], ["mascotas-en-movimiento", "grabar perros y mascotas corriendo"],
        ["bodas-segundo-operador", "segundo operador de cámara en bodas"], ["ferias-y-congresos", "cobertura de ferias y congresos"],
        ["recetas-cocina-redes", "videos de recetas y cocina"], ["unboxing-y-reviews-tech", "unboxing y reviews de tecnología"],
        ["moda-pasarelas-lookbooks", "moda, lookbooks y pasarelas"], ["hoteles-y-airbnb", "recorridos de hoteles y Airbnb"],
        ["entrenadores-personales", "entrenadores personales y coaches"], ["iglesias-y-transmisiones", "transmisiones en vivo de eventos"],
        ["agencias-marketing-ugc", "creadores UGC y agencias de contenido"], ["principiantes-sin-experiencia", "creadores sin experiencia previa"],
        ["estudiantes-comunicacion", "estudiantes de cine y comunicación"], ["grabacion-baja-luz-nocturna", "grabación nocturna y baja luz"],
        ["entrevistas-callejeras-voxpop", "entrevistas callejeras tipo vox pop"], ["real-estate-recorridos-gran-angular", "recorridos en gran angular sin cortes"],
        ["vlogs-familiares-vacaciones", "vacaciones y parques temáticos"], ["cazadores-ofertas-amazon", "mejores gimbals en oferta Amazon"],
        ["packs-combo-estuche-tripode", "packs combo con estuche rígido y trípode"], ["alternativas-baratas-dji-osmo", "alternativas económicas a DJI Osmo Mobile"],
        ["alternativas-insta360-flow-android", "alternativas a Insta360 Flow para Android"], ["alternativas-zhiyun-smooth-ligeras", "alternativas ligeras a Zhiyun Smooth"],
        ["gimbals-hibridos-celular-camara-compacta", "gimbals híbridos para celular y cámara compacta"], ["gimbals-con-cable-control-usb", "gimbals con carga y control por cable"],
        ["gimbals-verticales-nativos", "gimbals verticales nativos sin adaptador"], ["gimbals-para-manos-pequenas", "gimbals ligeros y ergonómicos para manos pequeñas"],
        ["gimbals-para-grabar-con-una-mano", "gimbals rápidos para operar con una sola mano"], ["gimbals-con-bloqueo-ejes-transporte", "gimbals con bloqueo mecánico de ejes"],
        ["gimbals-para-fundas-magsafe", "gimbals compatibles con adaptador MagSafe"], ["gimbals-con-joystick-preciso", "gimbals con joystick progresivo de velocidad"],
        ["gimbals-para-zoom-optico-teleobjetivo", "gimbals estables al usar zoom 3x y 5x"], ["gimbals-para-macro-movil", "gimbals para planos de aproximación macro"],
        ["gimbals-para-hyperlapse-ciudad", "gimbals recomendados para hyperlapse urbano"], ["gimbals-para-motionlapse-programable", "gimbals con motionlapse por puntos clave"],
        ["gimbals-para-transmisiones-youtube-live", "gimbals para YouTube Live en movimiento"], ["gimbals-para-facebook-live-comercio", "gimbals para ventas en vivo en redes"],
        ["gimbals-para-grabar-de-pie-largo-tiempo", "gimbals cómodos para grabaciones de varias horas"], ["gimbals-para-planos-a-ras-de-suelo", "gimbals preparados para tomas a ras de suelo"],
        ["gimbals-con-repuestos-faciles", "gimbals con abrazaderas y repuestos fáciles de conseguir"], ["gimbals-para-regalar-creador-contenido", "mejores estabilizadores para regalar a un creador"],
        ["gimbals-con-estuche-duro-viaje", "gimbals con estuche rígido de viaje incluido"], ["gimbals-compatibles-con-teleprompter", "gimbals estables para montar mini teleprompter"],
        ["gimbals-para-grabar-en-barco-o-lancha", "estabilizadores para grabar en barco y agua movida"],
      ];
      for (const [s, n] of niches) {
        out.push({ slug: `mejores-estabilizadores-${s}`, primaryKeyword: `mejores estabilizadores ${n}`, title: `Mejores estabilizadores para ${n}: comparativa de modelos reales`, entity: n, angle: "niche_use" });
      }
      return out;
    },
    info: () => {
      const topics = [
        ["payload-gimbal-como-calcular-gramos", "cómo calcular el payload de un gimbal en gramos", "Cómo calcular el payload real de un gimbal con celular, funda y accesorios"],
        ["que-es-torque-motor-brushless-gimbal", "qué es el torque en un gimbal de celular", "Qué es el torque de los motores brushless en un gimbal y por qué importa"],
        ["gimbal-vs-estabilizacion-ois-eis-smartphone", "gimbal mecánico vs ois y eis del celular", "Gimbal mecánico vs OIS y EIS del teléfono: cuándo sigue valiendo la pena"],
        ["gimbal-plegable-vs-rigido-ortogonal", "gimbal plegable vs rígido ortogonal", "Gimbal plegable vs gimbal rígido ortogonal: diferencias de rango y fuerza"],
        ["apple-dockkit-que-es-como-funciona", "qué es apple dockkit en gimbals", "Qué es Apple DockKit y cómo cambia el seguimiento facial en iPhone"],
        ["sensor-ia-magnetico-vs-app-seguimiento", "sensor ia magnético vs app de gimbal", "Seguimiento por sensor IA magnético vs aplicación: pros, contras y 4K60"],
        ["compatibilidad-gimbals-android-api-camera2", "por qué las apps de gimbal limitan 4k en android", "Por qué muchas apps de gimbal limitan el 4K60 en Android (API Camera2)"],
        ["como-elegir-pinza-magnetica-vs-mordaza", "pinza magnética vs mordaza tradicional en gimbal", "Pinza magnética vs mordaza clásica en estabilizadores: seguridad y rapidez"],
        ["diferencia-gimbal-1-eje-2-ejes-3-ejes", "diferencia entre estabilizador de 1 2 y 3 ejes", "Estabilizador de 1 eje vs 2 ejes vs 3 ejes: qué corrige exactamente cada uno"],
        ["cuanto-dura-bateria-gimbal-vida-util", "vida útil batería de un gimbal de celular", "Cuántos ciclos dura la batería de un gimbal y cómo conservar su capacidad"],
        ["como-funciona-eje-pan-tilt-roll", "qué son los ejes pan tilt y roll en un gimbal", "Ejes Pan, Tilt y Roll en un estabilizador: explicación práctica con ejemplos"],
        ["contrapesos-gimbal-cuando-necesitarlos", "cuándo usar contrapesos en un gimbal de celular", "Contrapesos para gimbal móvil: cuándo son obligatorios y dónde colocarlos"],
        ["adaptador-magsafe-gimbal-es-seguro", "es seguro el adaptador magsafe en un gimbal", "Adaptador MagSafe en gimbals DJI e Insta360: fuerza magnética y riesgos"],
        ["como-transportar-gimbal-en-avion-equipaje", "llevar gimbal de celular en avión equipaje de mano", "Cómo llevar un estabilizador de celular en el avión (normativa de baterías)"],
        ["como-afecta-funda-gruesa-motores-gimbal", "cómo afecta la funda del celular al gimbal", "Cómo afecta una funda gruesa al centro de gravedad y batería del gimbal"],
        ["gimbal-para-iphone-vs-android-diferencias", "diferencias de usar gimbal en iphone vs android", "Usar un gimbal en iPhone vs Android: 7 diferencias reales antes de comprar"],
        ["que-es-velocidad-seguimiento-deadband-gimbal", "qué es la zona muerta o deadband en un gimbal", "Qué es el deadband (zona muerta) y la velocidad de seguimiento en un gimbal"],
        ["como-usar-carga-inversa-gimbal-sin-danar", "carga inversa del gimbal al celular conviene", "Carga inversa desde el gimbal al teléfono: cuándo usarla y su impacto térmico"],
        ["estabilizador-celular-para-fotos-sirve", "sirve un gimbal de celular para fotografía", "Sirve un gimbal de celular para fotografía nocturna y panorámicas 3×3"],
        ["cuidado-motores-gimbal-playa-arena-lluvia", "proteger gimbal en playa arena y lluvia", "Cómo proteger un estabilizador de la arena, salitre y lluvia ligera"],
        ["como-actualizar-firmware-gimbal-seguridad", "cómo actualizar firmware de un gimbal sin fallos", "Cómo actualizar el firmware de tu gimbal paso a paso sin bloquearlo"],
        ["diferencia-gimbal-cardan-steadycam-movil", "diferencia entre gimbal cardán y steadycam", "Gimbal motorizado vs steadycam mecánico de contrapeso para smartphone"],
        ["limites-angulo-inclinacion-ejes-gimbal", "límites de ángulo mecánico en gimbals móviles", "Por qué tu gimbal llega a un tope en picados y contrapicados (límites de eje)"],
        ["como-elegir-estuche-rigido-para-gimbal", "cómo elegir funda o estuche rígido para gimbal", "Cómo elegir un estuche rígido de transporte para gimbal y accesorios"],
        ["peso-celulares-populares-tabla-gimbals", "tabla de peso de celulares para elegir gimbal", "Tabla de pesos reales de iPhone, Samsung y Xiaomi para calcular compatibilidad"],
        ["compatibilidad-lente-gran-angular-brazos-gimbal", "brazo del gimbal aparece en gran angular solución", "Por qué sale el brazo del gimbal en el gran angular 0.5x y cómo evitarlo"],
        ["rosca-1-4-pulgadas-accesorios-gimbal", "para qué sirve la rosca 1/4 del gimbal", "Rosca estándar de 1/4 pulgada en gimbals: trípodes, brazos mágicos y extensiones"],
        ["gimbal-hibrido-vs-gimbal-dedicado-smartphone", "gimbal híbrido vs dedicado solo a smartphone", "Gimbal híbrido (cámara + móvil) vs gimbal dedicado a celular: pros y contras"],
        ["como-almacenar-gimbal-meses-sin-uso", "cómo guardar un gimbal si no se usa meses", "Cómo guardar un estabilizador durante meses sin degradar la batería de litio"],
        ["diferencia-activetrack-deeptrack-smartfollow", "activetrack vs deeptrack vs smartfollow", "ActiveTrack vs Deep Track vs SmartFollow: qué algoritmo pierde menos al sujeto"],
      ];
      const extraEntities = [
        "bloqueo de ejes al plegar", "modo espera (standby) sin desbalancear", "equilibrado en modo vertical vs horizontal",
        "uso de gimbal con guantes en invierno", "temperatura máxima de trabajo en verano", "calibración magnética frente a interferencias",
        "ruido de motores en grabaciones silenciosas", "consumo de batería del móvil con Bluetooth activo", "uso de gimbal con celulares sin giroscopio",
        "diferencias entre cargador 5V/2A y carga rápida PD en gimbals", "cómo leer el indicador LED de modo en cada marca",
        "estabilidad con zoom óptico 3x y 5x en movimiento", "cuándo comprar un gimbal de segunda mano y qué revisar",
        "garantía oficial DJI, Zhiyun, Insta360 y Hohem en España y LatAm", "errores de postura que arruinan la ergonomía de la muñeca",
        "cómo usar correa de muñeca y cuello con gimbals pesados", "diferencia entre modo Pan Follow y Follow completo",
        "cómo funciona el modo FPV y cuándo evitarlo", "qué hace el modo Lock (bloqueo total de cámara)",
        "cómo funciona el modo Vortex o Inception 360", "ajuste de suavidad del joystick para cine lento",
        "invertir dirección del joystick en eje Pan y Tilt", "disparo remoto con botón físico sin instalar la app",
        "cómo grabar con cámara frontal usando espejo selfie en el gimbal", "compatibilidad de gimbals con fundas OtterBox y UAG",
        "compatibilidad con protectores de cámara gruesos", "efecto del viento racheado en varillas extensibles",
        "cómo equilibrar un celular plegable abierto vs cerrado", "cables USB-C en ángulo de 90 grados para no trabar el motor",
        "diferencias entre batería interna fija y batería intercambiable", "qué mirar en el ancho mínimo y máximo de la pinza",
        "cómo evitar presionar botones de volumen con la mordaza", "almohadillas de goma de repuesto para pinzas de gimbal",
        "qué es la calibración de horizonte (roll trim)", "por qué el gimbal deriva lentamente hacia un lado",
        "diferencia entre estabilización mecánica y óptica en baja luz", "cuándo conviene un trípode en lugar de un gimbal",
        "gimbal con pértiga extensible: límite de peso en la punta", "cómo pasar de horizontal a vertical sin reiniciar el gimbal",
        "grabar con dos celulares o monitor externo en un rig de gimbal", "mantenimiento preventivo de los rodamientos del cardán",
        "cómo limpiar contactos magnéticos de pinzas DJI y Hohem", "compatibilidad con grabadores SSD externos en iPhone Pro",
        "qué aporta el modo Sport (deportivo) en velocidad de motores", "cómo configurar perfiles personalizados en la app del gimbal",
        "diferencias entre seguimiento de rostro, cuerpo y objetos", "seguimiento de múltiples personas con reencuadre automático",
        "cómo usar gestos de mano para iniciar grabación a 3 metros", "distancia máxima fiable del Bluetooth 5.0 en gimbals",
        "latencia de disparo Bluetooth en Android vs iPhone", "cómo comprobar si los motores trabajan forzados al tacto",
        "qué es el auto-tune de potencia de motores", "cómo afecta el modo cine del iPhone al uso con gimbal",
        "grabar en Apple Log o ProRes usando un gimbal de 3 ejes", "grabar en Samsung Pro Video 8K/4K60 con estabilizador",
        "grabar en modo Director o Dual View con gimbal", "limitaciones de lentes teleobjetivo en estabilizadores compactos",
        "cómo sujetar el gimbal en modo maletín (underslung)", "por qué no debes sujetar el cabezal mientras se enciende",
        "qué ocurre si se agota la batería del gimbal grabando", "cómo revisar holguras en bisagras de gimbals plegables",
        "comparativa de peso en mochila entre gimbal, trípode y rig", "qué accesorios sobran y cuáles son realmente útiles",
        "checklist técnico antes de salir a grabar un proyecto pagado", "guía rápida para elegir tu primer estabilizador sin gastar de más",
      ];
      const out = topics.map(([slug, kw, title]) => ({ slug, primaryKeyword: kw, title, entity: kw, angle: "info_guide" }));
      for (const t of extraEntities) {
        const s = slugify(`guia-${t}`);
        out.push({ slug: s, primaryKeyword: t, title: `${t.charAt(0).toUpperCase() + t.slice(1)}: guía técnica completa`, entity: t, angle: "info_guide" });
      }
      return out;
    },
  },

  resenas: {
    tx: () => {
      const models = [
        ["dji-osmo-mobile-7", "DJI Osmo Mobile 7"], ["dji-osmo-mobile-7p", "DJI Osmo Mobile 7P"],
        ["dji-osmo-mobile-se", "DJI Osmo Mobile SE"], ["insta360-flow-2-pro", "Insta360 Flow 2 Pro"],
        ["insta360-flow-pro", "Insta360 Flow Pro"], ["insta360-flow-estandar", "Insta360 Flow Estándar"],
        ["zhiyun-smooth-q4", "Zhiyun Smooth Q4"], ["zhiyun-smooth-q4-combo", "Zhiyun Smooth Q4 Combo"],
        ["zhiyun-smooth-q3", "Zhiyun Smooth Q3"], ["zhiyun-smooth-5s-estandar", "Zhiyun Smooth 5S"],
        ["zhiyun-smooth-5", "Zhiyun Smooth 5"], ["zhiyun-smooth-x2", "Zhiyun Smooth X2"],
        ["hohem-isteady-m7", "Hohem iSteady M7"], ["hohem-isteady-mt2-kit", "Hohem iSteady MT2 Kit"],
        ["hohem-isteady-xe-kit", "Hohem iSteady XE Kit"], ["hohem-isteady-x2", "Hohem iSteady X2"],
        ["hohem-isteady-x3", "Hohem iSteady X3"], ["hohem-isteady-mobile-plus", "Hohem iSteady Mobile+"],
        ["hohem-isteady-pro-4", "Hohem iSteady Pro 4"], ["feiyutech-vimble-4", "FeiyuTech Vimble 4"],
        ["feiyutech-vimble-3-se", "FeiyuTech Vimble 3 SE"], ["feiyutech-scorp-mini-2", "FeiyuTech SCORP Mini 2"],
        ["feiyutech-vb4-se", "FeiyuTech VB 4 SE"], ["aochuan-smart-x-pro", "AOCHUAN Smart X Pro"],
        ["aochuan-smart-xe", "AOCHUAN Smart XE"], ["aochuan-smart-s2", "AOCHUAN Smart S2"],
        ["aochuan-smart-m2-pro", "AOCHUAN Smart M2 Pro"], ["moza-mini-mx-2", "MOZA Mini MX 2"],
        ["moza-mini-mi", "MOZA Mini MI"], ["joby-smart-stabilizer", "JOBY Smart Stabilizer"],
        ["smallrig-all-in-one-video-kit", "SmallRig All-in-One Video Kit"], ["ulanzi-falcam-f22-rig", "Ulanzi Falcam F22 Mobile Rig"],
        ["neewer-pa023-jaula-iphone", "Neewer PA023 Jaula Pro"], ["beastgrip-pro-rig-universal", "Beastgrip Pro Rig Universal"],
        ["belkin-auto-tracking-stand-pro", "Belkin Auto-Tracking Stand Pro"], ["pivo-pod-silver-max", "Pivo Pod Silver & Max"],
        ["shiftcam-progrip-starter", "ShiftCam ProGrip"], ["shiftcam-snapgrip-magsafe", "ShiftCam SnapGrip MagSafe"],
        ["quad-lock-moto-vibration-dampener", "Quad Lock Moto + Vibration Dampener"], ["peak-design-motorcycle-mount", "Peak Design Motorcycle Bar Mount"],
        ["ram-mounts-x-grip-vibe-safe", "RAM Mounts X-Grip Vibe-Safe"], ["sp-connect-moto-mount-anti-vibration", "SP Connect Moto Anti-Vibration"],
      ];
      const out = models.map(([s, n]) => ({
        slug: `${s}-analisis-opinion-real`,
        primaryKeyword: `${n.toLowerCase()} analisis opiniones`,
        title: `${n}: análisis técnico, payload real, pros, contras y opinión`,
        entity: n,
        angle: "model_review",
      }));
      const vsPairs = [
        ["dji-osmo-mobile-7p", "DJI OM 7P", "dji-osmo-mobile-6", "DJI OM 6"],
        ["dji-osmo-mobile-7p", "DJI OM 7P", "dji-osmo-mobile-7", "DJI OM 7"],
        ["dji-osmo-mobile-6", "DJI OM 6", "dji-osmo-mobile-se", "DJI OM SE"],
        ["dji-osmo-mobile-6", "DJI OM 6", "insta360-flow-pro", "Insta360 Flow Pro"],
        ["dji-osmo-mobile-6", "DJI OM 6", "insta360-flow-2-pro", "Insta360 Flow 2 Pro"],
        ["dji-osmo-mobile-6", "DJI OM 6", "hohem-isteady-v3", "Hohem iSteady V3"],
        ["dji-osmo-mobile-6", "DJI OM 6", "hohem-isteady-m6", "Hohem iSteady M6"],
        ["dji-osmo-mobile-7p", "DJI OM 7P", "hohem-isteady-v3", "Hohem iSteady V3"],
        ["dji-osmo-mobile-7p", "DJI OM 7P", "hohem-isteady-m7", "Hohem iSteady M7"],
        ["dji-osmo-mobile-7p", "DJI OM 7P", "zhiyun-smooth-5s-ai", "Zhiyun Smooth 5S AI"],
        ["dji-osmo-mobile-se", "DJI OM SE", "zhiyun-smooth-q4", "Zhiyun Smooth Q4"],
        ["dji-osmo-mobile-se", "DJI OM SE", "hohem-isteady-xe", "Hohem iSteady XE"],
        ["dji-osmo-mobile-se", "DJI OM SE", "aochuan-smart-x-pro", "AOCHUAN Smart X Pro"],
        ["dji-osmo-mobile-se", "DJI OM SE", "insta360-flow", "Insta360 Flow"],
        ["insta360-flow-2-pro", "Insta360 Flow 2 Pro", "insta360-flow-pro", "Insta360 Flow Pro"],
        ["insta360-flow-2-pro", "Insta360 Flow 2 Pro", "hohem-isteady-v3", "Hohem iSteady V3"],
        ["insta360-flow-2-pro", "Insta360 Flow 2 Pro", "hohem-isteady-m6", "Hohem iSteady M6"],
        ["insta360-flow-2-pro", "Insta360 Flow 2 Pro", "zhiyun-smooth-5s-ai", "Zhiyun Smooth 5S AI"],
        ["insta360-flow-2-pro", "Insta360 Flow 2 Pro", "zhiyun-smooth-q4", "Zhiyun Smooth Q4"],
        ["insta360-flow-pro", "Insta360 Flow Pro", "hohem-isteady-m6", "Hohem iSteady M6"],
        ["insta360-flow-pro", "Insta360 Flow Pro", "zhiyun-smooth-q4", "Zhiyun Smooth Q4"],
        ["hohem-isteady-m6", "Hohem iSteady M6", "hohem-isteady-m7", "Hohem iSteady M7"],
        ["hohem-isteady-m6", "Hohem iSteady M6", "hohem-isteady-v3", "Hohem iSteady V3"],
        ["hohem-isteady-m6", "Hohem iSteady M6", "zhiyun-smooth-5s-ai", "Zhiyun Smooth 5S AI"],
        ["hohem-isteady-m6", "Hohem iSteady M6", "feiyutech-scorp-mini-2", "FeiyuTech SCORP Mini 2"],
        ["hohem-isteady-m7", "Hohem iSteady M7", "zhiyun-smooth-5s-ai", "Zhiyun Smooth 5S AI"],
        ["hohem-isteady-v3", "Hohem iSteady V3", "zhiyun-smooth-q4", "Zhiyun Smooth Q4"],
        ["hohem-isteady-v3", "Hohem iSteady V3", "hohem-isteady-xe", "Hohem iSteady XE"],
        ["hohem-isteady-xe", "Hohem iSteady XE", "zhiyun-smooth-q3", "Zhiyun Smooth Q3"],
        ["hohem-isteady-xe", "Hohem iSteady XE", "aochuan-smart-xe", "AOCHUAN Smart XE"],
        ["zhiyun-smooth-5s-ai", "Zhiyun Smooth 5S AI", "zhiyun-smooth-5s", "Zhiyun Smooth 5S"],
        ["zhiyun-smooth-5s-ai", "Zhiyun Smooth 5S AI", "zhiyun-smooth-q4", "Zhiyun Smooth Q4"],
        ["zhiyun-smooth-q4", "Zhiyun Smooth Q4", "zhiyun-smooth-q3", "Zhiyun Smooth Q3"],
        ["zhiyun-smooth-q4", "Zhiyun Smooth Q4", "feiyutech-vimble-4", "FeiyuTech Vimble 4"],
        ["zhiyun-smooth-q4", "Zhiyun Smooth Q4", "aochuan-smart-x-pro", "AOCHUAN Smart X Pro"],
        ["aochuan-smart-x-pro", "AOCHUAN Smart X Pro", "aochuan-smart-xe", "AOCHUAN Smart XE"],
        ["aochuan-smart-x-pro", "AOCHUAN Smart X Pro", "hohem-isteady-m6", "Hohem iSteady M6"],
        ["feiyutech-vimble-4", "FeiyuTech Vimble 4", "dji-osmo-mobile-6", "DJI OM 6"],
        ["feiyutech-scorp-mini-2", "FeiyuTech SCORP Mini 2", "hohem-isteady-mt2", "Hohem iSteady MT2"],
        ["quad-lock", "Quad Lock", "peak-design-moto", "Peak Design Moto"],
        ["quad-lock", "Quad Lock", "sp-connect-moto", "SP Connect Moto"],
        ["quad-lock", "Quad Lock", "ram-mounts-x-grip", "RAM Mounts X-Grip"],
        ["peak-design-moto", "Peak Design Moto", "sp-connect-moto", "SP Connect Moto"],
        ["smallrig-jaula", "SmallRig Jaula", "ulanzi-rig", "Ulanzi Rig"],
        ["smallrig-jaula", "SmallRig Jaula", "neewer-jaula", "Neewer Jaula"],
        ["smallrig-jaula", "SmallRig Jaula", "beastgrip-pro", "Beastgrip Pro"],
        ["dji-mic-2", "DJI Mic 2", "dji-mic-mini", "DJI Mic Mini"],
        ["dji-mic-2", "DJI Mic 2", "rode-wireless-pro", "Rode Wireless Pro"],
        ["dji-mic-mini", "DJI Mic Mini", "rode-wireless-micro", "Rode Wireless Micro"],
        ["hollyland-lark-m2", "Hollyland Lark M2", "rode-wireless-micro", "Rode Wireless Micro"],
        ["hollyland-lark-m2", "Hollyland Lark M2", "boya-by-v20", "Boya BY-V20"],
        ["belkin-stand-pro", "Belkin Stand Pro", "insta360-flow-2-pro", "Insta360 Flow 2 Pro"],
        ["belkin-stand-pro", "Belkin Stand Pro", "pivo-pod-max", "Pivo Pod Max"],
        ["shiftcam-progrip", "ShiftCam ProGrip", "shiftcam-snapgrip", "ShiftCam SnapGrip"],
        ["ulanzi-vl49-rgb", "Ulanzi VL49 RGB", "aputure-amaran-mc", "Aputure Amaran MC"],
      ];
      for (const [s1, n1, s2, n2] of vsPairs) {
        out.push({
          slug: `${s1}-vs-${s2}`,
          primaryKeyword: `${n1.toLowerCase()} vs ${n2.toLowerCase()}`,
          title: `${n1} vs ${n2}: comparativa directa de especificaciones y veredicto`,
          entity: `${n1} vs ${n2}`,
          angle: "brand_vs",
        });
      }
      return out;
    },
    info: () => {
      const items = [
        "como-probar-estabilizacion-de-un-gimbal-antes-de-devolverlo",
        "que-significa-payload-real-en-fichas-tecnicas-gimbals",
        "como-verificar-autenticidad-dji-osmo-mobile-numero-serie",
        "diferencias-version-estandar-vs-combo-en-gimbals",
        "por-que-bajan-de-precio-los-gimbals-de-generacion-anterior",
        "vale-la-pena-actualizar-de-dji-om-4-o-5-a-om-7p",
        "vale-la-pena-actualizar-de-zhiyun-smooth-4-a-5s-ai",
        "vale-la-pena-pasar-de-hohem-xe-a-hohem-m6-kit",
        "ecosistema-dji-mimo-vs-insta360-app-experiencia-real",
        "ecosistema-hohem-joy-vs-zy-cami-estabilidad-android",
        "como-evaluar-ruido-de-motores-en-un-gimbal-nuevo",
        "prueba-de-horizonte-y-deriva-en-10-minutos",
        "como-medir-autonomia-real-de-bateria-en-estabilizadores",
        "materiales-aluminio-vs-policarbonato-en-brazos-gimbal",
        "garantia-amazon-vs-tienda-oficial-en-estabilizadores",
        "que-accesorios-incluye-la-caja-de-dji-osmo-mobile-7p",
        "que-incluye-el-kit-hohem-isteady-m6-frente-al-basico",
        "que-trae-insta360-flow-2-pro-creator-kit-frente-al-normal",
        "cuanto-pesa-realmente-un-gimbal-con-tripode-y-estuche",
        "diferencia-entre-gimbals-de-entrada-y-profesionales-de-300g",
        "como-comparar-velocidad-de-respuesta-en-modo-deportivo",
        "que-marcas-ofrecen-actualizaciones-de-firmware-mas-frecuentes",
        "compatibilidad-de-repuestos-pinzas-y-tripodes-entre-marcas",
        "como-saber-si-un-gimbal-barato-es-de-1-eje-o-3-ejes",
        "senales-de-gimbals-clonicos-o-genericos-sin-soporte",
        "como-interpretar-el-rango-mecanico-en-grados-pan-roll-tilt",
        "que-es-el-angulo-ortogonal-en-gimbals-zhiyun-y-hohem",
        "diferencias-reales-entre-seguimiento-optico-y-lidar-o-ia",
        "que-modelos-permiten-cargar-el-movil-mientras-estabilizan",
        "como-leer-especificaciones-de-carga-util-sin-caer-en-marketing",
      ];
      return items.map((slug) => ({
        slug,
        primaryKeyword: slug.replace(/-/g, " "),
        title: `${slug.replace(/-/g, " ").replace(/^./, (c) => c.toUpperCase())}: guía de evaluación`,
        entity: slug.replace(/-/g, " "),
        angle: "review_info",
      }));
    },
  },

  "tripodes-ia": {
    tx: () => {
      const bases = [
        ["clases-online-y-profesores", "clases online y profesores"], ["cocina-y-recetas-manos-libres", "cocina y recetas manos libres"],
        ["entrenamientos-fitness-y-yoga", "fitness, yoga y entrenamientos en casa"], ["videollamadas-zoom-y-teams", "videollamadas Zoom y Microsoft Teams"],
        ["baile-y-coreografias-tiktok", "baile y coreografías de TikTok"], ["escritorio-y-streaming-twitch", "escritorio y streaming en directo"],
        ["equitacion-y-deportes-pista", "equitación y deportes en pista"], ["futbol-y-baloncesto-entrenamientos", "partidos de fútbol y baloncesto"],
        ["peluquerias-y-tutoriales-maquillaje", "tutoriales de maquillaje y estética"], ["talleres-manualidades-y-arte", "talleres de arte y manualidades"],
        ["vendedores-live-shopping", "live shopping y ventas en directo"], ["presentaciones-y-conferencias", "presentaciones y charlas en sala"],
        ["inmobiliaria-visitas-guiadas", "visitas guiadas de propiedades"], ["creadores-solitarios-youtube", "creadores solitarios de YouTube"],
        ["mascotas-y-adiestramiento", "grabación de mascotas y adiestramiento"], ["patinaje-y-tenis-seguimiento", "tenis, pádel y patinaje"],
        ["magsafe-con-base-motorizada", "soporte MagSafe con base motorizada"], ["con-luz-led-integrada-doble", "con doble luz LED de relleno integrada"],
        ["extensibles-180-cm-suelo", "extensibles hasta 180 cm de suelo"], ["compactos-de-mesa-viaje", "compactos de mesa para viaje"],
        ["con-control-remoto-bluetooth", "con control remoto Bluetooth incluido"], ["con-bateria-recargable-larga", "con batería recargable de larga duración"],
        ["con-rosca-universal-tripode", "con rosca 1/4 para trípode fotográfico"], ["baratos-menos-de-40-dolares", "económicos por menos de 40 dólares"],
        ["profesionales-seguimiento-rapido", "profesionales de giro rápido sin latencia"], ["compatibles-iphone-y-android", "compatibles con cualquier iPhone y Android"],
        ["con-seguimiento-corporal-completo", "con seguimiento de cuerpo completo"], ["con-gestos-pausa-y-reanudar", "con gestos de mano para pausar y seguir"],
        ["para-grabar-reels-en-vertical", "optimizados para Reels y Shorts verticales"], ["silenciosos-para-audio-cercano", "ultrasilenciosos para grabar con micrófono cerca"],
        ["para-tablets-y-ipad-pesados", "compatibles con iPad y tablets"], ["para-camaras-web-y-celular", "híbridos para celular y cámara ligera"],
        ["con-inclinacion-automatica-2-ejes", "motorizados de 2 ejes (giro e inclinación)"], ["con-aro-de-luz-seguimiento", "con aro de luz LED y seguimiento 360°"],
        ["para-exteriores-viento-moderado", "estables para grabación en exteriores"], ["para-estudios-pequenos", "para escritorios y habitaciones pequeñas"],
        ["sin-bluetooth-ni-registro", "plug and play sin Bluetooth ni registro"], ["con-reconocimiento-facial-baja-luz", "con buen seguimiento facial en baja luz"],
        ["para-entrevistas-dos-personas", "con reencuadre automático para dos personas"], ["para-podcasts-video-solo", "para grabar videopodcasts sin camarógrafo"],
      ];
      const brands = [
        ["hohem-go-seguimiento-ia", "Hohem GO seguimiento IA"], ["ulanzi-auto-tracking-360", "Ulanzi Auto Tracking 360"],
        ["pivo-pod-lite-vs-active", "Pivo Pod Lite vs Active"], ["obsbot-me-seguimiento-plegable", "OBSBOT Me plegable"],
        ["insta360-flow-modo-tripode-ia", "Insta360 Flow en modo trípode IA"], ["dji-om-7p-como-tripode-seguimiento", "DJI OM 7P como trípode de seguimiento"],
        ["auto-face-tracking-tripod-amazon", "trípodes Auto Face Tracking más vendidos"], ["tripodes-ia-con-mando-pulsera", "trípodes IA con mando disparador"],
        ["soportes-ia-para-cocina-encimera", "soportes IA para encimera de cocina"], ["soportes-ia-para-gym-magneticos", "soportes IA magnéticos para gimnasio"],
      ];
      const out = [];
      for (const [s, n] of bases) {
        out.push({ slug: `tripodes-seguimiento-ia-${s}`, primaryKeyword: `tripodes seguimiento ia ${n}`, title: `Mejores trípodes con seguimiento facial IA para ${n}`, entity: n, angle: "ai_tripod" });
      }
      for (const [s, n] of brands) {
        out.push({ slug: `mejores-${s}`, primaryKeyword: n.toLowerCase(), title: `${n}: análisis técnico y comparativa de seguimiento 360°`, entity: n, angle: "ai_tripod_brand" });
      }
      const more = [
        "tripode-ia-seguimiento-360-para-tiktok-live", "tripode-ia-para-clases-de-musica-y-guitarra",
        "tripode-ia-para-clases-de-pilates", "tripode-ia-para-boxeo-y-artes-marciales",
        "tripode-ia-para-crossfit-y-halterofilia", "tripode-ia-para-dibujo-y-pintura",
        "tripode-ia-para-costura-y-patronaje", "tripode-ia-para-reposteria-y-pasteleria",
        "tripode-ia-para-coaching-y-cursos-udemy", "tripode-ia-para-teletrabajo-de-pie",
        "tripode-ia-con-base-pesada-antivuelco", "tripode-ia-con-soporte-doble-celular",
        "tripode-ia-portatil-para-mochila-pequena", "tripode-ia-con-luz-calida-y-fria",
        "tripode-ia-para-fotografia-de-moda-solo", "tripode-ia-para-tutoriales-de-bricolaje",
        "tripode-ia-para-grabar-unboxings-de-pie", "tripode-ia-para-grabacion-en-gimnasio-publico",
        "tripode-ia-con-cabezal-desmontable", "tripode-ia-para-profesores-de-idiomas",
        "tripode-ia-para-fisioterapeutas-y-rehabilitacion", "tripode-ia-para-arquitectos-en-obra",
        "tripode-ia-para-videos-de-jardinería", "tripode-ia-con-bateria-usb-c-rapida",
        "tripode-ia-para-eventos-familiares-mesa", "tripode-ia-con-pinza-giratoria-horizontal-vertical",
        "tripode-ia-para-samsung-galaxy-camara-nativa", "tripode-ia-para-xiaomi-sin-perder-4k",
        "tripode-ia-para-iphone-con-facetime", "tripode-ia-para-instagram-live-manos-libres",
        "tripode-ia-calidad-precio-principiantes", "tripode-ia-gama-alta-creadores-pro",
        "tripode-ia-para-estudios-de-danza", "tripode-ia-con-microfono-kit-combo",
        "tripode-ia-para-grabar-reviews-de-coches",
      ];
      for (const m of more) {
        const kw = m.replace(/-/g, " ");
        out.push({ slug: slugify(m), primaryKeyword: kw, title: `Mejores ${kw}: comparativa de sensores y estabilidad`, entity: kw, angle: "ai_tripod" });
      }
      return out;
    },
    info: () => {
      const topics = [
        "como-funciona-seguimiento-facial-sin-app", "distancia-optima-sensor-ia-tripode-360",
        "gestos-de-mano-en-tripodes-seguimiento-ia", "tripode-ia-vs-gimbal-3-ejes-cual-elegir",
        "por-que-pierde-el-rostro-un-tripode-ia-en-contraluz", "como-iluminar-habitacion-para-seguimiento-facial",
        "altura-ideal-del-tripode-ia-para-grabar-de-pie-y-sentado", "como-usar-tripode-ia-en-zoom-meet-y-teams",
        "como-evitar-ruido-del-motor-en-tripodes-360", "como-acoplar-un-tripode-ia-a-un-tripode-alto-1-4",
        "compatibilidad-apple-dockkit-que-iphones-soportan", "como-grabar-clases-de-cocina-solo-con-tripode-ia",
        "como-grabar-rutinas-de-gym-con-seguimiento-automatico", "cuanto-dura-la-bateria-de-un-tripode-ia-grabando",
        "errores-comunes-al-usar-tripodes-de-seguimiento-360", "como-evitar-que-el-tripode-ia-siga-a-otra-persona",
        "seguimiento-en-horizontal-vs-vertical-en-bases-ia", "como-calibrar-el-sensor-optico-de-un-tripode-ia",
        "limitaciones-de-los-tripodes-ia-de-1-eje-en-movimientos-rapidos", "como-estabilizar-un-tripode-alto-con-viento-en-exteriores",
        "como-configurar-encuadre-regla-de-tercios-en-bases-ia", "que-hacer-si-el-tripode-ia-gira-sin-parar",
        "como-combinar-tripode-ia-y-microfono-inalambrico", "como-usar-tripode-ia-con-luz-led-sin-deslumbrar-el-sensor",
        "peso-maximo-recomendado-en-cabezales-de-seguimiento-360", "diferencia-entre-sensor-optico-integrado-y-app-bluetooth",
        "como-grabar-coreografias-de-baile-sin-salir-de-plano", "como-grabar-partidos-de-deporte-desde-la-banda-con-ia",
        "como-usar-el-modo-pausa-por-gesto-en-clases-en-vivo", "como-evitar-temblor-en-mesas-inestables-con-base-motorizada",
        "ventajas-de-las-bases-magsafe-motorizadas-para-escritorio", "como-limpiar-la-lente-del-sensor-de-seguimiento-ia",
        "velocidad-de-rotacion-en-grados-por-segundo-que-necesitas", "como-grabar-tutoriales-de-pizarra-sin-cortes-con-tripode-ia",
        "por-que-los-tripodes-ia-baratos-hacen-tirones-al-girar", "como-grabar-un-podcast-de-una-persona-con-seguimiento-suave",
        "como-elegir-la-temperatura-de-color-cuando-usas-seguimiento-facial", "como-bloquear-la-exposicion-cuando-el-tripode-ia-gira",
        "que-hacer-si-tu-base-ia-no-carga-o-parpadea-en-rojo", "como-montar-un-tripode-ia-en-paredes-o-superficies-estrechas",
        "comparativa-entre-tripode-ia-de-escritorio-y-de-piso-alto", "como-grabar-recorridos-de-taller-hablando-a-camara",
        "privacidad-y-seguridad-en-tripodes-ia-sin-conexion-a-internet", "como-usar-el-teleobjetivo-2x-con-seguimiento-facial-ia",
        "como-usar-gran-angular-0-5x-para-seguimiento-en-espacios-pequenos", "trucos-de-encuadre-cuando-caminas-de-lado-a-lado",
        "como-evitar-caidas-del-celular-en-pinzas-de-tripode-ia", "mantenimiento-de-bateria-en-bases-motorizadas-360",
        "como-grabar-videollamadas-profesionales-caminando-por-la-oficina", "diferencia-entre-seguimiento-facial-y-seguimiento-de-cuerpo",
        "como-grabar-demostraciones-de-producto-en-mesa-con-ia", "como-usar-control-remoto-bluetooth-junto-al-sensor-ia",
        "que-es-el-angulo-de-inclinacion-manual-en-tripodes-ia", "como-compensar-la-altura-cuando-te-sientas-y-te-levantas",
        "cuanto-espacio-minimo-necesitas-detras-del-tripode-ia", "como-grabar-entrenamientos-en-exteriores-al-amanecer-con-ia",
        "compatibilidad-de-tripodes-ia-con-fundas-muy-gruesas", "como-evitar-reflejos-en-gafas-al-grabar-con-tripode-ia",
        "como-preparar-tu-escena-antes-de-activar-el-seguimiento-360", "como-combinar-dos-camaras-fija-y-tripode-ia-en-edicion",
        "como-evitar-que-el-cable-de-carga-se-enrede-al-girar-360", "cuanto-tarda-en-reenganchar-el-rostro-tras-salir-de-cuadro",
        "como-usar-tripode-ia-con-camara-trasera-y-monitor-espejo", "como-usar-tripode-ia-en-clases-de-yoga-con-posturas-invertidas",
        "guia-de-iluminacion-lateral-para-no-perder-tracking-facial", "como-grabar-videos-de-recetas-pasando-de-fogon-a-mesada",
        "como-grabar-reparaciones-o-bricolaje-sin-pedir-ayuda", "como-usar-tripode-ia-en-tiendas-fisicas-para-reels",
        "como-elegir-la-altura-de-tripode-de-suelo-para-cabezal-ia", "como-transportar-tu-tripode-ia-sin-danar-el-engranaje",
        "cuando-usar-seguimiento-lento-vs-rapido-en-bases-360", "como-grabar-sesiones-de-fotografia-autorretrato-con-base-ia",
        "errores-de-foco-automatico-cuando-te-acercas-al-tripode-ia", "como-reducir-el-consumo-de-bateria-en-directos-largos",
        "guia-completa-para-grabar-cursos-online-solo-con-celular",
      ];
      return topics.map((slug) => ({
        slug,
        primaryKeyword: slug.replace(/-/g, " "),
        title: `${slug.replace(/-/g, " ").replace(/^./, (c) => c.toUpperCase())}: guía práctica`,
        entity: slug.replace(/-/g, " "),
        angle: "ai_tripod_info",
      }));
    },
  },

  "selfie-sticks": {
    tx: () => {
      const items = [
        "selfie-stick-estabilizador-1-eje-bolsillo", "selfie-stick-estabilizador-2-ejes-compacto",
        "selfie-stick-tripode-170-cm-aluminio", "selfie-stick-tripode-extensible-viaje-avion",
        "selfie-stick-magsafe-magnetico-iphone", "selfie-stick-bluetooth-con-luz-led",
        "selfie-stick-invisible-para-celular-y-360", "selfie-stick-ultraligero-menos-150g",
        "selfie-stick-resistente-agua-playa", "selfie-stick-con-mando-recargable-usb-c",
        "selfie-stick-para-samsung-galaxy-s-pen", "selfie-stick-para-conciertos-compacto",
        "selfie-stick-para-vlogs-verticales-reels", "selfie-stick-profesional-rosca-1-4",
        "selfie-stick-doble-luz-relleno-nocturno", "selfie-stick-con-base-antiviento-reforzada",
        "empunadura-magsafe-con-bateria-powerbank", "empunadura-camara-bluetooth-para-iphone",
        "empunadura-camara-bluetooth-para-android", "empunadura-ergonomica-fotografia-callejera",
        "empunadura-magsafe-con-espejo-selfie", "empunadura-magsafe-con-tripode-integrado",
        "empunadura-con-zoom-y-obturador-dos-pasos", "empunadura-bajo-agua-funda-sumergible",
        "mini-tripode-flexible-gorilla-para-celular", "mini-tripode-escritorio-aluminio-celular",
        "mini-tripode-magsafe-bolsillo-viaje", "mini-tripode-con-cabezal-fluido-video",
        "mini-tripode-para-vlogging-en-mano", "tripode-viaje-fibra-carbono-celular",
        "tripode-extensible-2-metros-grabacion", "tripode-con-brazo-cenital-para-celular",
        "tripode-de-mesa-para-recetas-y-unboxing", "tripode-compacto-ulanzi-mt-44-alternativas",
        "tripode-compacto-ulanzi-tt38-analisis", "palo-selfie-estabilizado-q08-y-alternativas",
        "palo-selfie-estabilizado-l08-y-mejores-opciones", "palo-selfie-con-estabilizador-barato-amazon",
        "palo-selfie-estabilizado-para-caminar", "palo-selfie-para-fotos-grupales-viaje",
        "grip-fotografico-ulanzi-capgrip-alternativas", "grip-fotografico-pgytech-magcam-analisis",
        "grip-fotografico-fjorden-alternativas-iphone", "grip-fotografico-con-zapata-fria-microfono",
        "brazo-extensible-para-gimbal-y-celular", "soporte-cuello-pov-magnetico-celular",
        "soporte-pecho-arnes-pov-grabacion-celular", "soporte-mochila-clip-hombro-smartphone",
        "soporte-ventosa-cristal-gimnasio-magsafe", "soporte-pinza-mesa-y-avion-viajes",
        "soporte-magnetico-gimnasio-para-grabarse", "soporte-mano-correa-seguridad-celular",
        "soporte-cinturon-acceso-rapido-video", "monopie-fluido-para-video-con-smartphone",
        "palo-selfie-con-control-zoom-bluetooth", "palo-selfie-para-celulares-grandes-pesados",
        "tripode-bluetooth-para-grabar-tik-tok-solo", "tripode-plegable-para-bolso-pequeno",
        "kit-selfie-stick-luz-y-microfono-viaje", "adaptador-magsafe-para-tripode-universal",
        "cabezal-bola-metalico-para-pinza-celular", "pinza-metalica-aluminio-para-tripode-celular",
        "pinza-celular-con-doble-zapata-fria", "pinza-celular-giro-360-vertical-horizontal",
        "soporte-espejo-vlogging-camara-trasera", "monitor-selfie-magnetico-trasero-celular",
        "empunadura-lateral-bluetooth-para-jaula", "empunadura-carga-inalambrica-qi2-camara",
        "mini-tripode-patas-metalicas-antideslizantes", "palo-selfie-largo-150-cm-estable",
        "palo-selfie-corto-de-bolsillo-vlogging", "soporte-mesa-bajo-perfil-entrevistas",
        "soporte-pinza-cangrejo-superclamp-celular", "soporte-gorila-patas-flexibles-exteriores",
        "tripode-con-nivel-de-burbuja-celular", "tripode-para-grabar-paisajes-larga-exposicion",
        "palo-selfie-para-ski-y-nieve", "empunadura-con-luz-relleno-integrada",
      ];
      return items.map((s) => ({
        slug: `mejores-${s}`,
        primaryKeyword: `mejores ${s.replace(/-/g, " ")}`,
        title: `Mejores ${s.replace(/-/g, " ")}: comparativa de estabilidad y portabilidad`,
        entity: s.replace(/-/g, " "),
        angle: "selfie_grip",
      }));
    },
    info: () => {
      const items = [
        "selfie-stick-estabilizado-1-eje-vs-gimbal-3-ejes", "cuando-conviene-una-empunadura-magsafe-en-vez-de-gimbal",
        "como-evitar-que-un-palo-selfie-largo-vibre-con-el-viento", "como-emparejar-el-disparador-bluetooth-de-un-selfie-stick",
        "solucion-cuando-el-boton-bluetooth-del-selfie-stick-sube-el-volumen", "como-grabar-planos-pov-en-primera-persona-con-soporte-de-cuello",
        "soporte-de-cuello-vs-arnes-de-pecho-para-grabar-con-celular", "como-usar-un-palo-selfie-en-museos-y-lugares-turisticos-normas",
        "ventajas-de-un-monitor-espejo-para-grabar-con-camara-trasera", "como-estabilizar-planos-con-un-mini-tripode-en-la-mano",
        "diferencias-entre-pinza-de-plastico-y-pinza-de-aluminio-con-rosca", "como-evitar-que-se-caiga-el-celular-de-un-soporte-magsafe",
        "cuanto-peso-aguanta-realmente-un-iman-magsafe-al-caminar", "como-grabar-tomas-cenitales-de-mesa-sin-que-el-tripode-vuelque",
        "como-usar-un-monopie-para-grabar-eventos-y-conciertos", "como-hacer-paneos-suaves-con-un-tripode-de-cabezal-fluido",
        "como-cambiar-la-pila-o-cargar-el-mando-bluetooth-del-tripode", "longitud-ideal-de-un-selfie-stick-para-vlogs-de-viaje",
        "como-equilibrar-un-estabilizador-de-1-eje-correctamente", "por-que-los-estabilizadores-de-1-eje-giran-cuando-se-quedan-sin-pila",
        "como-usar-el-modo-bloqueo-mecanico-en-selfie-sticks-estabilizados", "trucos-para-sacar-fotos-nocturnas-nitidas-con-mini-tripode",
        "como-grabar-timelapses-en-viajes-con-tripode-de-bolsillo", "aluminio-vs-fibra-de-carbono-en-tripodes-de-viaje-para-movil",
        "como-fijar-una-pinza-superclamp-en-barandas-y-mesas", "como-grabar-en-el-gimnasio-con-soporte-magnetico-sin-molestar",
        "como-usar-una-empunadura-con-obturador-de-dos-pasos-para-enfoque", "compatibilidad-de-grips-magsafe-con-celulares-android-mediante-anillo",
        "donde-pegar-el-anillo-magnetico-magsafe-en-un-android-sin-fallar", "como-evitar-que-el-tripode-se-tambalee-en-terrenos-irregulares",
        "como-usar-la-correa-de-muneca-al-grabar-desde-balcones-o-barcos", "como-grabar-planos-bajos-de-calle-usando-un-selfie-stick-invertido",
        "como-hacer-planos-tipo-dron-falso-con-palo-selfie-extensible", "como-transportar-tripodes-de-viaje-en-vuelos-low-cost",
        "peso-y-tamano-plegado-ideal-para-un-kit-de-bolsillo", "como-evitar-que-la-pinza-presione-el-boton-de-encendido",
        "como-limpiar-y-mantener-las-secciones-telescopicas-de-aluminio", "que-hacer-si-las-patas-del-tripode-se-aflojan-con-el-uso",
        "como-usar-un-tripode-flexible-en-ramas-postes-y-bicicletas", "diferencias-entre-rosca-1-4-y-3-8-en-accesorios-de-video",
        "como-grabar-videos-de-producto-360-con-mini-tripode-y-base-giratoria", "como-hacer-un-travelling-casero-suave-con-tripode-y-superficie-lisa",
        "como-grabar-entrevistas-rapidas-en-calle-con-grip-de-una-mano", "cuanto-mejora-la-ergonomia-un-grip-con-bateria-en-jornadas-largas",
        "como-evitar-el-calentamiento-del-iphone-usando-grip-con-carga-qi2", "como-ajustar-la-friccion-de-un-cabezal-de-bola-para-video",
        "por-que-necesitas-una-zapata-fria-en-tu-pinza-de-tripode", "como-montar-microfono-y-luz-en-un-selfie-stick-sin-desequilibrarlo",
        "como-grabar-recetas-desde-arriba-con-brazo-articulado-de-mesa", "como-evitar-sombras-duras-en-planos-cenitales-con-brazo-tripode",
        "guia-para-grabar-vlogs-de-viaje-solo-usando-tripode-y-mando", "como-usar-el-temporizador-y-rafaga-con-mando-bluetooth",
        "como-grabar-un-hyperlapse-manual-usando-un-palo-selfie-corto", "como-aprovechar-ventosas-en-ventanas-para-timelapses-urbanos",
        "seguridad-al-usar-soportes-de-ventosa-en-cristales-exteriores", "como-saber-si-un-selfie-stick-soporta-un-iphone-pro-max",
        "por-que-los-tripodes-de-plastico-ligeros-se-caen-con-celulares-grandes", "como-anadir-contrapeso-a-un-tripode-de-viaje-con-tu-mochila",
        "trucos-de-posicionamiento-para-selfies-con-paisajes-amplios", "como-grabar-un-tutorial-de-escritorio-en-espacios-reducidos",
        "como-combinar-un-grip-magsafe-con-filtros-nd-en-exteriores", "diferencia-entre-cabezal-de-bola-y-cabezal-de-video-de-2-vias",
        "como-grabar-conciertos-sin-tapar-al-publico-con-grip-compacto", "checklist-de-accesorios-de-bolsillo-para-viajes-sin-gimbal",
        "guia-rapida-para-elegir-entre-tripode-selfie-stick-y-grip-magsafe",
      ];
      return items.map((slug) => ({
        slug,
        primaryKeyword: slug.replace(/-/g, " "),
        title: `${slug.replace(/-/g, " ").replace(/^./, (c) => c.toUpperCase())}: guía práctica`,
        entity: slug.replace(/-/g, " "),
        angle: "selfie_info",
      }));
    },
  },

  "soportes-antivibracion": {
    tx: () => {
      const items = [
        "soporte-moto-antivibracion-iphone-16-pro-max", "soporte-moto-antivibracion-iphone-15-pro",
        "soporte-moto-antivibracion-samsung-s25-ultra", "soporte-moto-antivibracion-samsung-s24-ultra",
        "soporte-moto-antivibracion-xiaomi-y-android", "soporte-moto-espejo-retrovisor-scooter",
        "soporte-moto-barra-central-trail-enduro", "soporte-moto-tija-horquilla-deportiva",
        "soporte-moto-con-carga-inalambrica-impermeable", "soporte-moto-con-carga-usb-c-12v",
        "soporte-moto-impermeable-lluvia-extrema", "soporte-moto-antirrobo-con-llave",
        "soporte-moto-repartidores-delivery-rappi-uber", "soporte-moto-barato-con-amortiguador",
        "soporte-moto-manillar-grueso-28-32mm", "soporte-moto-bmw-gs-barra-navegacion",
        "soporte-moto-harley-davidson-vibracion-fuerte", "soporte-moto-vespa-y-scooters-urbanos",
        "soporte-moto-yamaha-mt-y-naked", "soporte-moto-honda-cb-y-trail",
        "soporte-moto-kawasaki-ninja-semimanillar", "soporte-moto-ducati-y-superbikes",
        "soporte-moto-ktm-duke-y-adventure", "soporte-moto-royal-enfield-monocilindrica",
        "soporte-moto-con-visera-parasol-gps", "soporte-moto-universal-sin-funda-especial",
        "soporte-bicicleta-carretera-aerodinamico", "soporte-bicicleta-gravel-antivibracion",
        "soporte-bicicleta-potencia-stem-mount", "soporte-bicicleta-electrica-ebike",
        "soporte-bicicleta-urbana-plegable", "soporte-bicicleta-con-bolsa-impermeable",
        "soporte-bicicleta-aluminio-cnc-firme", "soporte-bicicleta-para-grabar-rutas-pov",
        "soporte-patinete-electrico-scooter-antivibracion", "soporte-patinete-xiaomi-segway-ninebot",
        "soporte-cuatrimoto-atv-y-utv-offroad", "soporte-auto-magsafe-rejilla-aire-firme",
        "soporte-auto-magsafe-ventosa-parabrisas", "soporte-auto-magsafe-tablero-adhesivo-3m",
        "soporte-auto-con-carga-rapida-qi2-15w", "soporte-auto-para-grabar-dashcam-y-vlogs",
        "soporte-auto-brazo-largo-antivibracion", "soporte-auto-portavasos-camioneta",
        "soporte-auto-ranura-cd-sin-vibraciones", "soporte-auto-reposacabezas-asiento-trasero",
        "soporte-auto-para-uber-cabify-y-conductores", "soporte-auto-camiones-y-furgonetas",
        "soporte-auto-celulares-plegables-z-fold", "soporte-auto-celulares-pesados-pro-max",
        "soporte-auto-ventosa-vidrio-tomas-exteriores", "soporte-auto-ventosa-triple-capo-video",
        "soporte-casco-moto-mentonera-celular", "soporte-pecho-moto-y-bici-pov-celular",
        "soporte-kayak-y-embarcacion-impermeable", "soporte-carrito-golf-magnetico",
        "soporte-cochecito-bebe-paseo-celular", "soporte-cinta-correr-y-bici-estatica",
        "soporte-barco-y-moto-de-agua-antivibracion", "amortiguador-vibraciones-suelto-quad-lock",
        "amortiguador-vibraciones-sp-connect-analisis", "amortiguador-vibraciones-ulanzi-moto",
        "soporte-moto-optiline-y-alternativas", "soporte-moto-givi-y-interphone-comparativa",
        "soporte-moto-lamicall-con-amortiguador", "soporte-moto-syncwire-antivibracion",
        "soporte-auto-esr-cryoboost-refrigerado", "soporte-auto-belkin-magsafe-vent-mount",
        "soporte-auto-iottie-easy-one-touch", "soporte-auto-ugreen-magsafe-metalico",
        "soporte-auto-peak-design-car-mount", "soporte-auto-quad-lock-car-kit",
        "soporte-moto-para-funda-magsafe", "soporte-moto-doble-bloqueo-seguridad",
        "soporte-bici-garmin-adaptador-celular", "soporte-bici-manillar-integrado-carbono",
        "soporte-moto-para-dos-dispositivos-gps", "soporte-auto-con-brazo-metalico-rigido",
        "soporte-auto-refrigeracion-peltier-verano", "soporte-camion-brazo-extralargo-parabrisas",
        "soporte-moto-para-celulares-rugerizados", "soporte-moto-con-cabezal-amortiguado-8-puntos",
        "soporte-bici-descenso-downhill-extremo", "soporte-auto-para-grabar-viajes-timelapse",
        "soporte-auto-para-grabar-interior-entrevistas", "soporte-moto-con-brazo-ram-corto-y-largo",
        "soporte-moto-acero-inoxidable-lluvia", "soporte-bici-liberar-con-una-mano",
        "soporte-moto-para-viajes-largos-touring", "soporte-moto-para-ciudad-montaje-rapido",
        "soporte-auto-tablero-curvo-gel-adhesivo", "soporte-auto-parabrisas-sin-caerse-calor",
        "soporte-moto-antivibracion-gama-media",
      ];
      return items.map((s) => ({
        slug: `mejores-${s}`,
        primaryKeyword: `mejores ${s.replace(/-/g, " ")}`,
        title: `Mejores ${s.replace(/-/g, " ")}: análisis de sujeción y amortiguación`,
        entity: s.replace(/-/g, " "),
        angle: "antivibration",
      }));
    },
    info: () => {
      const items = [
        "como-danan-las-vibraciones-de-moto-la-camara-ois-del-celular", "que-frecuencias-de-vibracion-rompen-el-estabilizador-optico",
        "como-funciona-un-amortiguador-de-elastomeros-en-soportes-de-moto", "que-celulares-son-mas-sensibles-a-vibraciones-en-motocicleta",
        "aviso-oficial-de-apple-sobre-montar-iphone-en-motocicletas", "es-seguro-montar-un-samsung-galaxy-ultra-en-moto-con-amortiguador",
        "donde-colocar-el-soporte-en-moto-manillar-espejo-o-tija", "como-instalar-un-soporte-antivibracion-en-espejo-de-scooter",
        "como-medir-el-diametro-del-manillar-de-tu-moto-o-bicicleta", "moto-monocilindrica-vs-tetracilindrica-diferencia-de-vibracion",
        "como-evitar-que-el-celular-se-sobrecaliente-bajo-el-sol-en-moto", "como-proteger-el-celular-de-la-lluvia-en-soporte-de-moto",
        "carga-inalambrica-vs-cable-usb-c-en-motocicleta-cual-conviene", "como-conectar-un-cargador-de-soporte-a-la-bateria-de-la-moto",
        "como-grabar-rutas-en-moto-con-celular-sin-arruinar-la-camara", "por-que-no-debes-usar-un-gimbal-motorizado-en-el-manillar-de-moto",
        "soporte-de-mentonera-en-casco-vs-manillar-para-grabar-en-moto", "como-evitar-el-efecto-gelatina-al-grabar-desde-un-coche-o-moto",
        "como-usar-ventosas-en-el-coche-sin-que-se-suelten-por-el-calor", "donde-colocar-el-soporte-en-el-auto-sin-violar-normas-de-visibilidad",
        "soporte-de-rejilla-de-aire-vs-tablero-vs-parabrisas-cual-vibra-menos", "como-fijar-adhesivo-3m-en-tableros-texturizados-de-auto",
        "por-que-se-despega-la-ventosa-del-parabrisas-en-verano-y-solucion", "como-evitar-que-el-iman-magsafe-se-caiga-en-baches-en-el-auto",
        "los-imanes-magsafe-danan-la-bateria-o-el-gps-del-celular", "como-usar-tu-celular-como-dashcam-estable-sin-sobrecalentamiento",
        "como-instalar-soporte-de-celular-en-bicicleta-de-carbono-sin-danar", "par-de-apriete-correcto-para-soportes-en-manubrio-de-bicicleta",
        "como-evitar-robos-rapidos-del-celular-en-moto-o-bicicleta-en-ciudad", "como-ajustar-la-visibilidad-de-pantalla-con-sol-directo-en-moto",
        "guantes-tactiles-y-uso-de-pantalla-con-funda-impermeable-en-moto", "cada-cuanto-revisar-tornillos-y-gomas-del-amortiguador-en-moto",
        "sintomas-de-que-la-camara-ois-de-tu-celular-se-dano-por-vibracion", "como-comprobar-si-el-enfoque-y-ois-funcionan-bien-tras-viajar-en-moto",
        "diferencias-entre-bloqueo-mecanico-giro-y-pinza-de-muelle-en-moto", "ventajas-de-usar-funda-dedicada-vs-adaptador-universal-adhesivo",
        "donde-pegar-el-adaptador-universal-quad-lock-o-sp-connect-en-la-funda", "que-fundas-no-son-compatibles-con-adaptadores-adhesivos-de-moto",
        "como-grabar-timelapse-de-carretera-desde-el-parabrisas-del-coche", "como-grabar-vlogs-conduciendo-con-encuadre-estable-y-seguro",
        "como-reducir-reflejos-del-parabrisas-al-grabar-desde-el-interior-del-auto", "uso-de-filtro-cpl-polarizador-al-grabar-carretera-desde-el-auto",
        "como-estabilizar-el-celular-en-patinete-electrico-sobre-adoquines", "riesgos-de-los-soportes-baratos-de-silicona-elastica-en-bici-y-moto",
        "como-proteger-el-puerto-usb-c-del-agua-y-polvo-en-rutas-offroad", "como-grabar-descensos-en-bicicleta-mtb-con-arnes-de-pecho-y-celular",
        "configuracion-de-camara-para-grabar-ciclismo-y-moto-en-gran-angular", "como-combinar-estabilizacion-electronica-del-celular-en-vehiculos",
        "que-hacer-si-el-soporte-de-auto-tiembla-al-ralenti", "como-instalar-un-soporte-de-tija-en-motos-deportivas-sin-espacio",
        "soportes-con-brazo-de-bola-de-1-pulgada-como-funciona-el-estandar-ram", "como-prevenir-condensacion-dentro-de-fundas-impermeables-en-moto",
        "temperatura-critica-de-bateria-del-celular-en-tablero-al-sol", "como-funciona-la-refrigeracion-peltier-en-soportes-de-coche",
        "diferencias-entre-carga-qi-y-qi2-en-soportes-magneticos-de-auto", "como-organizar-el-cable-de-carga-en-el-manubrio-de-moto-sin-tirones",
        "como-elegir-entre-soporte-para-moto-y-pantalla-carplay-dedicada", "como-montar-un-celular-secundario-solo-para-gps-en-moto",
        "checklist-de-seguridad-antes-de-salir-a-ruta-con-soporte-en-moto", "como-instalar-soporte-en-barco-o-lancha-resistiendo-salpicaduras",
        "como-evitar-que-las-gomas-del-amortiguador-se-resequen-por-el-sol", "diferencia-entre-amortiguador-de-4-puntos-y-de-3-elastomeros",
        "como-grabar-tomas-exteriores-en-puerta-de-auto-con-ventosa-triple", "normas-de-seguridad-para-soportes-externos-en-grabaciones-de-autos",
        "como-reducir-el-ruido-del-viento-al-grabar-en-moto-o-bicicleta", "como-colocar-el-celular-en-horizontal-o-vertical-para-navegacion-gps",
        "ventajas-del-aluminio-cnc-frente-al-nylon-reforzado-en-soportes", "como-quitar-residuos-de-adhesivo-3m-del-tablero-sin-danar-el-plastico",
        "compatibilidad-de-soportes-de-rejilla-con-rejillas-circulares-o-verticales", "como-reforzar-la-sujecion-en-caminos-de-tierra-y-ripio",
        "como-grabar-rutas-nocturnas-en-coche-sin-ruido-ni-temblor", "por-que-tiemblan-los-soportes-con-cuello-de-cisne-largo",
        "como-fijar-el-celular-en-una-bicicleta-estatica-o-rodillo-indoor", "como-usar-soporte-en-cochecito-de-bebe-sin-golpes",
        "como-probar-la-firmeza-de-un-soporte-de-moto-antes-de-salir-a-autopista", "que-peso-maximo-soporta-un-cabezal-magnetico-en-moto-offroad",
        "como-evitar-interferencias-de-llave-keyless-con-soportes-de-moto", "como-ajustar-el-angulo-del-soporte-para-evitar-reflejos-del-cielo",
        "como-elegir-el-tamano-de-funda-impermeable-para-celulares-grandes", "errores-fatales-al-instalar-un-soporte-de-celular-en-moto",
        "como-mantener-la-estabilidad-del-video-en-scooter-urbano", "como-combinar-soporte-de-auto-y-microfono-para-entrevistas-en-marcha",
        "guia-para-repartidores-como-evitar-que-se-rompa-la-camara-trabajando-en-moto", "que-revisar-tras-una-caida-leve-en-tu-soporte-de-bicicleta",
        "guia-definitiva-para-proteger-tu-smartphone-sobre-dos-y-cuatro-ruedas",
      ];
      return items.map((slug) => ({
        slug,
        primaryKeyword: slug.replace(/-/g, " "),
        title: `${slug.replace(/-/g, " ").replace(/^./, (c) => c.toUpperCase())}: guía técnica`,
        entity: slug.replace(/-/g, " "),
        angle: "antivibration_info",
      }));
    },
  },

  "rigs-cine-movil": {
    tx: () => {
      const items = [
        "jaula-cine-movil-iphone-16-pro-max", "jaula-cine-movil-iphone-16-pro",
        "jaula-cine-movil-iphone-15-pro-max", "jaula-cine-movil-samsung-s25-ultra",
        "jaula-cine-movil-samsung-s24-ultra", "jaula-cine-movil-xiaomi-14-15-ultra",
        "jaula-universal-aluminio-cualquier-celular", "jaula-con-doble-empunadura-lateral",
        "jaula-con-empunadura-bluetooth-control", "jaula-con-soporte-ssd-externo-prores",
        "jaula-con-adaptador-filtros-67mm", "jaula-con-montura-lentes-17mm-y-t-mount",
        "jaula-ligera-para-montar-en-gimbal-pesado", "jaula-modular-smallrig-filmov-analisis",
        "jaula-smallrig-brandon-li-edicion", "jaula-neewer-aluminio-liberacion-rapida",
        "jaula-ulanzi-doble-mango-vlogging", "jaula-tilta-khronos-ecosistema-iphone",
        "jaula-sandmarc-cine-movil", "jaula-freewell-sherpa-y-genius-rig",
        "lentes-anamorficas-1-33x-para-celular", "lentes-anamorficas-1-55x-cine-movil",
        "lentes-teleobjetivo-para-smartphone", "lentes-gran-angular-18mm-para-celular",
        "lentes-macro-profesionales-para-celular", "lentes-ojo-de-pez-fisheye-movil",
        "lentes-moment-serie-t-comparativa", "lentes-sandmarc-iphone-comparativa",
        "lentes-shiftcam-lensultra-analisis", "lentes-apexel-calidad-precio-amazon",
        "lentes-neewer-17mm-para-jaulas", "lentes-ulanzi-17mm-gran-angular-y-macro",
        "filtros-nd-variables-67mm-para-celular", "filtros-nd-magneticos-freewell-sherpa",
        "filtros-cpl-polarizadores-para-celular", "filtros-black-mist-difusion-1-4-movil",
        "filtros-streak-azul-anamorfico-movil", "filtros-uv-y-proteccion-jaulas-movil",
        "kit-filtros-nd-fijos-nd8-nd16-nd32-nd64", "adaptador-clip-filtros-67mm-universal",
        "matte-box-compacto-para-smartphone", "soporte-ssd-magsafe-samsung-t7-t9",
        "soporte-powerbank-para-jaula-de-video", "empunadura-superior-top-handle-jaula-movil",
        "empunadura-lateral-rotatoria-360-rig", "brazo-magico-articulado-para-rig-movil",
        "zapata-fria-multiple-expansion-rig", "monitor-externo-hdmi-para-iphone-pro",
        "monitor-magnetico-trasero-vlogging-4k", "cable-usb-c-corto-10gbps-ssd-prores",
        "ventilador-cooler-magsafe-grabacion-4k", "sliders-motorizados-compactos-celular",
        "dolly-con-ruedas-para-video-con-celular", "platos-liberacion-rapida-arca-swiss-rig",
        "bolsa-transporte-para-rig-de-cine-movil", "teleprompter-portatil-para-smartphone",
        "kit-cine-movil-completo-principiantes", "kit-cine-movil-pro-documental",
        "kit-cine-movil-para-videoclips", "kit-cine-movil-para-anuncios-producto",
        "funda-con-rosca-17mm-para-lentes-y-filtros", "adaptador-lentes-m-mount-a-t-mount",
        "contrapesos-rosca-para-lentes-en-gimbal", "tripode-video-fluido-para-rig-movil",
        "cabezal-fluido-compacto-para-jaula-celular", "jaula-con-hub-usb-c-integrado",
        "soporte-hombro-shoulder-rig-smartphone", "kit-macro-iluminado-joyeria-y-comida",
        "filtros-nd-cpl-2-en-1-para-celular", "filtros-estrella-y-efectos-creativos-movil",
        "lentes-externas-para-samsung-galaxy-ultra", "lentes-externas-para-google-pixel",
        "lentes-externas-para-xiaomi-ultra", "rig-bajo-presupuesto-menos-de-60-dolares",
        "rig-modular-con-correa-de-cuello-y-muneca", "soporte-doble-celular-horizontal-y-vertical",
        "anillo-step-up-52mm-a-67mm-para-jaulas", "tapas-protectoras-y-estuches-filtros-67mm",
        "empuñadura-madera-ergonomica-para-rig", "jaula-compacta-para-viajes-y-documental",
        "adaptador-microfono-xlr-usb-c-para-rig", "hub-usb-c-para-ssd-y-microfono-simultaneo",
        "kit-prores-iphone-ssd-jaula-y-filtro-nd", "rig-para-grabar-entrevistas-en-tripode",
        "rig-para-grabar-gastronomia-y-cocteleria", "rig-para-grabar-autos-y-talleres",
        "rig-para-grabar-cortometrajes-estudiantiles", "rig-para-grabar-bodas-con-smartphone",
      ];
      return items.map((s) => ({
        slug: slugify(`mejores-${s}`),
        primaryKeyword: `mejores ${s.replace(/-/g, " ")}`,
        title: `Mejores ${s.replace(/-/g, " ")}: análisis técnico y compatibilidad`,
        entity: s.replace(/-/g, " "),
        angle: "cinema_rig",
      }));
    },
    info: () => {
      const items = [
        "cuando-elegir-una-jaula-rig-a-dos-manos-en-vez-de-gimbal", "como-armar-un-rig-de-cine-movil-desde-cero-paso-a-paso",
        "regla-de-180-grados-y-por-que-necesitas-filtro-nd-en-celular", "como-elegir-la-densidad-de-filtro-nd-nd8-nd16-nd32-nd64",
        "filtro-nd-variable-vs-filtros-nd-fijos-en-video-movil", "que-es-el-efecto-cruz-x-en-filtros-nd-variables-baratos",
        "como-usar-un-filtro-polarizador-cpl-para-eliminar-reflejos", "que-hace-un-filtro-black-mist-en-piel-y-luces-nocturnas",
        "diferencias-entre-montura-de-17mm-m-mount-y-t-mount-en-lentes", "como-descomprimir-video-anamorfico-1-33x-y-1-55x-en-edicion",
        "como-grabar-prores-log-directo-a-ssd-externo-en-iphone", "que-velocidad-de-ssd-necesitas-para-prores-4k60-y-4k120",
        "como-conectar-ssd-externo-y-microfono-al-mismo-tiempo-en-rig", "como-evitar-vineteo-al-montar-filtros-de-67mm-en-gran-angular",
        "lente-anamorfica-en-celular-en-que-lente-nativa-montarla", "como-limpiar-filtros-nd-y-lentes-externas-sin-rayar-el-recubrimiento",
        "por-que-una-jaula-mejora-la-estabilidad-natural-de-las-manos", "como-repartir-el-peso-en-un-rig-para-no-cansar-las-munecas",
        "como-usar-un-top-handle-para-planos-bajos-cinematograficos", "diferencias-entre-jaula-dedicada-y-jaula-universal-de-pinza",
        "se-puede-montar-una-jaula-rig-sobre-un-gimbal-de-celular", "como-usar-un-ventilador-magsafe-en-un-rig-sin-ruido-en-el-micro",
        "como-configurar-blackmagic-camera-con-lentes-anamorficas", "como-configurar-luts-de-monitoreo-al-grabar-en-log-con-rig",
        "que-es-el-focus-peaking-y-como-usarlo-en-cine-movil", "como-usar-cebras-e-histograma-para-exponer-con-filtro-nd",
        "como-fijar-cables-usb-c-en-la-jaula-para-evitar-desconexiones", "como-usar-un-slider-manual-o-motorizado-con-smartphone",
        "como-hacer-movimientos-de-dolly-suaves-en-mesa-para-producto", "como-grabar-macro-extremo-de-comida-y-relojes-con-celular",
        "como-evitar-reflejos-internos-ghosting-en-lentes-externas", "como-elegir-el-diametro-de-rosca-52mm-vs-67mm-en-filtros",
        "ventajas-del-sistema-de-liberacion-rapida-falcam-y-smallrig", "como-anadir-un-monitor-externo-al-rig-de-tu-iphone",
        "como-usar-un-teleprompter-montado-en-rig-para-youtube", "peso-maximo-recomendado-de-un-rig-de-mano-en-rodajes-largos",
        "como-evitar-que-la-jaula-bloquee-las-antenas-o-el-microfono-interno", "como-proteger-la-jaula-y-lentes-de-la-lluvia-en-rodaje",
        "que-es-el-sistema-arca-swiss-en-jaulas-y-tripodes-de-video", "como-pasar-el-rig-de-horizontal-a-vertical-en-segundos",
        "por-que-usar-cables-en-angulo-recto-en-rigs-compactos", "como-grabar-en-24-fps-cinematograficos-con-smartphone",
        "como-mantener-balance-de-blancos-manual-al-cambiar-de-filtro-nd", "como-calibrar-el-enfoque-con-lentes-externas-pesadas",
        "errores-comunes-al-comprar-lentes-baratas-de-clip-para-celular", "como-combinar-jaula-rig-y-tripode-de-cabezal-fluido",
        "como-grabar-planos-secuencia-a-dos-manos-con-rig-y-paso-ninja", "como-montar-una-bateria-v-mount-mini-en-un-rig-de-celular",
        "que-es-el-matte-box-y-cuando-aporta-contraste-real-en-exteriores", "como-grabar-video-en-formato-2-39-1-cinemascope-con-movil",
        "como-elegir-entre-black-mist-1-8-1-4-y-1-2-en-smartphone", "como-usar-filtros-nd-al-grabar-agua-en-movimiento-y-cascadas",
        "como-usar-lente-teleobjetivo-externa-en-retratos-de-video", "como-evitar-desenfoque-en-bordes-con-lentes-gran-angular",
        "como-revisar-la-alineacion-optica-de-una-lente-externa-en-la-jaula", "que-hub-usb-c-elegir-para-no-perder-velocidad-de-escritura-ssd",
        "como-grabar-un-cortometraje-entero-con-rig-de-smartphone", "como-montar-microfono-shotgun-sin-que-aparezca-en-el-encuadre",
        "como-usar-correa-de-tension-al-cuello-para-estabilizar-el-rig", "diferencias-entre-grabar-en-10-bits-hdr-vs-apple-log",
        "como-evitar-bandeo-de-color-al-editar-video-movil-con-filtros", "como-organizar-tu-mochila-para-transportar-jaula-lentes-y-filtros",
        "como-grabar-entrevistas-corporativas-profesionales-con-rig-movil", "como-grabar-video-inmobiliario-en-rig-con-gran-angular-rectilineo",
        "como-montar-doble-luz-led-en-jaula-sin-hacerla-cabezona", "como-usar-el-mango-bluetooth-del-rig-con-apps-de-terceros",
        "como-adaptar-una-jaula-de-iphone-a-un-estabilizador-hibrido", "cuanto-cuesta-montar-un-kit-de-cine-movil-realista-por-niveles",
        "como-evitar-que-el-celular-se-raye-al-instalarlo-en-una-jaula-metalica", "como-actualizar-tu-rig-progresivamente-sin-desperdiciar-dinero",
        "como-usar-un-rig-para-grabar-escenas-de-accion-sin-gimbal", "comparativa-practica-rig-a-dos-manos-vs-gimbal-en-espacios-estrechos",
        "como-grabar-planos-de-comida-cinematograficos-con-rig-y-macro", "checklist-tecnico-antes-de-rodar-en-prores-log-con-celular",
        "guia-completa-de-accesorios-de-cine-movil-imprescindibles",
      ];
      return items.map((slug) => ({
        slug,
        primaryKeyword: slug.replace(/-/g, " "),
        title: `${slug.replace(/-/g, " ").replace(/^./, (c) => c.toUpperCase())}: guía de cine móvil`,
        entity: slug.replace(/-/g, " "),
        angle: "rig_info",
      }));
    },
  },

  "audio-movil": {
    tx: () => {
      const items = [
        "microfonos-inalambricos-iphone-usb-c", "microfonos-inalambricos-iphone-lightning",
        "microfonos-inalambricos-android-usb-c", "microfonos-inalambricos-ultraligeros-boton",
        "microfonos-inalambricos-doble-canal-entrevistas", "microfonos-inalambricos-grabacion-interna-32-bits",
        "microfonos-inalambricos-cancelacion-ruido-calle", "microfonos-inalambricos-baratos-menos-50-dolares",
        "microfonos-inalambricos-calidad-precio-creadores", "microfonos-inalambricos-largo-alcance-200m",
        "microfonos-inalambricos-magneticos-ropa", "microfonos-inalambricos-estuche-carga-40h",
        "microfonos-inalambricos-para-tiktok-y-reels", "microfonos-inalambricos-para-youtube-vlogs",
        "microfonos-inalambricos-para-periodismo-movil", "microfonos-inalambricos-para-bodas-y-eventos",
        "microfonos-inalambricos-para-clases-fitness", "microfonos-inalambricos-para-recetas-cocina",
        "microfonos-inalambricos-para-podcast-en-celular", "microfonos-inalambricos-para-moto-y-casco",
        "microfonos-direccionales-shotgun-para-jaula-celular", "microfonos-shotgun-compactos-sin-bateria",
        "microfonos-shotgun-con-usb-c-directo", "microfonos-de-solapa-con-cable-usb-c-celular",
        "microfonos-de-solapa-con-cable-trrs-y-adaptador", "microfonos-de-mano-entrevistas-callejeras-movil",
        "adaptador-microfono-mano-entrevista-para-dji-mic", "adaptador-microfono-mano-para-hollyland-lark",
        "microfono-dji-mic-2-para-smartphone-y-gimbal", "microfono-hollyland-lark-m2s-analisis",
        "microfono-hollyland-lark-a1-calidad-precio", "microfono-rode-wireless-micro-analisis",
        "microfono-rode-wireless-me-para-celular", "microfono-rode-wireless-pro-32-bits-movil",
        "microfono-rode-videomicro-ii-para-rig", "microfono-boya-by-v20-y-by-v2-economico",
        "microfono-boya-boymic-grabacion-interna", "microfono-boya-magic-y-mini-analisis",
        "microfono-ulanzi-j12-y-am18-analisis", "microfono-neewer-cm28-pro-grabacion-interna",
        "microfono-saramonic-blink-500-b2-plus", "microfono-saramonic-blink-me-pantalla",
        "microfono-maono-wave-t5-inalambrico", "microfono-godox-virso-y-wes1-celular",
        "microfono-comica-vm30-inalambrico-shotgun", "microfono-shure-mv88-plus-video-kit",
        "microfono-sennheiser-profile-wireless-movil", "microfono-deity-v-mic-d4-mini-rig",
        "microfono-insta360-mic-air-y-compatibles", "microfono-para-dji-osmo-mobile-7p-sin-receptor",
        "paravientos-peluche-deadcat-microfono-solapa", "cables-trs-a-trrs-y-usb-c-para-audio-movil",
        "interfaz-audio-portatil-xlr-para-smartphone", "grabadora-de-audio-portatil-respaldo-32-bits",
        "auriculares-monitoreo-latencia-cero-grabacion", "microfonos-para-grabar-musica-acustica-celular",
        "microfonos-para-grabar-asmr-con-smartphone", "microfonos-para-directos-twitch-irl-calle",
        "microfonos-para-grabar-con-viento-fuerte-playa", "microfonos-para-dos-personas-en-movimiento",
        "microfonos-con-puerto-carga-passthrough-usb-c", "microfonos-para-conectar-directo-bluetooth-celular",
        "microfonos-para-grabar-entrevistas-en-auto", "microfonos-para-profesores-y-cursos-online",
        "microfonos-para-grabar-en-gimnasios-ruidosos", "microfonos-para-grabar-ferias-y-eventos-ruidosos",
        "microfonos-invisibles-bajo-ropa-cine-movil", "cinta-y-soportes-ocultar-microfono-solapa",
        "estuches-protectores-para-microfonos-inalambricos", "kit-entrevista-movil-dos-micros-y-tripode",
        "microfonos-para-grabar-con-blackmagic-camera", "microfonos-compatibles-con-funda-gruesa-conector-largo",
        "microfonos-con-ganancia-ajustable-en-receptor", "microfonos-estereo-ambiente-para-paisajes-movil",
        "microfonos-economicos-menos-de-30-dolares", "microfonos-para-creadores-ugc-y-reviews",
        "microfonos-de-solapa-para-ninos-y-familias", "microfonos-para-grabar-con-dji-mimo-app",
        "microfonos-para-grabar-con-insta360-flow", "microfonos-para-grabar-con-hohem-isteady",
        "microfonos-para-grabar-con-zhiyun-smooth", "microfonos-inalambricos-cuatro-canales-movil",
        "microfonos-compatibles-con-camara-y-celular",
      ];
      return items.map((s) => ({
        slug: slugify(`mejores-${s}`),
        primaryKeyword: `mejores ${s.replace(/-/g, " ")}`,
        title: `Mejores ${s.replace(/-/g, " ")}: peso, nitidez y compatibilidad real`,
        entity: s.replace(/-/g, " "),
        angle: "audio_mobile",
      }));
    },
    info: () => {
      const items = [
        "como-montar-un-microfono-inalambrico-en-un-gimbal-sin-desbalancear", "por-que-el-receptor-usb-c-choca-con-el-brazo-del-gimbal-y-solucion",
        "cuanto-peso-puede-anadir-un-receptor-de-microfono-al-eje-roll", "como-conectar-un-microfono-externo-a-android-si-no-lo-reconoce",
        "como-activar-microfono-externo-en-camara-nativa-de-iphone-y-android", "diferencia-entre-audio-usb-c-digital-y-bluetooth-en-microfonos-moviles",
        "que-es-la-grabacion-interna-a-32-bits-flotantes-y-cuando-te-salva", "como-ajustar-la-ganancia-para-no-saturar-el-audio-al-grabar-en-calle",
        "donde-colocar-el-microfono-de-solapa-para-voz-clara-sin-roce-de-ropa", "como-eliminar-el-ruido-del-viento-al-grabar-en-exteriores-con-celular",
        "cancelacion-de-ruido-activa-del-microfono-cuando-usarla-y-cuando-apagarla", "como-grabar-a-dos-personas-en-pistas-separadas-mono-vs-estereo-safety-track",
        "que-es-el-canal-de-seguridad-menos-6db-en-microfonos-inalambricos", "como-usar-un-microfono-shotgun-sobre-una-jaula-rig-sin-ruido-de-manejo",
        "por-que-suena-eco-al-grabar-en-interiores-y-como-reducirlo-con-micro-solapa", "como-ocultar-un-microfono-inalambrico-debajo-de-la-camiseta",
        "como-sincronizar-audio-de-grabacion-interna-con-video-del-celular", "como-cargar-el-celular-mientras-usas-un-microfono-usb-c-passthrough",
        "por-que-mi-microfono-inalambrico-tiene-zumbido-o-interferencias-2-4ghz", "diferencia-entre-conector-trs-y-trrs-al-conectar-microfonos-al-celular",
        "como-usar-dji-mic-mini-directamente-por-bluetooth-con-osmo-mobile-7p", "como-monitorear-el-audio-con-auriculares-mientras-grabas-en-movil",
        "como-evitar-que-el-receptor-usb-c-se-desconecte-al-mover-el-gimbal", "cables-extensores-usb-c-en-angulo-para-receptores-de-microfono-en-gimbal",
        "como-grabar-entrevistas-callejeras-con-un-solo-microfono-inalambrico", "como-convertir-un-transmisor-de-solapa-en-microfono-de-mano-profesional",
        "como-grabar-audio-limpio-en-ferias-y-conciertos-con-mucha-gente", "como-evitar-que-la-funda-impida-que-encaje-el-receptor-usb-c-o-lightning",
        "como-configurar-el-microfono-externo-en-blackmagic-camera-app", "como-configurar-microfono-externo-en-dji-mimo-y-insta360-app",
        "como-grabar-voz-en-off-profesional-desde-tu-smartphone", "distancia-real-sin-cortes-de-microfonos-2-4ghz-de-espaldas",
        "por-que-se-corta-el-microfono-inalambrico-cuando-das-la-espalda-al-celular", "como-cuidar-la-bateria-del-estuche-de-carga-de-tu-microfono",
        "microfono-solapa-inalambrico-vs-shotgun-en-camara-cual-suena-mejor", "como-evitar-chasquidos-y-p-explosivas-al-hablar-cerca-del-micro",
        "como-grabar-sonido-ambiente-natural-junto-a-tu-voz-en-vlogs-de-viaje", "como-revisar-los-niveles-de-audio-en-db-antes-de-empezar-a-grabar",
        "como-evitar-que-el-celular-use-el-microfono-interno-en-lugar-del-externo", "solucion-al-audio-desfasado-al-grabar-con-microfonos-bluetooth-en-android",
        "como-grabar-audio-en-bici-o-moto-colocando-el-transmisor-en-el-casco", "como-limpiar-los-paravientos-de-peluche-y-espuma-sin-estropearlos",
        "como-sujetar-un-microfono-magnetico-en-ropa-deportiva-sin-que-se-caiga", "errores-mas-caros-en-audio-movil-y-como-corregirlos-en-rodaje",
        "como-grabar-un-videopodcast-de-dos-personas-solo-con-un-smartphone", "como-conectar-un-microfono-xlr-profesional-a-tu-iphone-o-android",
        "diferencias-entre-microfono-omnidireccional-y-cardioide-para-video-movil", "como-usar-dos-transmisores-cuando-grabas-cocina-o-talleres",
        "por-que-no-conviene-usar-airpods-como-microfono-para-grabar-video", "como-grabar-sonido-limpio-en-iglesias-y-salas-con-mucha-reverberacion",
        "que-hacer-si-el-transmisor-no-empareja-con-el-receptor-inalambrico", "como-actualizar-el-firmware-de-dji-mic-hollyland-y-rode",
        "como-proteger-un-microfono-de-solapa-bajo-lluvia-ligera", "como-evitar-ruido-de-vibracion-de-los-motores-del-gimbal-en-el-audio",
        "como-grabar-audio-externo-en-instagram-reels-y-tiktok-directamente", "como-usar-el-limitador-de-audio-para-evitar-clipping-en-risas-o-gritos",
        "como-grabar-entrevistas-dentro-de-un-coche-en-movimiento", "como-emparejar-un-microfono-inalambrico-con-un-estabilizador-hohem",
        "como-configurar-audio-48khz-24-bits-para-edicion-profesional", "como-guardar-y-transportar-microfonos-y-cables-sin-romper-conectores",
        "como-elegir-la-sensibilidad-del-microfono-en-entornos-silenciosos", "como-grabar-sonido-de-motores-o-instrumentos-sin-distorsion-spl",
        "como-hacer-pruebas-de-sonido-en-30-segundos-antes-de-una-entrevista", "como-combinar-musica-de-fondo-y-voz-grabada-con-solapero-en-edicion",
        "que-es-el-filtro-paso-alto-low-cut-y-cuando-activarlo-en-exteriores", "como-recuperar-un-audio-con-ruido-de-fondo-sin-arruinar-la-voz",
        "como-conectar-microfono-usb-c-en-samsung-galaxy-con-modo-video-pro", "como-grabar-con-microfono-externo-en-xiaomi-y-motorola-sin-errores",
        "ventajas-de-los-microfonos-tipo-boton-en-creadores-de-moda-y-belleza", "como-evitar-que-el-peso-del-cable-del-micro-tire-del-gimbal",
        "como-preparar-un-kit-de-audio-de-emergencia-en-la-mochila", "como-grabar-sonido-estereo-inmersivo-en-viajes-con-celular",
        "cuanto-dura-realmente-la-bateria-de-un-micro-inalambrico-en-frio", "checklist-de-audio-imprescindible-para-vlogs-y-entrevistas-moviles",
        "guia-completa-para-elegir-microfono-segun-tu-gimbal-y-telefono",
      ];
      return items.map((slug) => ({
        slug,
        primaryKeyword: slug.replace(/-/g, " "),
        title: `${slug.replace(/-/g, " ").replace(/^./, (c) => c.toUpperCase())}: guía de audio móvil`,
        entity: slug.replace(/-/g, " "),
        angle: "audio_info",
      }));
    },
  },

  "iluminacion-movil": {
    tx: () => {
      const items = [
        "luz-led-magnetica-magsafe-para-iphone", "luz-led-de-relleno-para-pinza-gimbal",
        "luz-led-rgb-de-bolsillo-cri-95", "luz-led-bicolor-compacta-para-vlogging",
        "luz-led-con-pinza-para-celular-y-laptop", "luz-led-potente-para-grabar-de-noche-calle",
        "luz-led-suave-con-difusor-silicona-retratos", "luz-led-tubo-portatil-rgb-cine-movil",
        "luz-led-impermeable-para-exteriores-y-lluvia", "luz-led-con-bateria-larga-duracion-4000mah",
        "luz-led-ultraligera-menos-50g-para-gimbal", "luz-led-con-pantalla-oled-y-control-app",
        "luz-led-para-maquillaje-y-estetica-movil", "luz-led-para-grabar-recetas-y-comida",
        "luz-led-para-tatuadores-y-macro-con-cpl", "luz-led-para-videos-inmobiliarios-interiores",
        "luz-led-para-entrevistas-en-movimiento", "luz-led-para-barberias-y-cortes-pelo",
        "luz-led-para-streaming-y-escritorio-movil", "luz-led-para-unboxing-y-reviews-mesa",
        "aro-de-luz-led-con-tripode-para-celular", "aro-de-luz-led-compacto-escritorio",
        "aro-de-luz-led-magsafe-plegable-selfies", "panel-led-estudio-portatil-con-bateria-npf",
        "softbox-compacto-para-videos-con-smartphone", "luz-cob-portatil-60w-para-cine-movil",
        "luz-aputure-amaran-go-magsafe-analisis", "luz-aputure-amaran-mc-pro-rgb",
        "luz-zhiyun-fiveray-m20c-rgb-analisis", "luz-zhiyun-fiveray-m40-potente-bolsillo",
        "luz-zhiyun-molus-x60-para-video-movil", "luz-ulanzi-lm19-magsafe-analisis",
        "luz-ulanzi-vl49-pro-rgb-comparativa", "luz-ulanzi-lt028-portatil-bateria",
        "luz-neewer-pl81-y-rgb61-analisis", "luz-neewer-basico-kit-dos-paneles-led",
        "luz-godox-litemons-led6r-bolsillo", "luz-smallrig-rm75-y-p96-led-movil",
        "luz-lume-cube-panel-mini-alternativas", "luz-dji-osmo-mobile-fill-light-clamp",
        "luz-insta360-spotlight-para-flow", "luz-hohem-magnetica-cct-rgb-repuesto",
        "kit-vlogging-movil-barato-menos-50-dolares", "kit-vlogging-movil-iphone-usb-c",
        "kit-vlogging-movil-android-usb-c", "kit-vlogging-movil-rode-vlogger-kit",
        "kit-vlogging-movil-ulanzi-completo", "kit-vlogging-movil-joby-gorillapod-rig",
        "kit-vlogging-movil-smallrig-creadores", "kit-vlogging-movil-neewer-youtuber",
        "kit-vlogging-movil-boya-con-micro-y-luz", "kit-vlogging-para-principiantes-tiktok",
        "kit-vlogging-para-viajes-ultraligero", "kit-vlogging-para-entrevistas-callejeras",
        "kit-vlogging-para-streaming-en-casa", "kit-vlogging-para-cocina-y-gastronomia",
        "kit-vlogging-para-ninos-y-adolescentes", "kit-iluminacion-doble-led-para-jaula",
        "kit-iluminacion-portatil-para-bodas-movil", "kit-iluminacion-para-fotografia-producto-movil",
        "reflector-plegable-5-en-1-video-movil", "difusores-y-rejillas-grid-para-led-bolsillo",
        "brazos-y-soportes-zapata-fria-para-luces", "tripodes-de-iluminacion-ligeros-estudio-casa",
        "luces-rgb-de-fondo-para-estudios-youtube", "luces-led-baratas-menos-25-dolares-amazon",
        "luces-led-carga-rapida-para-rodajes-largos", "luces-led-sin-parpadeo-flicker-free-60fps",
        "luces-led-para-grabar-en-coche-de-noche", "luces-led-con-efecto-fuego-policia-y-tv",
        "luces-led-para-recorridos-nocturnos-urbanos", "luces-led-para-dentistas-y-fotografia-clinica",
        "luces-led-calidad-precio-creadores-reels",
      ];
      return items.map((s) => ({
        slug: slugify(`mejores-${s}`),
        primaryKeyword: `mejores ${s.replace(/-/g, " ")}`,
        title: `Mejores ${s.replace(/-/g, " ")}: potencia real, CRI y autonomía`,
        entity: s.replace(/-/g, " "),
        angle: "lighting_mobile",
      }));
    },
    info: () => {
      const items = [
        "que-es-el-indice-cri-y-tlci-en-luces-led-para-video-movil", "temperatura-de-color-kelvin-3200k-vs-5600k-al-grabar-con-celular",
        "como-iluminar-videos-con-celular-usando-una-sola-luz-portatil", "esquema-de-iluminacion-de-tres-puntos-economico-para-youtube",
        "por-que-aparecen-bandas-parpadeantes-flicker-con-luces-led-y-como-quitarlas", "como-colocar-una-luz-led-en-un-gimbal-sin-sobrecargar-los-motores",
        "donde-situar-la-luz-para-evitar-reflejos-en-gafas-al-grabar-reels", "luz-dura-vs-luz-suave-como-difuminar-un-panel-led-pequeno",
        "como-iluminar-grabaciones-nocturnas-en-calle-con-luz-de-bolsillo", "como-combinar-luz-natural-de-ventana-y-luz-led-de-relleno",
        "como-evitar-que-la-luz-frontal-aplaste-el-rostro-en-vlogs", "como-usar-luces-rgb-de-bolsillo-para-dar-profundidad-al-fondo",
        "aro-de-luz-vs-panel-led-con-difusor-cual-favorece-mas-en-video", "como-iluminar-videos-de-cocina-y-comida-con-smartphone",
        "como-iluminar-videos-de-productos-y-unboxing-en-escritorio", "como-iluminar-entrevistas-rapidas-en-interiores-con-dos-luces-portatiles",
        "como-calcular-cuanta-potencia-en-lux-necesitas-para-video-4k", "por-que-una-buena-luz-reduce-el-ruido-iso-mas-que-cambiar-de-celular",
        "como-evitar-dominantes-verdes-o-magentas-en-tonos-de-piel-con-led", "como-usar-un-reflector-5-en-1-en-exteriores-al-mediodia",
        "como-iluminar-planos-en-contraluz-al-atardecer-con-luz-de-relleno", "como-ajustar-el-balance-de-blancos-manual-segun-tu-luz-led",
        "como-montar-un-panel-led-y-un-microfono-en-un-rig-sin-estorbarse", "cuanto-dura-realmente-la-bateria-de-una-luz-led-al-50-vs-100",
        "como-usar-una-luz-magsafe-para-grabar-con-la-camara-trasera", "como-iluminar-tomas-dentro-de-un-coche-por-la-noche-sin-deslumbrar",
        "como-usar-tubos-led-rgb-para-videoclips-grabados-con-celular", "como-lograr-iluminacion-cinematografica-rembrandt-con-un-led-portatil",
        "errores-de-iluminacion-que-hacen-que-un-video-en-4k-parezca-amateur", "como-evitar-sombras-bajo-los-ojos-al-grabar-de-pie",
        "como-crear-un-set-de-grabacion-profesional-en-un-cuarto-pequeno", "que-son-los-efectos-fx-en-luces-led-y-cuando-usarlos-con-criterio",
        "como-alimentar-luces-led-portatiles-con-powerbank-en-rodajes-largos", "como-usar-luz-de-contra-hair-light-para-separarte-del-fondo",
        "como-iluminar-videos-de-maquillaje-y-cuidado-de-la-piel-con-fidelidad", "como-iluminar-tatuajes-y-joyeria-eliminando-brillos-con-luz-polarizada",
        "como-iluminar-recorridos-inmobiliarios-en-habitaciones-oscuras", "diferencia-entre-luces-led-bicolor-y-luces-rgb-hsi",
        "como-usar-la-escala-hsi-tono-saturacion-intensidad-en-luces-rgb", "como-proteger-las-baterias-de-tus-luces-led-del-calor-en-verano",
        "como-elegir-la-distancia-correcta-entre-la-luz-led-y-el-rostro", "como-usar-una-rejilla-honeycomb-grid-para-controlar-el-derrame-de-luz",
        "como-iluminar-dos-personas-en-un-podcast-con-presupuesto-ajustado", "como-evitar-que-la-exposicion-automatica-del-celular-oscile-con-led",
        "como-iluminar-videos-en-camara-lenta-120fps-sin-parpadeo", "como-grabar-siluetas-y-claroscuros-dramaticos-con-celular-y-led",
        "como-elegir-un-kit-de-vlogging-segun-si-grabas-en-casa-o-viajando", "que-piezas-de-un-kit-de-vlogging-barato-suelen-fallar-primero",
        "como-reemplazar-el-difusor-o-improvisar-luz-suave-en-emergencia", "como-colocar-una-luz-led-en-un-tripode-ia-sin-bloquear-el-sensor",
        "como-iluminar-tutoriales-de-manualidades-y-dibujo-sin-sombras-de-manos", "como-equilibrar-luz-calida-de-lamparas-y-luz-fria-de-ventana",
        "como-usar-luz-motiva-practica-en-el-fondo-para-videos-de-youtube", "como-evitar-quemar-las-altas-luces-en-la-frente-con-paneles-led",
        "diferencias-entre-panel-led-plano-y-foco-cob-con-mini-softbox", "como-armar-un-kit-de-iluminacion-movil-que-quepa-en-una-mochila",
        "como-grabar-entrevistas-al-aire-libre-a-pleno-sol-sin-ojos-entrecerrados", "como-usar-la-luz-magnetica-de-los-gimbals-dji-y-hohem-al-maximo",
        "por-que-las-luces-rgb-baratas-tienen-poca-potencia-en-colores-saturados", "como-controlar-varias-luces-led-desde-el-celular-por-bluetooth",
        "como-iluminar-videos-en-vertical-para-tiktok-e-instagram-reels", "como-medir-la-exposicion-correcta-usando-el-histograma-del-movil",
        "mantenimiento-y-limpieza-de-paneles-led-y-difusores-de-silicona", "checklist-de-iluminacion-antes-de-pulsar-grabar-en-interiores",
        "guia-completa-para-dominar-la-luz-en-videografia-con-smartphone",
      ];
      return items.map((slug) => ({
        slug,
        primaryKeyword: slug.replace(/-/g, " "),
        title: `${slug.replace(/-/g, " ").replace(/^./, (c) => c.toUpperCase())}: guía de iluminación móvil`,
        entity: slug.replace(/-/g, " "),
        angle: "lighting_info",
      }));
    },
  },

  problemas: {
    tx: () => {
      const items = [
        "contrapesos-para-gimbal-celular-pesado", "abrazaderas-magneticas-repuesto-dji-osmo",
        "pinzas-repuesto-estabilizador-universal", "cables-carga-usb-c-cortos-para-gimbals",
        "tripodes-base-repuesto-rosca-1-4-gimbal", "cargadores-5v-2a-seguros-para-estabilizadores",
        "correas-seguridad-antigolpes-para-gimbal", "estuches-antigolpes-impermeables-para-gimbal",
        "adaptadores-magsafe-reforzados-para-gimbal", "gimbals-mas-fiables-que-menos-fallan",
        "gimbals-con-mejor-soporte-tecnico-y-garantia", "gimbals-mas-faciles-de-calibrar-principiantes",
        "gimbals-que-no-vibran-con-iphone-pro-max", "gimbals-que-no-tapan-gran-angular-0-5x",
        "gimbals-sin-cortes-bluetooth-sensor-nativo", "kits-limpieza-lentes-y-juntas-de-gimbal",
        "fundas-delgadas-compatibles-con-pinza-gimbal", "almohadillas-antideslizantes-para-mordaza",
        "soportes-brazo-alivio-muneca-gimbals", "baterias-externas-compactas-para-rodaje-gimbal",
        "soportes-frios-accesorios-sin-desbalancear", "gimbals-con-autocalibracion-inteligente",
        "gimbals-resistentes-a-golpes-y-uso-intensivo", "gimbals-reemplazo-ideal-si-tu-gimbal-murio",
        "herramientas-basicas-mantenimiento-equipo-video",
      ];
      return items.map((s) => ({
        slug: slugify(`mejores-${s}`),
        primaryKeyword: `mejores ${s.replace(/-/g, " ")}`,
        title: `Mejores ${s.replace(/-/g, " ")}: soluciones recomendadas en Amazon`,
        entity: s.replace(/-/g, " "),
        angle: "troubleshoot_tx",
      }));
    },
    info: () => {
      const items = [
        "gimbal-dji-osmo-mobile-parpadea-luz-roja-solucion", "gimbal-dji-osmo-mobile-no-gira-eje-tilt",
        "dji-mimo-no-instala-en-android-solucion-oficial", "dji-mimo-se-cierra-sola-en-android-y-iphone",
        "dji-osmo-mobile-6-se-inclina-horizonte-torcido", "dji-osmo-mobile-se-no-conecta-bluetooth",
        "insta360-flow-no-conecta-con-dockkit-iphone", "insta360-flow-se-apaga-o-entra-en-reposo-solo",
        "insta360-flow-horizonte-desnivelado-calibracion", "insta360-app-no-graba-en-4k60-android-solucion",
        "zhiyun-smooth-q4-parpadea-y-no-estabiliza", "zhiyun-smooth-5s-motores-bloqueados-pitido",
        "zhiyun-smooth-4-no-carga-ni-enciende-solucion", "zy-cami-no-reconoce-el-estabilizador-bluetooth",
        "hohem-isteady-m6-sensor-ia-no-sigue-solucion", "hohem-isteady-v3-mando-remoto-no-responde",
        "hohem-isteady-xe-vibra-con-celular-grande", "hohem-joy-no-permite-cambiar-a-gran-angular",
        "feiyutech-vimble-se-queda-sin-fuerza-en-motores", "aochuan-smart-x-pro-no-calibra-correctamente",
        "mi-gimbal-tiembla-al-hacer-zoom-optico", "mi-gimbal-tiembla-cuando-hace-viento-solucion",
        "por-que-mi-gimbal-gira-lento-hacia-un-lado-deriva", "por-que-el-joystick-del-gimbal-responde-al-reves",
        "por-que-el-joystick-del-gimbal-no-mueve-el-eje-tilt", "gimbal-bloqueado-en-modo-vertical-no-vuelve-a-horizontal",
        "por-que-mi-gimbal-no-cambia-de-modo-al-pulsar-el-boton-m", "por-que-el-gatillo-trasero-del-gimbal-no-recentra-la-camara",
        "error-de-sobrecarga-de-motor-en-estabilizador-movil", "gimbal-suena-zumbido-agudo-al-encenderlo",
        "gimbal-hace-ruido-de-engranaje-o-golpeteo-interno", "gimbal-se-calienta-mucho-en-el-mango-o-motores",
        "estabilizador-no-carga-con-cargador-rapido-pd-explicacion", "luz-de-bateria-del-gimbal-parpadea-sin-subir-porcentaje",
        "bateria-del-gimbal-se-descarga-en-menos-de-una-hora", "como-hacer-hard-reset-de-fabrica-en-gimbals-dji",
        "como-hacer-reset-de-fabrica-en-gimbals-zhiyun", "como-hacer-reset-de-fabrica-en-gimbals-hohem",
        "como-hacer-reset-de-fabrica-en-insta360-flow", "actualizacion-de-firmware-del-gimbal-fallo-al-50-por-ciento",
        "como-recuperar-un-gimbal-tras-actualizacion-interrumpida", "por-que-el-video-sale-con-efecto-gelatina-usando-gimbal",
        "por-que-el-video-tiene-saltos-arriba-y-abajo-al-caminar-con-gimbal", "por-que-el-video-sale-borroso-de-noche-con-estabilizador",
        "conflicto-entre-estabilizacion-ois-del-iphone-y-el-gimbal", "conflicto-entre-super-steady-de-samsung-y-un-gimbal",
        "por-que-el-enfoque-automatico-bombea-al-grabar-con-gimbal", "por-que-el-brazo-del-gimbal-tapa-la-camara-ultra-gran-angular",
        "la-pinza-del-gimbal-presiona-el-boton-de-volumen-solucion", "la-pinza-magnetica-se-desliza-con-funda-lisa-solucion",
        "el-celular-se-cae-hacia-un-lado-al-apagar-el-gimbal-es-normal", "el-gimbal-gira-loco-al-encenderlo-pasos-de-emergencia",
        "por-que-mi-gimbal-se-queda-mirando-hacia-abajo-o-arriba", "como-ajustar-el-roll-manualmente-si-el-horizonte-sigue-caido",
        "gimbal-no-reconoce-el-boton-de-grabar-en-camara-nativa", "gimbal-empareja-pero-se-desconecta-cada-dos-minutos",
        "error-permiso-de-ubicacion-bluetooth-en-android-con-gimbal", "como-borrar-cache-bluetooth-cuando-el-gimbal-no-aparece",
        "el-seguimiento-facial-pierde-al-sujeto-al-girar-la-cabeza", "el-seguimiento-automatico-se-va-a-otra-persona-en-calle",
        "por-que-el-modo-inception-o-vortex-se-detiene-a-mitad-de-giro", "por-que-el-timelapse-en-movimiento-da-saltos-bruscos",
        "el-gimbal-se-moje-bajo-la-lluvia-primeros-auxilios-reales", "el-gimbal-cayo-en-arena-de-playa-como-limpiarlo-sin-rayar",
        "el-gimbal-recibio-un-golpe-como-comprobar-si-el-eje-esta-doblado", "varilla-extensible-del-gimbal-se-trabo-o-tiene-holgura",
        "patas-del-tripode-del-gimbal-se-aflojan-como-apretarlas", "rosca-1-4-del-gimbal-barrida-o-floja-soluciones",
        "el-gimbal-vibra-solo-en-modo-vertical-y-no-en-horizontal", "el-gimbal-vibra-al-montar-un-microfono-inalambrico",
        "el-gimbal-vibra-al-montar-lente-externa-o-filtro-nd", "el-gimbal-no-soporta-el-peso-de-un-iphone-pro-max-con-funda",
        "el-gimbal-no-soporta-el-peso-de-un-samsung-galaxy-ultra", "el-gimbal-se-bloquea-en-modo-reposo-al-inclinarse-mucho",
        "por-que-no-puedo-grabar-en-4k-60fps-desde-la-app-del-gimbal", "por-que-el-video-grabado-en-la-app-del-gimbal-pesa-poco-o-se-ve-mal",
        "donde-se-guardan-los-videos-grabados-en-dji-mimo-y-zy-cami", "la-app-del-gimbal-no-tiene-permiso-de-microfono-externo",
        "como-calibrar-el-sensor-imu-en-superficie-nivelada-correctamente", "diferencia-entre-calibracion-automatica-y-ajuste-de-horizonte",
        "que-hacer-cuando-el-gimbal-pita-tres-veces-seguidas", "que-significa-luz-verde-y-roja-alternando-en-estabilizadores",
        "que-significa-luz-amarilla-parpadeando-en-un-gimbal", "por-que-el-gimbal-tarda-mucho-en-cargar-con-usb-de-pc",
        "el-gimbal-no-enciende-despues-de-meses-guardado-bateria-dormida", "como-despertar-una-bateria-de-gimbal-descargada-por-completo",
        "el-puerto-usb-c-del-gimbal-hace-falso-contacto-revision", "rueda-de-enfoque-del-gimbal-no-funciona-en-android-causas",
        "rueda-de-zoom-del-gimbal-da-saltos-en-lugar-de-zoom-suave", "como-evitar-que-la-pantalla-del-celular-se-apague-grabando-con-gimbal",
        "por-que-el-celular-se-calienta-al-grabar-4k-en-la-app-del-gimbal", "como-reducir-el-consumo-de-bateria-del-telefono-usando-gimbal",
        "el-gimbal-se-desequilibra-al-extender-la-varilla-telescopica", "como-corregir-tirones-al-iniciar-y-frenar-un-paneo-con-joystick",
        "el-gimbal-se-inclina-hacia-adelante-al-correr-rapido", "como-solucionar-vibracion-de-alta-frecuencia-ajustando-fuerza-de-motor",
        "como-ajustar-la-potencia-de-motores-baja-media-alta-en-la-app", "por-que-el-eje-pan-hace-tope-antes-de-completar-el-giro",
        "el-gimbal-entra-en-modo-proteccion-al-hacer-tomas-bajas", "como-desbloquear-los-pestillos-de-transporte-sin-forzar-el-brazo",
        "mi-estabilizador-de-1-eje-no-estabiliza-bien-al-caminar-motivo", "soporte-ia-360-gira-a-tirones-o-se-detiene-solucion",
        "error-de-giroscopio-en-smartphones-gama-baja-con-apps-de-gimbal", "problemas-de-audio-bluetooth-cuando-el-gimbal-esta-conectado",
        "como-evitar-que-el-cable-del-microfono-bloquee-el-motor-tilt", "el-gimbal-gira-180-grados-al-reves-al-activar-modo-selfie",
        "como-solucionar-retraso-en-el-seguimiento-en-escenas-deportivas", "el-espejo-o-luz-magnetica-se-cae-del-gimbal-revision",
        "cuando-reclamar-garantia-en-amazon-por-fallo-de-gimbal", "como-documentar-en-video-una-averia-de-gimbal-para-soporte-tecnico",
        "cuanto-cuesta-reparar-un-motor-de-gimbal-vs-comprar-uno-nuevo", "checklist-de-10-puntos-antes-de-dar-un-gimbal-por-danado",
        "errores-de-principiante-que-acortan-la-vida-util-del-estabilizador", "como-evitar-desconexiones-en-directos-largos-con-gimbal",
        "guia-rapida-de-codigos-de-error-en-dji-zhiyun-hohem-e-insta360",
      ];
      return items.map((slug) => ({
        slug,
        primaryKeyword: slug.replace(/-/g, " "),
        title: `${slug.replace(/-/g, " ").replace(/^./, (c) => c.toUpperCase())}: solución paso a paso`,
        entity: slug.replace(/-/g, " "),
        angle: "troubleshoot_info",
      }));
    },
  },

  usos: {
    tx: () => {
      const items = [
        "accesorios-imprescindibles-para-gimbal-de-celular", "correas-de-hombro-y-cuello-para-gimbals",
        "extensiones-de-fibra-de-carbono-para-gimbal", "bases-estabilizadoras-doble-mango-para-gimbal",
        "adaptadores-zapata-fria-para-brazo-de-gimbal", "mochilas-fotograficas-para-gimbal-y-smartphone",
        "fundas-de-transporte-semirrigidas-para-gimbal", "disparadores-remotos-bluetooth-de-largo-alcance",
        "cables-enrollados-para-conectar-audio-al-gimbal", "mini-bolsas-cintura-para-creadores-moviles",
        "kits-de-grabacion-inmobiliaria-con-smartphone", "kits-de-grabacion-gastronomica-con-celular",
        "kits-de-grabacion-bodas-con-smartphone", "kits-de-grabacion-viajes-todo-en-uno",
        "kits-de-grabacion-entrevistas-callejeras", "kits-de-grabacion-deportes-y-running",
        "kits-de-grabacion-fitness-y-gimnasio", "kits-de-grabacion-cursos-online-en-casa",
        "kits-de-grabacion-conciertos-y-musica", "kits-de-grabacion-barberias-y-peluqueria",
        "kits-de-grabacion-automoviles-y-detailing", "kits-de-grabacion-tiendas-y-ecommerce",
        "kits-de-grabacion-arquitectura-y-reformas", "kits-de-grabacion-podcast-video-movil",
        "kits-de-grabacion-documental-ligero", "kits-de-grabacion-reels-para-emprendedores",
        "kits-de-grabacion-youtube-principiantes", "kits-de-grabacion-tiktok-profesional",
        "kits-de-grabacion-eventos-corporativos", "kits-de-grabacion-naturaleza-y-senderismo",
        "kits-de-grabacion-nocturna-urbana", "kits-de-grabacion-hyperlapse-y-timelapse",
        "kits-de-grabacion-ugc-creadores-marcas", "kits-de-grabacion-clinicas-y-estetica",
        "kits-de-grabacion-profesores-y-academia",
      ];
      return items.map((s) => ({
        slug: slugify(`mejores-${s}`),
        primaryKeyword: `mejores ${s.replace(/-/g, " ")}`,
        title: `Mejores ${s.replace(/-/g, " ")}: comparativa de equipamiento práctico`,
        entity: s.replace(/-/g, " "),
        angle: "usos_tx",
      }));
    },
    info: () => {
      const items = [
        "tecnica-ninja-walk-paso-a-paso-para-eliminar-rebote", "como-usar-modo-pf-pan-follow-en-gimbal",
        "como-usar-modo-ptf-follow-completo-en-escaleras", "como-usar-modo-lock-para-travellings-perfectos",
        "como-usar-modo-fpv-para-tomas-dinamicas-de-accion", "como-hacer-el-movimiento-inception-o-vortex-360",
        "como-hacer-el-efecto-dolly-zoom-vertigo-con-gimbal", "como-grabar-un-plano-orbita-360-alrededor-de-un-sujeto",
        "como-hacer-un-plano-reveal-salir-de-detras-de-un-objeto", "como-grabar-tomas-a-ras-de-suelo-en-modo-maletin",
        "como-hacer-un-movimiento-de-grua-jib-con-varilla-extensible", "como-hacer-un-push-in-y-pull-out-cinematografico",
        "como-grabar-planos-en-contrapicado-epicos-con-gimbal", "como-hacer-transiciones-en-camara-whip-pan-con-gimbal",
        "como-hacer-transiciones-de-bloqueo-para-reels-dinamicos", "como-grabar-hyperlapse-fluido-caminando-por-la-ciudad",
        "como-grabar-motionlapse-programado-de-atardeceres", "como-grabar-camara-lenta-60fps-y-120fps-con-estabilizador",
        "configuracion-de-fps-24-vs-30-vs-60-en-video-con-celular", "como-bloquear-exposicion-y-enfoque-al-mover-el-gimbal",
        "como-grabar-video-vertical-9-16-sin-perder-calidad-con-gimbal", "como-grabar-recorridos-inmobiliarios-fluidos-en-una-sola-toma",
        "como-grabar-casas-y-departamentos-pequenos-con-gran-angular-y-gimbal", "como-grabar-platos-de-comida-en-movimiento-para-restaurantes",
        "como-grabar-cocina-y-recetas-combinando-gimbal-y-plano-fijo", "como-grabar-autos-y-motos-en-movimiento-rolling-shots-con-celular",
        "como-grabar-cortes-de-cabello-y-barberia-con-planos-suaves", "como-grabar-rutinas-de-gimnasio-y-fitness-con-ritmo-cinematografico",
        "como-grabar-running-y-corredores-manteniendo-el-horizonte", "como-grabar-skate-y-bmx-siguiendo-al-rider-a-ras-de-suelo",
        "como-grabar-bailes-y-coreografias-siguiendo-el-ritmo-con-gimbal", "como-grabar-conciertos-y-bandas-sin-vibracion-ni-saturacion",
        "como-grabar-vlogs-caminando-y-hablando-a-camara-con-naturalidad", "como-grabar-entrevistas-caminando-walk-and-talk-con-dos-personas",
        "como-grabar-videos-corporativos-en-oficinas-con-smartphone", "como-grabar-fabricas-y-talleres-industriales-con-gimbal",
        "como-grabar-ferias-y-eventos-masivos-sin-estorbos", "como-grabar-moda-y-lookbooks-en-exteriores-con-movimiento-lento",
        "como-grabar-mascotas-corriendo-a-la-altura-de-sus-ojos", "como-grabar-ninos-jugando-sin-perder-el-encuadre",
        "como-grabar-paisajes-de-montana-con-paneos-ultralentos", "como-grabar-playa-y-olas-al-atardecer-con-estabilizador",
        "como-grabar-lluvia-y-reflejos-nocturnos-en-ciudad", "como-grabar-fuegos-artificiales-y-espectaculos-nocturnos",
        "como-grabar-en-espacios-muy-estrechos-pasillos-y-ascensores", "como-subir-y-bajar-escaleras-grabando-sin-saltos-de-camara",
        "como-grabar-desde-un-coche-en-movimiento-por-la-ventanilla", "como-grabar-en-barco-o-kayak-compensando-el-oleaje",
        "como-grabar-unboxing-y-detalles-de-producto-con-gimbal", "como-grabar-videos-educativos-y-tutoriales-dinamicos",
        "como-grabar-documentales-callejeros-pasando-desapercibido", "como-grabar-arquitectura-y-fachadas-con-inclinacion-tilt-suave",
        "como-grabar-hoteles-y-resorts-para-promocion-turistica", "como-grabar-anuncios-ugc-de-alto-impacto-con-smartphone",
        "como-grabar-videoclips-musicales-con-presupuesto-cero", "como-grabar-un-plano-secuencia-de-dos-minutos-sin-cortes",
        "como-usar-la-regla-de-tercios-y-lineas-guia-en-movimiento", "como-dominar-el-joystick-para-paneos-a-velocidad-constante",
        "como-evitar-el-movimiento-robotico-al-operar-un-gimbal", "como-usar-el-gatillo-para-reencuadrar-en-milisegundos",
        "como-combinar-estabilizacion-en-rodaje-y-estabilizacion-en-capcut", "como-combinar-gimbal-con-estabilizacion-en-davinci-resolve",
        "como-configurar-blackmagic-camera-para-rodar-con-gimbal", "como-configurar-camara-nativa-de-iphone-para-maxima-calidad-con-gimbal",
        "como-configurar-samsung-video-pro-para-grabar-con-estabilizador", "como-configurar-xiaomi-camara-pro-para-video-estabilizado",
        "como-grabar-en-log-con-celular-y-gimbal-en-exteriores", "como-usar-el-cambio-de-enfoque-rack-focus-con-la-rueda-del-gimbal",
        "como-grabar-b-roll-profesional-para-youtube-en-15-minutos", "como-planificar-una-lista-de-planos-shot-list-para-gimbal",
        "como-mantener-la-distancia-constante-al-sujeto-en-seguimiento", "como-girar-alrededor-de-una-mesa-de-restaurante-sin-perder-el-centro",
        "como-grabar-tomas-subjetivas-siguiendo-por-la-espalda-a-una-persona", "como-grabar-transiciones-entrando-y-saliendo-por-puertas",
        "como-usar-el-zoom-lento-mientras-caminas-hacia-atras", "como-grabar-caminando-hacia-atras-con-seguridad-en-exteriores",
        "como-sujetar-el-gimbal-con-dos-manos-para-reducir-fatiga", "ejercicios-de-10-minutos-para-dominar-tu-gimbal-el-primer-dia",
        "como-grabar-en-nieve-y-frio-extremo-protegiendo-la-bateria", "como-grabar-en-climas-calurosos-sin-que-el-movil-baje-el-brillo",
        "como-grabar-videos-de-joyeria-y-relojes-con-movimientos-milimetricos", "como-grabar-gimnasios-y-box-de-crossfit-con-poca-luz",
        "como-grabar-clases-de-baile-en-espejo-sin-salir-en-el-reflejo", "como-grabar-bodas-ceremonia-y-baile-sin-molestar-a-invitados",
        "como-grabar-eventos-en-directo-para-redes-en-tiempo-real", "como-grabar-reportajes-turisticos-en-solitario-con-gimbal-y-tripode",
        "como-grabar-vlogs-en-aeropuertos-y-trenes-con-equipo-compacto", "como-grabar-un-dia-en-la-vida-combinando-estatico-y-gimbal",
        "como-usar-la-varilla-extensible-para-simular-tomas-aereas", "como-hacer-tomas-en-picado-sobre-un-escritorio-con-gimbal",
        "como-grabar-reacciones-y-entrevistas-rapidas-en-ferias", "como-grabar-arte-urbano-y-murales-con-movimientos-verticales",
        "como-grabar-cafeterias-y-baristas-en-camara-lenta-fluida", "como-grabar-talleres-de-ceramica-y-artesania-con-planos-suaves",
        "como-grabar-clinicas-dentales-y-medicas-con-estetica-limpia", "como-grabar-tiendas-de-ropa-y-escaparates-para-instagram",
        "como-grabar-jardines-y-paisajismo-en-hora-dorada", "como-grabar-puertas-abiertas-de-colegios-y-universidades",
        "como-grabar-parques-tematicos-y-atracciones-con-seguridad", "como-grabar-deportes-acuaticos-desde-la-orilla-con-teleobjetivo",
        "como-grabar-ciclismo-desde-otra-bicicleta-o-moto-de-apoyo", "como-grabar-senderismo-en-bosque-con-cambios-bruscos-de-luz",
        "como-grabar-amaneceres-y-niebla-sin-condensacion-en-la-lente", "como-grabar-calles-concurridas-sin-tropezar-ni-perder-estabilidad",
        "como-grabar-planos-simetricos-de-pasillos-y-edificios", "como-grabar-transiciones-de-vestuario-precisas-con-gimbal",
        "como-usar-la-velocidad-de-seguimiento-lenta-en-videos-de-lujo", "como-usar-la-velocidad-de-seguimiento-rapida-en-deportes",
        "como-grabar-con-la-lente-2x-y-3x-para-compresion-cinematografica", "como-grabar-con-el-modo-cine-del-iphone-sobre-un-estabilizador",
        "como-grabar-tomas-macro-en-movimiento-de-flores-e-insectos", "como-grabar-demostraciones-de-tecnologia-y-gadgets-en-mesa",
        "como-grabar-un-portfolio-de-videografo-movil-con-tu-celular", "como-cobrar-por-reels-y-videos-grabados-con-smartphone-y-gimbal",
        "como-entregar-videos-verticales-y-horizontales-en-el-mismo-rodaje", "como-organizar-y-respaldar-tus-clips-4k-durante-un-viaje",
        "como-editar-velocidad-speed-ramping-sobre-tomas-de-gimbal", "como-mantener-la-coherencia-visual-entre-tomas-de-gimbal-y-tripode",
        "errores-de-comunicacion-visual-al-abusar-del-movimiento-del-gimbal", "guia-maestra-de-movimientos-de-camara-con-estabilizador-movil",
      ];
      return items.map((slug) => ({
        slug,
        primaryKeyword: slug.replace(/-/g, " "),
        title: `${slug.replace(/-/g, " ").replace(/^./, (c) => c.toUpperCase())}: técnica paso a paso`,
        entity: slug.replace(/-/g, " "),
        angle: "usos_info",
      }));
    },
  },
};

// Assemble exact 1,600 items, asserting 0 duplicates & 0 collisions with WP
const usedPaths = new Set(wpPaths);
const usedSlugs = new Set(wpSlugs);
const usedKeywords = new Set(wpKeywords);

const bySiloTx = {};
const bySiloInfo = {};

// 1. Seed the exact 20 flagship items first
for (const f of FLAGSHIP_20) {
  const p = `/${f.category}/${f.slug}/`;
  if (usedPaths.has(p) || usedSlugs.has(f.slug) || usedKeywords.has(f.primaryKeyword.toLowerCase())) {
    throw new Error(`Flagship collision: ${p}`);
  }
  usedPaths.add(p);
  usedSlugs.add(f.slug);
  usedKeywords.add(f.primaryKeyword.toLowerCase());
  if (!bySiloTx[f.category]) bySiloTx[f.category] = [];
  bySiloTx[f.category].push({
    ...f,
    type: "transactional",
    path: p,
    requiresImage: true,
  });
}

// 2. Fill each silo up to its exact target count
for (const [silo, target] of Object.entries(SILO_TARGETS)) {
  if (!bySiloTx[silo]) bySiloTx[silo] = [];
  if (!bySiloInfo[silo]) bySiloInfo[silo] = [];

  const txCandidates = SILO_GENERATORS[silo].tx();
  for (const cand of txCandidates) {
    if (bySiloTx[silo].length >= target.tx) break;
    const slug = slugify(cand.slug);
    const p = `/${silo}/${slug}/`;
    const kw = cand.primaryKeyword.toLowerCase().trim();
    if (/20\d\d/.test(slug)) continue;
    if (usedPaths.has(p) || usedSlugs.has(slug) || usedKeywords.has(kw)) continue;
    usedPaths.add(p);
    usedSlugs.add(slug);
    usedKeywords.add(kw);
    bySiloTx[silo].push({
      category: silo,
      slug,
      path: p,
      type: "transactional",
      primaryKeyword: kw,
      title: cand.title,
      entity: cand.entity,
      angle: cand.angle,
      requiresImage: false,
    });
  }

  const infoCandidates = SILO_GENERATORS[silo].info();
  for (const cand of infoCandidates) {
    if (bySiloInfo[silo].length >= target.info) break;
    const slug = slugify(cand.slug);
    const p = `/${silo}/${slug}/`;
    const kw = cand.primaryKeyword.toLowerCase().trim();
    if (/20\d\d/.test(slug)) continue;
    if (usedPaths.has(p) || usedSlugs.has(slug) || usedKeywords.has(kw)) continue;
    usedPaths.add(p);
    usedSlugs.add(slug);
    usedKeywords.add(kw);
    bySiloInfo[silo].push({
      category: silo,
      slug,
      path: p,
      type: "informational",
      primaryKeyword: kw,
      title: cand.title,
      entity: cand.entity,
      angle: cand.angle,
      requiresImage: false,
    });
  }

  if (bySiloTx[silo].length !== target.tx || bySiloInfo[silo].length !== target.info) {
    throw new Error(
      `Silo ${silo} count mismatch: tx=${bySiloTx[silo].length}/${target.tx}, info=${bySiloInfo[silo].length}/${target.info}`
    );
  }
}

// 3. Allocate Day-1 Wave (20% = 320: 160 tx incl. all 20 requiresImage + 160 info) & Vault (80% = 1,280)
const silos = Object.keys(SILO_TARGETS);
const day1Tx = [];
const day1Info = [];
const vaultQueuesTx = {};
const vaultQueuesInfo = {};

for (const s of silos) {
  const txTargetDay1 = Math.round(SILO_TARGETS[s].tx * 0.2);
  const infoTargetDay1 = Math.round(SILO_TARGETS[s].info * 0.2);
  day1Tx.push(...bySiloTx[s].slice(0, txTargetDay1));
  vaultQueuesTx[s] = bySiloTx[s].slice(txTargetDay1);
  day1Info.push(...bySiloInfo[s].slice(0, infoTargetDay1));
  vaultQueuesInfo[s] = bySiloInfo[s].slice(infoTargetDay1);
}

// Rebalance rounding to exact 160 / 160 if needed
while (day1Tx.length > 160) {
  const moved = day1Tx.pop();
  vaultQueuesTx[moved.category].unshift(moved);
}
while (day1Tx.length < 160) {
  const donor = silos.find((s) => vaultQueuesTx[s].length > 0);
  day1Tx.push(vaultQueuesTx[donor].shift());
}
while (day1Info.length > 160) {
  const moved = day1Info.pop();
  vaultQueuesInfo[moved.category].unshift(moved);
}
while (day1Info.length < 160) {
  const donor = silos.find((s) => vaultQueuesInfo[s].length > 0);
  day1Info.push(vaultQueuesInfo[donor].shift());
}

// Put all 20 requiresImage:true items at the very front of Day-1 wave!
const day1Flagship = day1Tx.filter((x) => x.requiresImage);
const day1RestTx = day1Tx.filter((x) => !x.requiresImage);
const day1Ordered = [...day1Flagship];
const maxDay1Pairs = Math.max(day1RestTx.length, day1Info.length);
for (let i = 0; i < maxDay1Pairs; i++) {
  if (day1RestTx[i]) day1Ordered.push(day1RestTx[i]);
  if (day1Info[i]) day1Ordered.push(day1Info[i]);
}

// Round-Robin Vault interleaving across silos & alternating transactional/informational
const vaultOrdered = [];
let keepGoing = true;
let turnTx = true;
while (keepGoing) {
  keepGoing = false;
  for (const s of silos) {
    const q = turnTx ? vaultQueuesTx[s] : vaultQueuesInfo[s];
    if (q.length > 0) {
      vaultOrdered.push(q.shift());
      keepGoing = true;
      turnTx = !turnTx;
    } else {
      const alt = turnTx ? vaultQueuesInfo[s] : vaultQueuesTx[s];
      if (alt.length > 0) {
        vaultOrdered.push(alt.shift());
        keepGoing = true;
      }
    }
  }
}

if (day1Ordered.length !== 320 || vaultOrdered.length !== 1280) {
  throw new Error(`Wave mismatch: day1=${day1Ordered.length}, vault=${vaultOrdered.length}`);
}

const finalPlan = [];

day1Ordered.forEach((item, idx) => {
  finalPlan.push({
    id: idx + 1,
    batch: Math.floor(idx / 25) + 1,
    status: "pending",
    seoStatus: "indexed",
    releaseAt: "2026-12-12",
    ...item,
  });
});

// Drip 1,280 vault articles uniformly across 240 days (160/month = 5.33/day -> 5 or 6/day) starting 2026-12-13
vaultOrdered.forEach((item, vIdx) => {
  const dayOffset = Math.floor((vIdx * 240) / 1280); // 0..239 -> 2026-12-13 .. 2027-08-09
  const releaseAt = addDays("2026-12-13", dayOffset);
  const globalIdx = 320 + vIdx;
  finalPlan.push({
    id: globalIdx + 1,
    batch: Math.floor(globalIdx / 25) + 1,
    status: "pending",
    seoStatus: "vault",
    releaseAt,
    ...item,
  });
});

// Hard assertions
const txTotal = finalPlan.filter((x) => x.type === "transactional").length;
const infoTotal = finalPlan.filter((x) => x.type === "informational").length;
const imgTotal = finalPlan.filter((x) => x.requiresImage).length;
const imgDay1 = finalPlan.filter((x) => x.requiresImage && x.seoStatus === "indexed").length;

if (finalPlan.length !== 1600 || txTotal !== 800 || infoTotal !== 800 || imgTotal !== 20 || imgDay1 !== 20) {
  throw new Error(
    `Assertion failed: total=${finalPlan.length}, tx=${txTotal}, info=${infoTotal}, img=${imgTotal}, imgDay1=${imgDay1}`
  );
}

fs.writeFileSync(PLAN_OUT, finalPlan.map((o) => JSON.stringify(o)).join("\n") + "\n");

const byMonth = {};
for (const x of finalPlan.filter((a) => a.seoStatus === "vault")) {
  const ym = x.releaseAt.slice(0, 7);
  byMonth[ym] = (byMonth[ym] || 0) + 1;
}
console.log("✓ Built data/seo-plan.json:", {
  total: finalPlan.length,
  transactional: txTotal,
  informational: infoTotal,
  requiresImage: imgTotal,
  day1Active: day1Ordered.length,
  vaultScheduled: vaultOrdered.length,
  batches: Math.max(...finalPlan.map((x) => x.batch)),
  firstVaultDate: vaultOrdered.length ? finalPlan[320].releaseAt : null,
  lastVaultDate: finalPlan[finalPlan.length - 1].releaseAt,
  vaultByMonth: byMonth,
});
