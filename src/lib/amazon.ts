import { AMAZON_TAG_ES, AMAZON_TAG_US } from "./site";

export type AmazonStoreRegion = "ES" | "US";

export interface ProductRecommendation {
  name: string;
  badge?: string;
  asin?: string;
  asinES?: string;
  asinUS?: string;
  queryES?: string;
  queryUS?: string;
  query?: string;
  specs?: Record<string, string>;
  idealFor?: string;
  summary?: string;
  pros?: string[];
  cons?: string[];
}

export interface CuratedAmazonProduct extends ProductRecommendation {
  id: string;
  keywords: string[];
}

export const HOME_STAR_GIMBALS: ProductRecommendation[] = [
  {
    name: "DJI Osmo Mobile 7P (Kit Módulo Multifunción)",
    badge: "🏆 Referencia Global",
    queryES: "DJI Osmo Mobile 7P estabilizador smartphone",
    queryUS: "DJI Osmo Mobile 7P smartphone gimbal",
    specs: {
      Ejes: "3 ejes brushless",
      CargaMax: "300 g",
      Peso: "368 g",
      Bateria: "10 h",
      Seguimiento: "Módulo IA nativo + ActiveTrack 7.0",
    },
    idealFor:
      "Creadores iPhone y Android que quieren seguimiento facial nativo sin app, varilla extensible y trípode integrado",
    summary:
      "Integra módulo multifunción magnético con seguimiento IA en cámara nativa, luz LED regulable y receptor DJI Mic Mini integrado.",
    pros: [
      "Seguimiento nativo en cámara original, TikTok, Instagram o Zoom",
      "Abrazadera magnética rápida y varilla extensible de 215 mm",
      "Estabilización de 3 ejes muy limpia al caminar rápido",
    ],
    cons: [
      "Autonomía baja a 4–5 h con luz y módulo IA activos",
      "No soporta jaulas metálicas por encima de 300 g",
    ],
  },
  {
    name: "Insta360 Flow 2 Pro (Apple DockKit)",
    badge: "🍎 Top iPhone & 360°",
    queryES: "Insta360 Flow 2 Pro estabilizador smartphone",
    queryUS: "Insta360 Flow 2 Pro smartphone gimbal",
    specs: {
      Ejes: "3 ejes + paneo infinito 360°",
      CargaMax: "300 g",
      Peso: "357 g",
      Bateria: "10 h",
      Seguimiento: "Apple DockKit nativo + Deep Track 4.0",
    },
    idealFor:
      "Usuarios de iPhone, deportes en movimiento y creadores que graban en 360° sin tope de paneo",
    summary:
      "Gracias a Apple DockKit sigue sujetos directamente desde la app Cámara del iPhone, Blackmagic Camera o FaceTime con giro panorámico infinito de 360°.",
    pros: [
      "Paneo infinito de 360° sin chocarse con el brazo",
      "Espejo selfie integrado para encuadrar con la cámara trasera",
      "Plegado ultracompacto con trípode y palo selfie internos",
    ],
    cons: [
      "DockKit es exclusivo de iPhone (Android usa app Insta360)",
      "Botón rueda requiere breve curva de aprendizaje",
    ],
  },
  {
    name: "Zhiyun Smooth 5S AI Combo",
    badge: "🎬 Control Manual Pro",
    queryES: "Zhiyun Smooth 5S AI estabilizador movil",
    queryUS: "Zhiyun Smooth 5S AI smartphone gimbal",
    specs: {
      Ejes: "3 ejes ortogonales",
      CargaMax: "300 g",
      Peso: "625 g",
      Bateria: "26 h (standby) / 7 h",
      Seguimiento: "Sensor magnético IA + rueda enfoque/zoom",
    },
    idealFor:
      "Videógrafos móviles que exigen rueda de enfoque manual, luz de relleno potente y ergonomía robusta",
    summary:
      "Diseño de ejes ortogonales que amplía el rango de inclinación sin chocar con cámaras grandes, rueda lateral de enfoque/zoom y doble luz de relleno magnética.",
    pros: [
      "Rueda lateral precisa para enfoque y zoom progresivo",
      "Gran separación de brazos para teléfonos de 6.8 pulgadas",
      "Iluminación de relleno integrada en el eje de inclinación",
    ],
    cons: [
      "No se pliega para llevar en el bolsillo del pantalón",
      "Peso elevado en jornadas de más de dos horas",
    ],
  },
];

export const CURATED_AMAZON_CATALOG: CuratedAmazonProduct[] = [
  {
    ...HOME_STAR_GIMBALS[0],
    id: "dji-osmo-mobile-7p",
    keywords: ["dji", "osmo", "mobile", "7p", "om7", "gimbal", "estabilizador", "android", "iphone", "vlog"],
  },
  {
    id: "dji-osmo-mobile-6",
    name: "DJI Osmo Mobile 6 (Plegable + Varilla Extensible)",
    badge: "⚡ Clásico Plegable DJI",
    queryES: "DJI Osmo Mobile 6 estabilizador smartphone",
    queryUS: "DJI Osmo Mobile 6 smartphone gimbal",
    specs: {
      Ejes: "3 ejes brushless",
      CargaMax: "290 g",
      Peso: "309 g",
      Bateria: "6.4 h",
      Seguimiento: "ActiveTrack 6.0",
    },
    idealFor: "Viajes, vlogs rápidos y usuarios que buscan plegado instantáneo con varilla telescópica",
    summary:
      "Se enciende automáticamente al desplegarse, incorpora rueda lateral de zoom/enfoque y barra extensible de 215 mm.",
    keywords: ["dji", "osmo", "mobile", "6", "om6", "plegable", "viaje", "iphone", "gimbal"],
  },
  {
    ...HOME_STAR_GIMBALS[1],
    id: "insta360-flow-2-pro",
    keywords: ["insta360", "flow", "pro", "flow2", "dockkit", "iphone", "16", "15", "max", "360", "gimbal"],
  },
  {
    id: "hohem-isteady-m6-kit",
    name: "Hohem iSteady M6 Kit (Payload 400 g + Sensor IA)",
    badge: "💪 Mayor Payload 400 g",
    queryES: "Hohem iSteady M6 Kit estabilizador celular",
    queryUS: "Hohem iSteady M6 Kit smartphone gimbal",
    specs: {
      Ejes: "3 ejes alto torque",
      CargaMax: "400 g",
      Peso: "551 g",
      Bateria: "18 h",
      Seguimiento: "Sensor óptico IA magnético (sin app)",
    },
    idealFor: "iPhone Pro Max / Galaxy Ultra con funda gruesa, lentes externas o micrófono montado",
    summary:
      "Soporta hasta 400 g reales con pantalla OLED, luz CCT/RGB magnética y seguimiento facial autónomo por gestos.",
    keywords: ["hohem", "m6", "isteady", "payload", "400g", "pesado", "funda", "ultra", "pro", "max", "cine"],
  },
  {
    ...HOME_STAR_GIMBALS[2],
    id: "zhiyun-smooth-5s-ai",
    keywords: ["zhiyun", "smooth", "5s", "ai", "manual", "enfoque", "luz", "cine", "profesional", "gimbal"],
  },
  {
    id: "hohem-isteady-v3",
    name: "Hohem iSteady V3 (Plegable + Mando Desmontable + IA)",
    badge: "🧳 Compacto con IA",
    queryES: "Hohem iSteady V3 estabilizador plegable",
    queryUS: "Hohem iSteady V3 foldable gimbal",
    specs: {
      Ejes: "3 ejes plegable",
      CargaMax: "300 g",
      Peso: "420 g",
      Bateria: "13 h",
      Seguimiento: "Sensor IA magnético + control remoto",
    },
    idealFor: "Creadores solitarios, Android 4K60 en cámara nativa y vlogs de viaje",
    summary:
      "Combina varilla extensible de 205 mm, trípode integrado, seguimiento IA sin app y mando Bluetooth extraíble.",
    keywords: ["hohem", "v3", "compacto", "viaje", "android", "mando", "remoto", "solo", "tiktok", "reels"],
  },
  {
    id: "dji-osmo-mobile-se",
    name: "DJI Osmo Mobile SE",
    badge: "💶 Mejor Calidad-Precio",
    queryES: "DJI Osmo Mobile SE estabilizador",
    queryUS: "DJI Osmo Mobile SE smartphone gimbal",
    specs: {
      Ejes: "3 ejes plegable",
      CargaMax: "290 g",
      Peso: "352 g",
      Bateria: "8 h",
      Seguimiento: "ActiveTrack 6.0",
    },
    idealFor: "Principiantes y presupuestos ajustados que quieren motores DJI fiables",
    summary:
      "Conserva motores DJI de 3 ejes, pinza magnética y 8 h de batería en formato asequible.",
    keywords: ["barato", "economico", "calidad", "precio", "principiante", "dji", "se", "osmo"],
  },
  {
    id: "quad-lock-moto-amortiguador",
    name: "Quad Lock Soporte Moto + Amortiguador de Vibraciones OIS",
    badge: "🏍️ Protección OIS Moto",
    queryES: "Quad Lock soporte moto amortiguador vibraciones",
    queryUS: "Quad Lock motorcycle mount vibration dampener",
    specs: {
      Proteccion: "Elastómeros >90% vibraciones alta frecuencia",
      Montaje: "Manillar 22–32 mm",
      Uso: "Moto, scooter y bicicleta",
    },
    idealFor: "Motoristas y ciclistas que protegen el estabilizador óptico OIS del smartphone",
    summary:
      "Reduce más del 90% de las vibraciones de alta frecuencia del motor para evitar daños permanentes en la cámara.",
    keywords: ["moto", "motocicleta", "bici", "bicicleta", "soporte", "antivibracion", "ois", "quad", "lock"],
  },
  {
    id: "belkin-dockkit-stand-pro",
    name: "Belkin Auto-Tracking Stand Pro (Apple DockKit 360°)",
    badge: "🎯 Trípode IA Escritorio",
    queryES: "Belkin Auto-Tracking Stand Pro DockKit",
    queryUS: "Belkin Auto-Tracking Stand Pro DockKit",
    specs: {
      Giro: "360° horizontal + 90° inclinación",
      Carga: "MagSafe 15W integrado",
      Seguimiento: "Apple DockKit nativo",
    },
    idealFor: "Escritorio, cocina, clases online y grabaciones manos libres con iPhone",
    summary:
      "Base motorizada silenciosa con seguimiento facial 360° nativo en iPhone y carga inalámbrica MagSafe.",
    keywords: ["tripode", "escritorio", "cocina", "clases", "360", "dockkit", "belkin", "manos", "libres"],
  },
  {
    id: "dji-mic-mini",
    name: "DJI Mic Mini (Micrófono Inalámbrico Ultraligero 10 g)",
    badge: "🎙️ Audio Ultraligero",
    queryES: "DJI Mic Mini microfono inalambrico movil",
    queryUS: "DJI Mic Mini wireless microphone smartphone",
    specs: {
      PesoTx: "10 g",
      Alcance: "400 m",
      Autonomia: "Hasta 48 h con estuche",
    },
    idealFor: "Creadores que montan micrófono sobre gimbal sin sobrecargar el torque de los motores",
    summary:
      "Transmisor de apenas 10 gramos con cancelación de ruido en dos niveles y conexión directa a smartphones o DJI Osmo.",
    keywords: ["microfono", "audio", "sonido", "voz", "mic", "mini", "inalambrico", "entrevista"],
  },
];

export function detectUserAmazonRegion(): AmazonStoreRegion {
  if (typeof window === "undefined") return "US";
  try {
    const saved = window.localStorage.getItem("ce_amazon_region");
    if (saved === "ES" || saved === "US") return saved;
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || "";
    const lang = (navigator.language || "").toLowerCase();
    if (tz.startsWith("Europe/") || lang === "es-es") return "ES";
    return "US";
  } catch {
    return "US";
  }
}

export function saveUserAmazonRegion(region: AmazonStoreRegion) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem("ce_amazon_region", region);
  } catch {
    // ignore
  }
}

export function buildAmazonSearchUrl(
  product: Pick<ProductRecommendation, "name" | "query" | "queryES" | "queryUS">,
  region: AmazonStoreRegion
): string {
  const q =
    region === "ES"
      ? product.queryES || product.query || product.name
      : product.queryUS || product.query || product.name;
  const host = region === "ES" ? "https://www.amazon.es" : "https://www.amazon.com";
  const tag = region === "ES" ? AMAZON_TAG_ES : AMAZON_TAG_US;
  return `${host}/s?k=${encodeURIComponent(q)}&tag=${tag}`;
}
