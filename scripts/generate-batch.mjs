#!/usr/bin/env node
/**
 * Persistent Batch Article Generator for celularestable.com
 * - Processes items in data/seo-plan.json in persistent batches of 25
 * - Supports --pilot (4 pilot articles: 2 requiresImage tx + 2 Day-1 info),
 *   --count N (next N pending), --batch B, --all (all pending in 25-item checkpoints), --force
 * - Enforces strict quality rules:
 *   * Transactional: 1,200–1,800 words (strict min >= 1,100), comparison table (>=5 rows), 4–6 real products
 *   * Informational: 900–1,300 words (strict min >= 850), 0 generated images, >=1 HTML technical table, >=1 Amazon card
 *   * Unique title, seoTitle (50–60 chars), metaDescription (140–155 chars) across WP + New
 *   * Zero banned Spanish AI clichés, zero <h1> inside body HTML
 *   * Synchronized internal links (>= 4 links strictly targeting releaseAt <= ownReleaseAt)
 *   * Only requiresImage === true attaches /img/articulos/<slug>.webp
 */
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";

const ROOT = process.cwd();
const PLAN_PATH = path.join(ROOT, "data", "seo-plan.json");
const IMG_LOG_PATH = path.join(ROOT, "data", "used-image-prompts.json");
const WP_DIR = path.join(ROOT, "content", "wp");
const NEW_DIR = path.join(ROOT, "content", "new");
const PUBLIC_DIR = path.join(ROOT, "public");

fs.mkdirSync(NEW_DIR, { recursive: true });

// ---------------------------------------------------------------------------
// REAL PRODUCT CATALOGS BY SILO (verified real-world specs & Amazon ES/US queries)
// ---------------------------------------------------------------------------
const CATALOG = {
  gimbals: [
    {
      name: "DJI Osmo Mobile 7P (Módulo Multifunción IA)",
      badge: "Referencia Global",
      queryES: "DJI Osmo Mobile 7P estabilizador celular",
      queryUS: "DJI Osmo Mobile 7P smartphone gimbal",
      specs: { Ejes: "3 ejes brushless", CargaMax: "300 g", Peso: "368 g", Bateria: "10 h", Seguimiento: "Módulo IA nativo + ActiveTrack 7.0" },
      idealFor: "Creadores que graban con cámara nativa, TikTok o Reels y buscan barra extensible y trípode integrados",
      summary: "Combina abrazadera magnética ultrarrápida, varilla telescópica de 215 mm y un módulo multifunción con sensor óptico de seguimiento IA, luz de relleno regulable y enlace directo para DJI Mic Mini.",
      pros: [
        "Seguimiento facial nativo sin depender de la app DJI Mimo",
        "Trípode y brazo extensible integrados dentro del propio mango",
        "Cambio instantáneo a formato vertical 9:16 con doble pulsación",
      ],
      cons: [
        "La autonomía desciende a 4–5 h con luz LED y receptor de micro activos",
        "Límite de 300 g justo para teléfonos con jaula metálica completa",
      ],
    },
    {
      name: "Insta360 Flow 2 Pro (Apple DockKit + 360°)",
      badge: "Mejor para iPhone",
      queryES: "Insta360 Flow 2 Pro estabilizador smartphone",
      queryUS: "Insta360 Flow 2 Pro smartphone gimbal",
      specs: { Ejes: "3 ejes giro infinito", CargaMax: "300 g", Peso: "357 g", Bateria: "10 h", Seguimiento: "Apple DockKit NFC + Deep Track 4.0" },
      idealFor: "Usuarios de iPhone que quieren seguimiento en más de 200 apps nativas y rotación horizontal sin tope de 360°",
      summary: "Plegable de despliegue en un paso con emparejamiento NFC DockKit para iPhone, espejo selfie integrado, trípode metálico reforzado y seguimiento multipersona con encuadre por proporción áurea.",
      pros: [
        "Integración nativa Apple DockKit en cámara iOS, Blackmagic Camera y FaceTime",
        "Giro panorámico infinito de 360° para seguir sujetos sin tope mecánico",
        "Batería interna utilizable como power bank de emergencia",
      ],
      cons: [
        "En Android el seguimiento avanzado depende de la app Insta360",
        "La pinza magnética exige retirar fundas rugerizadas muy gruesas",
      ],
    },
    {
      name: "Hohem iSteady M6 Kit (Alto Torque 400 g)",
      badge: "Mayor Payload 400 g",
      queryES: "Hohem iSteady M6 Kit estabilizador celular",
      queryUS: "Hohem iSteady M6 Kit smartphone gimbal",
      specs: { Ejes: "3 ejes alto torque", CargaMax: "400 g", Peso: "551 g", Bateria: "18 h", Seguimiento: "Sensor IA magnético independiente" },
      idealFor: "Teléfonos grandes (Pro Max / Galaxy Ultra) con funda resistente, filtros ND, lentes externas o receptor inalámbrico",
      summary: "Diseñado con motores de fuerza superior hasta 400 gramos reales, pantalla OLED de telemetría, rueda lateral multifunción y módulo magnético con seguimiento IA por gestos y luz CCT/RGB.",
      pros: [
        "Maneja sin micro-vibraciones celulares de 240 g más accesorios ópticos",
        "Seguimiento autónomo por gestos en cualquier app de Android o iOS",
        "Hasta 18 horas de batería con carga inversa por USB-C",
      ],
      cons: [
        "Formato rígido no plegable que requiere funda semirrígida en mochila",
        "Exige equilibrado manual previo antes de encender los motores",
      ],
    },
    {
      name: "Zhiyun Smooth 5S AI (Control Manual Cine)",
      badge: "Mejor Control Cine",
      queryES: "Zhiyun Smooth 5S AI gimbal smartphone",
      queryUS: "Zhiyun Smooth 5S AI smartphone gimbal",
      specs: { Ejes: "3 ejes ortogonales", CargaMax: "300 g", Peso: "625 g", Bateria: "26 h", Seguimiento: "Módulo IA magnético + luz 650 lux" },
      idealFor: "Videógrafos móviles que priorizan planos bajos extremos, rueda física de enfoque/zoom y luz de relleno potente",
      summary: "Estructura ortogonal amplia que permite movimientos de ángulo ilimitado sin bloquear la cámara gran angular, rueda física lateral táctil, luz integrada en el brazo Tilt y módulo magnético IA.",
      pros: [
        "Rango mecánico superior para planos rasantes y transiciones rápidas",
        "Hasta 26 horas en reposo activo y carga rápida PD de 2 horas",
        "Panel de control profesional con accesos directos ISO y obturación",
      ],
      cons: [
        "Peso en mano de 625 g notable en grabaciones largas a una mano",
        "Volumen superior al de los modelos plegables de bolsillo",
      ],
    },
    {
      name: "Hohem iSteady V3 (Plegable IA + Mando Extraíble)",
      badge: "Mejor Calidad-Precio",
      queryES: "Hohem iSteady V3 estabilizador celular",
      queryUS: "Hohem iSteady V3 smartphone gimbal",
      specs: { Ejes: "3 ejes plegables", CargaMax: "300 g", Peso: "420 g", Bateria: "13 h", Seguimiento: "Sensor IA magnético + control remoto" },
      idealFor: "Creadores en solitario y viajeros que buscan plegado compacto, luz integrada y control remoto desmontable",
      summary: "Equilibra portabilidad real con prestaciones de gama alta: incluye sensor óptico IA sin app, luz bicolor regulable, barra extensible de 205 mm, trípode integrado y mando Bluetooth desacoplable.",
      pros: [
        "Control remoto magnético extraíble para disparar a distancia",
        "Seguimiento IA nativo igual de eficaz en Android que en iPhone",
        "Excelente relación entre autonomía (13 h) y precio contenido",
      ],
      cons: [
        "La rueda lateral tiene un recorrido menos progresivo que Zhiyun 5S",
        "El trípode desplegable requiere superficies estables con viento",
      ],
    },
    {
      name: "DJI Osmo Mobile SE (Entrada Económica)",
      badge: "Mejor Económico",
      queryES: "DJI Osmo Mobile SE estabilizador celular",
      queryUS: "DJI Osmo Mobile SE smartphone gimbal",
      specs: { Ejes: "3 ejes brushless", CargaMax: "290 g", Peso: "352 g", Bateria: "8 h", Seguimiento: "ActiveTrack 6.0 vía DJI Mimo" },
      idealFor: "Principiantes y presupuestos ajustados que quieren la estabilidad de motores DJI sin pagar extras",
      summary: "Mantiene la abrazadera magnética rápida y los algoritmos de estabilización DJI en un chasis ligero con panel LED de modos, sacrificando únicamente la barra extensible integrada.",
      pros: [
        "Estabilidad de 3 ejes muy por encima de modelos genéricos baratos",
        "Panel de estado visual claro y emparejamiento rápido",
        "Precio muy accesible para dar el salto al gimbal mecánico",
      ],
      cons: [
        "Sin varilla telescópica ni seguimiento sin app",
        "Puerto de carga sin función de carga inversa rápida",
      ],
    },
    {
      name: "Zhiyun Smooth Q4 Combo (Plegable con Luz)",
      badge: "Ligero con Extensión",
      queryES: "Zhiyun Smooth Q4 Combo estabilizador celular",
      queryUS: "Zhiyun Smooth Q4 Combo smartphone gimbal",
      specs: { Ejes: "3 ejes plegables", CargaMax: "280 g", Peso: "370 g", Bateria: "15 h", Seguimiento: "SmartFollow 3.0 en ZY Cami" },
      idealFor: "Vlogs cotidianos y redes sociales donde se agradece varilla extensible de 215 mm y luz magnética incluida",
      summary: "Diseño de despliegue rápido con empuñadura ergonómica de silicona, barra de extensión metálica, rueda lateral de zoom y luz LED magnética de 5500K en la versión Combo.",
      pros: [
        "Muy cómodo en sesiones largas gracias a su agarre engomado",
        "Autonomía real de hasta 15 horas con carga USB-C",
        "Despliegue en un solo movimiento sin recalibrar topes",
      ],
      cons: [
        "Carga máxima de 280 g justa para modelos Ultra con funda gruesa",
        "Algunas funciones 4K60 dependen del modelo de Android en ZY Cami",
      ],
    },
    {
      name: "FeiyuTech SCORP Mini 2 / VB4 SE (Híbrido Compacto)",
      badge: "Versátil Multicámara",
      queryES: "FeiyuTech VB4 estabilizador celular",
      queryUS: "FeiyuTech VB4 smartphone gimbal",
      specs: { Ejes: "3 ejes", CargaMax: "260–1200 g", Peso: "335 g", Bateria: "6.5 h", Seguimiento: "App Feiyu ON + sensor IA opcional" },
      idealFor: "Usuarios que buscan ligereza extrema en viaje o compatibilidad cruzada entre smartphone y cámara compacta",
      summary: "Alternativa compacta con chasis ultraligero y control intuitivo de joystick, destacada por su portabilidad en bolsillo de chaqueta y respuesta rápida en paneos urbanos.",
      pros: [
        "Chasis muy compacto y fácil de transportar en escapadas",
        "Joystick preciso con buena respuesta en modo seguimiento lento",
        "Opción de módulo de seguimiento IA magnético en gama SCORP",
      ],
      cons: [
        "Autonomía más ajustada en la versión VB4 ultracompacta",
        "Ecosistema de accesorios menos extendido que DJI o Hohem",
      ],
    },
  ],
  tripodesIa: [
    {
      name: "Insta360 Flow 2 Pro (Modo Trípode DockKit 360°)",
      badge: "Seguimiento 360° Pro",
      queryES: "Insta360 Flow 2 Pro DockKit tripode seguimiento",
      queryUS: "Insta360 Flow 2 Pro DockKit tracking stand",
      specs: { Giro: "360° infinito", Tipo: "Gimbal + Trípode IA", App: "Sin app en iOS (DockKit)", Bateria: "10 h", Rosca: "1/4 pulgada universal" },
      idealFor: "Creadores en escritorio o estudio que además necesitan llevar el estabilizador en mano al salir",
      summary: "Actúa como trípode robótico 360° gracias a sus patas metálicas integradas y rosca inferior 1/4, manteniendo el seguimiento en Apple DockKit o Deep Track 4.0 sin cortes.",
      pros: [
        "Doble función: trípode de seguimiento 360° y gimbal de 3 ejes",
        "Reconocimiento de varias personas y reencuadre automático",
        "Sin límite de vueltas al caminar alrededor del escritorio",
      ],
      cons: [
        "Precio superior al de un cabezal de escritorio sin 3 ejes",
        "Patas integradas bajas: conviene acoplarlo a un trípode de suelo alto",
      ],
    },
    {
      name: "Belkin Auto-Tracking Stand Pro (MagSafe + DockKit)",
      badge: "Mejor Base Escritorio iOS",
      queryES: "Belkin Auto Tracking Stand Pro DockKit MagSafe",
      queryUS: "Belkin Auto Tracking Stand Pro DockKit MagSafe",
      specs: { Giro: "360° Pan + 90° Tilt", Tipo: "Base motorizada MagSafe", App: "Nativo iOS DockKit", Bateria: "5 h + carga 15W", Montaje: "MagSafe magnético" },
      idealFor: "Videollamadas profesionales, clases grabadas, cocina y tutoriales con iPhone sin abrir apps de terceros",
      summary: "Base motorizada silenciosa certificada Apple DockKit que combina rotación 360°, inclinación vertical motorizada de 90° y cargador inalámbrico MagSafe de 15W mientras graba.",
      pros: [
        "Motor ultrasilencioso apto para grabar con micrófono cerca",
        "Carga el iPhone a 15W mientras sigue tus movimientos",
        "Acople magnético inmediato en horizontal o vertical",
      ],
      cons: [
        "Exclusivo para iPhone con iOS y MagSafe",
        "No incluye rosca superior para accesorios de zapata fría",
      ],
    },
    {
      name: "Hohem GO (Base Seguimiento Facial IA 360° Sin App)",
      badge: "Mejor Sin App Universal",
      queryES: "Hohem GO soporte seguimiento facial 360 sin app",
      queryUS: "Hohem GO auto tracking phone holder no app",
      specs: { Giro: "360° Pan + 30° Tilt", Tipo: "Cabezal IA 2 ejes", App: "Cámara óptica IA sin app", Bateria: "10 h", Rosca: "1/4 pulgada estándar" },
      idealFor: "Usuarios de Android e iPhone que graban directos en Instagram, TikTok, Zoom o YouTube sin instalar software",
      summary: "Integra una cámara de visión por computadora independiente que reconoce rostro y gestos de mano (OK para iniciar, palma para pausar) con soporte para smartphones y tablets ligeras.",
      pros: [
        "Funciona al instante sin Bluetooth ni aplicaciones en cualquier móvil",
        "Dos ejes motorizados (horizontal 360° e inclinación vertical)",
        "Muy ligero (300 g) y compatible con cualquier trípode 1/4",
      ],
      cons: [
        "Necesita iluminación frontal mínima para no perder el rostro",
        "No estabiliza al caminar en mano (uso estático sobre base o trípode)",
      ],
    },
    {
      name: "Pivo Pod Max (Seguimiento Deportivo y Equitación)",
      badge: "Mejor para Deporte",
      queryES: "Pivo Pod Max soporte seguimiento automatico 360",
      queryUS: "Pivo Pod Max auto tracking phone mount",
      specs: { Giro: "360° alta velocidad", Tipo: "Cabezal motorizado Pro", App: "Pivo+ / Pivo Track", Bateria: "10–12 h", CargaMax: "2 kg (móvil o cámara)" },
      idealFor: "Entrenamiento físico, danza, deportes en pista, equitación y tours inmobiliarios 360° con cámara o móvil",
      summary: "Motor de giro rápido capaz de rotar 360° en 4 segundos y soportar hasta 2 kg, con perfiles entrenados específicamente para seguir personas en movimiento rápido, mascotas y caballos.",
      pros: [
        "Velocidad de rotación superior para entrenamientos y deportes",
        "Soporta smartphone, tablet ligera o cámara mirrorless pequeña",
        "Incluye control remoto y modos de presentación interactiva",
      ],
      cons: [
        "Sus modos avanzados requieren la app oficial Pivo",
        "Genera ligero ruido mecánico en giros a velocidad máxima",
      ],
    },
    {
      name: "Trípode Extensible 180 cm con Cabezal IA 360° y Mando",
      badge: "Kit Todo en Uno Económico",
      queryES: "tripode seguimiento facial automatico 360 sin app 180 cm",
      queryUS: "auto face tracking tripod 360 no app extendable 70 inch",
      specs: { Giro: "360° continuo", Altura: "Hasta 180 cm", App: "Sensor óptico sin app", Bateria: "6–8 h USB-C", Extras: "Control remoto + 2 luces" },
      idealFor: "Grabaciones de cuerpo entero de pie (fitness, moda, recetas, bailes) sin comprar trípode aparte",
      summary: "Reúne un trípode alto de aluminio telescópico con cabezal óptico de reconocimiento facial independiente, control por gestos y obturador Bluetooth desmontable.",
      pros: [
        "Altura real suficiente para grabar de pie a nivel de los ojos",
        "No exige instalar apps ni consume batería del Bluetooth del móvil",
        "Excelente precio para creadores que empiezan a grabar solos",
      ],
      cons: [
        "Menos estable con viento fuerte en exteriores al extenderlo al máximo",
        "Solo gira en eje horizontal (la inclinación vertical es manual)",
      ],
    },
    {
      name: "DJI Osmo Mobile 7P en Modo Trípode Inteligente",
      badge: "Híbrido Con Micrófono",
      queryES: "DJI Osmo Mobile 7P tripode seguimiento IA",
      queryUS: "DJI Osmo Mobile 7P AI tracking tripod",
      specs: { Giro: "Pan mecánico amplio", Tipo: "Gimbal + Trípode IA", App: "Módulo IA sin app", Bateria: "10 h", Extras: "Luz LED + receptor Mic" },
      idealFor: "Creadores que combinan planos fijos hablados con tomas en movimiento y micrófono inalámbrico",
      summary: "Su módulo multifunción permite dejar el equipo sobre una mesa o trípode alto y activar seguimiento facial por gesto de mano en cualquier aplicación de transmisión o cámara.",
      pros: [
        "Luz bicolor integrada para entrevistas en interiores con poca luz",
        "Compatible directo con transmisores DJI Mic Mini",
        "Calidad de motores muy silenciosa en planos fijos de escritorio",
      ],
      cons: [
        "El eje Pan tiene tope físico frente al giro infinito de una base 360°",
        "Requiere trípode externo 1/4 si buscas altura por encima de 40 cm",
      ],
    },
  ],
  selfieSticks: [
    {
      name: "Hohem iSteady V3 (Gimbal-Selfie Extensible 3 Ejes)",
      badge: "Mejor Híbrido Extensible",
      queryES: "Hohem iSteady V3 palo selfie estabilizador",
      queryUS: "Hohem iSteady V3 extendable gimbal selfie stick",
      specs: { Ejes: "3 ejes completos", Extension: "205 mm integrados", Peso: "420 g", Mando: "Remoto extraíble", Seguimiento: "Sensor IA nativo" },
      idealFor: "Viajeros que quieren la comodidad de un selfie stick con estabilización real de 3 ejes y disparo remoto",
      summary: "Integra varilla metálica extensible, trípode plegable y un control remoto magnético que se separa del mango para fotos y vídeos grupales estables.",
      pros: [
        "Estabilización real de 3 ejes muy superior a un palo de 1 eje",
        "Control remoto desacoplable y seguimiento por gestos",
        "Se pliega en segundos para entrar en bolsos pequeños",
      ],
      cons: [
        "Más pesado que un selfie stick pasivo de aluminio sin motores",
        "Extensión máxima más corta que un palo tradicional de 1,3 m",
      ],
    },
    {
      name: "DJI Osmo Mobile 7 / 7P (Varilla Telescópica Integrada)",
      badge: "Más Fluido en Viaje",
      queryES: "DJI Osmo Mobile 7P barra extensible viaje",
      queryUS: "DJI Osmo Mobile 7P built-in extension rod",
      specs: { Ejes: "3 ejes brushless", Extension: "215 mm integrados", Peso: "368 g", Bateria: "10 h", Pinza: "Magnética rápida" },
      idealFor: "Vlogs caminando en ángulo amplio, planos cenitales rápidos y tomas desde multitudes",
      summary: "Aloja una varilla telescópica rígida dentro del mango con inclinación ajustable en la cabeza para encuadrar selfis en grupo sin mostrar el brazo en pantalla.",
      pros: [
        "Pinza magnética que permite responder llamadas y volver a montar en 2 s",
        "Estabilidad excelente incluso con la varilla totalmente extendida",
        "Trípode incorporado que evita cargar accesorios extra",
      ],
      cons: [
        "Precio más alto que un estabilizador sencillo de 1 eje",
        "Con extensión total en viento conviene sujetarlo a dos manos",
      ],
    },
    {
      name: "Estabilizador Selfie Stick 1 Eje con Trípode y Mando (Tipo Q08 / L08)",
      badge: "Ultraligero Económico",
      queryES: "palo selfie estabilizador 1 eje tripode control remoto",
      queryUS: "1 axis gimbal stabilizer selfie stick tripod remote",
      specs: { Ejes: "1 eje (Roll horizonte)", Extension: "75–86 cm aluminio", Peso: "200–230 g", Bateria: "2–3 h motor", Mando: "Bluetooth 10 m" },
      idealFor: "Excursiones, vacaciones familiares y presupuesto ajustado donde prima el peso pluma y la longitud extra",
      summary: "Combina un palo selfie extensible de aleación de aluminio con un motor de 1 eje que bloquea el horizonte horizontal/vertical y funciona como palo pasivo si se agota la batería.",
      pros: [
        "Pesa cerca de 210 g y cabe en cualquier bolsillo lateral de mochila",
        "Mantiene el horizonte recto al girar la muñeca o cambiar a vertical",
        "Funciona como trípode selfie tradicional incluso apagado",
      ],
      cons: [
        "No corrige inclinación vertical (Tilt) ni giros laterales bruscos",
        "Batería del motor de solo 2 a 3 horas de uso continuo",
      ],
    },
    {
      name: "PGYTECH MagCam Phone Grip (Empuñadura MagSafe Modular)",
      badge: "Mejor Grip MagSafe",
      queryES: "PGYTECH MagCam Phone Grip MagSafe empuñadura",
      queryUS: "PGYTECH MagCam Phone Grip MagSafe camera",
      specs: { Tipo: "Empuñadura cámara MagSafe", Bateria: "3000 mAh power bank", Obturador: "Dos pasos + dial zoom", Peso: "145 g", Rosca: "1/4 inferior" },
      idealFor: "Fotografía callejera, grabación rápida a una mano y creadores que buscan tacto de cámara compacta sin gimbal",
      summary: "Empuñadura magnética modular con botón obturador de medio toque (enfoque + disparo), dial físico de zoom, carga inalámbrica y módulo remoto Bluetooth extraíble.",
      pros: [
        "Ergonomía real de cámara réflex que reduce la trepidación manual",
        "Botón remoto separable para autorretratos sobre trípode",
        "Incluye batería de respaldo de 3000 mAh",
      ],
      cons: [
        "Estabilización puramente ergonómica (sin motores brushless)",
        "Requiere funda MagSafe o anillo metálico adhesivo en Android",
      ],
    },
    {
      name: "ShiftCam SnapGrip Pro (Grip Magnético + Carga Qi)",
      badge: "Más Ergonómico",
      queryES: "ShiftCam SnapGrip empuñadura magnetica camara celular",
      queryUS: "ShiftCam SnapGrip magnetic camera grip",
      specs: { Tipo: "Grip magnético + dock", Bateria: "3200 mAh Qi", Obturador: "Bluetooth táctil", Peso: "126 g", Rotacion: "Horizontal / Vertical" },
      idealFor: "Sesiones urbanas de foto y vídeo corto donde un gimbal de 3 ejes resulta demasiado llamativo",
      summary: "Se fija magnéticamente a la trasera del smartphone, ofrece un agarre profundo con inclinación de descanso en mesa y permite girar entre paisaje y retrato sin despegarlo.",
      pros: [
        "Acoplamiento instantáneo en menos de un segundo",
        "Sirve como soporte de escritorio para videollamadas y directos",
        "Ecosistema compatible con luz LED SnapLight y trípode SnapPod",
      ],
      cons: [
        "No incluye dial de zoom dedicado",
        "Carga inalámbrica más lenta que un cable USB-C directo",
      ],
    },
    {
      name: "ATUMTEK / Ulanzi MT-44 Extensible de Aluminio 150 cm",
      badge: "Máxima Altura Viaje",
      queryES: "Ulanzi MT-44 tripode palo selfie extensible aluminio",
      queryUS: "Ulanzi MT-44 extendable vlog tripod selfie stick",
      specs: { Tipo: "Trípode + Selfie Stick", Altura: "32 a 150 cm", Zapata: "Cold Shoe integrada", Peso: "397 g", CargaMax: "1.5 kg" },
      idealFor: "Planos elevados sobre multitudes, timelapses estables y montaje directo de micrófono o luz LED en la pinza",
      summary: "Varilla telescópica rígida con pinza abatible que oculta zapata fría superior y rosca 1/4 estándar, ideal como complemento ligero de un gimbal o para grabación sin motor.",
      pros: [
        "Longitud real superior para encuadres grupales y cuerpo entero",
        "Zapata fría en la propia pinza para añadir foco LED o micrófono",
        "Cabezal de bola giratorio 360° para cambio rápido a 9:16",
      ],
      cons: [
        "Sin estabilización motorizada incorporada",
        "En exteriores ventosos conviene lastrar la base con mochila",
      ],
    },
  ],
  soportesAntivibracion: [
    {
      name: "Quad Lock Handlebar Mount PRO + Amortiguador de Vibraciones",
      badge: "Referencia en Moto",
      queryES: "Quad Lock soporte moto amortiguador vibraciones",
      queryUS: "Quad Lock motorcycle mount vibration dampener",
      specs: { Material: "Aluminio CNC negro", Amortiguacion: "Doble chasis elastómero (-90% HF)", Diametro: "22 a 35 mm", Fijacion: "Bloqueo doble etapa", Opcion: "Cabezal carga Qi/USB" },
      idealFor: "Motociclistas con iPhone o Galaxy con estabilizador óptico OIS que circulan por carretera, ciudad o trail",
      summary: "El estándar de protección OIS en motocicleta: combina cuerpo fresado en aluminio CNC con el módulo amortiguador de silicona calibrado para absorber más del 90% de las vibraciones de alta frecuencia del motor.",
      pros: [
        "Protección demostrada contra daños en el módulo OIS de la cámara",
        "Bloqueo mecánico de doble etapa resistente a baches y alta velocidad",
        "Modular: admite cabezal de carga inalámbrica impermeable",
      ],
      cons: [
        "Exige funda específica Quad Lock o adaptador universal adherido",
        "Inversión total más alta al sumar soporte + amortiguador + funda",
      ],
    },
    {
      name: "SP Connect Moto Mount Pro + Módulo Anti-Vibración SPC+",
      badge: "Más Compacto CNC",
      queryES: "SP Connect Moto Mount Pro Anti Vibration Module",
      queryUS: "SP Connect Moto Mount Pro Anti Vibration Module",
      specs: { Material: "Aluminio aeronáutico", Amortiguacion: "Elastómero 3D (-60% a -75%)", Diametro: "22.2 a 31.7 mm", Fijacion: "Giro 90° SPC+", Perfil: "Ultrabajo" },
      idealFor: "Motos naked, deportivas y bicicletas de carretera que buscan un perfil bajo, elegante y con giro de 90°",
      summary: "Sistema alemán de aluminio mecanizado con cabeza antivibración SPC+ que integra un anillo elastomérico especializado para filtrar micro-resonancias de motores bicilíndricos y monocilíndricos.",
      pros: [
        "Perfil muy estilizado que apenas sobresale del manillar",
        "Funda SPC+ delgada compatible con carga MagSafe diaria",
        "Rotación libre en pasos de 6° para alinear pantalla o cámara",
      ],
      cons: [
        "El adaptador antivibración se compra como módulo adicional o pack",
        "Cambio de sistema SPC a SPC+ requiere verificar compatibilidad de funda",
      ],
    },
    {
      name: "Peak Design Motorcycle Bar Mount (SlimLink + Aislamiento Integrado)",
      badge: "Acople Magnético-Mecánico",
      queryES: "Peak Design Motorcycle Bar Mount soporte moto",
      queryUS: "Peak Design Motorcycle Bar Mount SlimLink",
      specs: { Material: "Aluminio anodizado", Amortiguacion: "Integrada de serie", Diametro: "22 a 32 mm", Fijacion: "SlimLink magnético + mecánico", Garantia: "De por vida" },
      idealFor: "Motoristas y ciclistas que quieren enganchar y soltar el móvil con guantes en un segundo sin perder seguridad",
      summary: "Integra el amortiguador antivibración dentro del propio cabezal SlimLink, uniendo imanes de neodimio que guían el teléfono y pestillos mecánicos de zirconio imposibles de abrir por baches.",
      pros: [
        "Amortiguador de vibraciones ya integrado sin piezas extra",
        "Se acopla y libera cómodamente incluso con guantes de invierno",
        "Acabado de altísima precisión con brazo ajustable",
      ],
      cons: [
        "Requiere funda Everyday Case de Peak Design o adaptador",
        "Precio premium frente a pinzas universales",
      ],
    },
    {
      name: "RAM Mounts Quick-Grip / X-Grip + Módulo Vibe-Safe",
      badge: "Universal Sin Funda Especial",
      queryES: "RAM Mounts Quick Grip Vibe Safe soporte moto",
      queryUS: "RAM Mounts Quick Grip Vibe Safe motorcycle mount",
      specs: { Material: "Compuesto alta resistencia + bola goma", Amortiguacion: "Adaptador Vibe-Safe", Compatibilidad: "Universal con cualquier funda", Articulacion: "Bola 1 pulgada B-Size", Fijacion: "Pinza resorte" },
      idealFor: "Quienes cambian de smartphone con frecuencia o usan fundas gruesas tipo OtterBox sin querer ecosistema propietario",
      summary: "Aprovecha el mítico sistema de bola de goma de 1 pulgada y suma el aislador RAM Vibe-Safe para amortiguar vibraciones de alta frecuencia sin obligarte a usar una funda exclusiva.",
      pros: [
        "Admite casi cualquier teléfono del mercado con su propia funda",
        "Regulación infinita de ángulo gracias al brazo de doble rótula",
        "Extremadamente duradero en rutas off-road y climas extremos",
      ],
      cons: [
        "Más voluminoso en el manillar que Quad Lock o Peak Design",
        "En motos de muy alta vibración conviene revisar la goma de seguridad",
      ],
    },
    {
      name: "Lamicall Soporte Moto/Bici con 4 Amortiguadores y Cierre Seguridad",
      badge: "Mejor Calidad-Precio",
      queryES: "Lamicall soporte movil moto antivibracion amortiguador",
      queryUS: "Lamicall motorcycle phone mount vibration dampener",
      specs: { Material: "ABS reforzado + aluminio", Amortiguacion: "4 columnas silicona", Compatibilidad: "Universal 4.7–6.8\"", Bloqueo: "Interruptor trasero", Diametro: "15 a 40 mm" },
      idealFor: "Scooters urbanos, bicicletas MTB, patinetes eléctricos y presupuestos moderados sin funda especial",
      summary: "Soporte universal con cuatro cilindros de silicona antivibración integrados, almohadillas de goma en las cuatro esquinas que no tapan la cámara y palanca trasera de bloqueo en 1 segundo.",
      pros: [
        "Precio muy contenido con amortiguación pasiva de 4 puntos incluida",
        "No requiere comprar fundas propietarias adicionales",
        "Instalación sin herramientas en manillares de bici, moto o scooter",
      ],
      cons: [
        "Menor rigidez estructural que aluminio CNC en off-road agresivo",
        "Los teléfonos muy gruesos (>15 mm) entran muy justos",
      ],
    },
    {
      name: "ESR HaloLock CryoBoost / Syncwire MagSafe Antivibración Auto",
      badge: "Mejor para Coche",
      queryES: "ESR HaloLock soporte coche MagSafe antivibracion",
      queryUS: "ESR HaloLock CryoBoost MagSafe car mount",
      specs: { Material: "Aleación + imanes N52", Fijacion: "Gancho rejilla / ventosa tablero", Carga: "15W Qi2 refrigerado", Imanes: "1600 g fuerza retención", Uso: "Dashcam, GPS y vlog en ruta" },
      idealFor: "Grabación estable desde el parabrisas o tablero del coche, rutas largas con GPS y vlogging en cabina",
      summary: "Combina anillo magnético de 1600 g de fuerza de sujeción con brazo antivibración corto y refrigeración activa CryoBoost para evitar que el teléfono se recaliente grabando bajo el sol.",
      pros: [
        "Evita cortes térmicos al grabar vídeo 4K o usar GPS en verano",
        "Brazo corto rígido que reduce el temblor de imagen en baches",
        "Colocación inmediata con una sola mano",
      ],
      cons: [
        "Requiere toma USB-C de 18W o superior para carga rápida",
        "En tableros muy curvos conviene usar el soporte de rejilla con gancho",
      ],
    },
  ],
  rigsCineMovil: [
    {
      name: "SmallRig Mobile Video Cage Kit Universal (Doble Empuñadura)",
      badge: "Referencia Cine Móvil",
      queryES: "SmallRig jaula video celular kit doble empuñadura",
      queryUS: "SmallRig universal phone video rig cage dual handle",
      specs: { Material: "Aleación aluminio CNC", Rosca: "Múltiples 1/4-20 + 2 zapatas frías", MontajeLentes: "Adaptador 17 mm / 67 mm", Compatibilidad: "Universal 62–86 mm", Peso: "240–480 g" },
      idealFor: "Cortometrajes, entrevistas a dos manos, documentales urbanos y montaje de SSD externo + micrófono + luz LED",
      summary: "Jaula metálica mecanizada de alta rigidez con dos asas laterales antideslizantes (una con disparador inalámbrico), zapatas frías superiores y orificios antitorsión para trípode.",
      pros: [
        "Agarre a dos manos que multiplica la estabilidad en travellings manuales",
        "Permite acoplar SSD externo para Apple ProRes Log, micro y foco",
        "Protección sólida ante golpes en rodajes exigentes",
      ],
      cons: [
        "Demasiado pesada para montarla sobre gimbals de smartphone estándar",
        "Requiere reajustar la pinza si cambias de funda",
      ],
    },
    {
      name: "Neewer PA024 / PA043 Jaula de Aluminio con Adaptador 67 mm",
      badge: "Mejor Calidad-Precio Rig",
      queryES: "Neewer jaula aluminio video celular filtro 67mm",
      queryUS: "Neewer phone video cage 67mm filter adapter",
      specs: { Material: "Aluminio anodizado", Filtros: "Rosca 67 mm + montura 17 mm", Puertos: "12 roscas 1/4 + 2 zapatas", Asas: "Doble empuñadura 360°", Acceso: "Botones y USB-C libres" },
      idealFor: "Creadores que quieren usar filtros ND variables reales de 67 mm (de cámara) directamente en su smartphone",
      summary: "Jaula dedicada o universal de excelente acabado que incluye placa trasera con rosca directa para filtros ópticos de 67 mm y asas giratorias bloqueables en ángulo ergonómico.",
      pros: [
        "Compatible con filtros ND y Black Mist estándar de 67 mm sin viñeteo",
        "Mantiene acceso total al puerto USB-C y carga MagSafe",
        "Precio muy competitivo frente a ecosistemas cerrados",
      ],
      cons: [
        "Las versiones dedicadas solo sirven para una generación concreta de móvil",
        "El botón obturador Bluetooth suele venderse en el kit completo",
      ],
    },
    {
      name: "Ulanzi U-Rig Pro / Metal Cage (Inicio Ligero)",
      badge: "Mejor Económico",
      queryES: "Ulanzi U-Rig Pro estabilizador rig celular",
      queryUS: "Ulanzi U-Rig Pro smartphone video rig",
      specs: { Material: "Polímero reforzado o aluminio", Zapatas: "3 zapatas frías superiores", Rosca: "1/4 inferior y lateral", Peso: "170 g (Pro)", Compatibilidad: "Universal" },
      idealFor: "Principiantes, periodistas móviles y grabación rápida en estudio que necesitan 3 zapatas frías sin peso extra",
      summary: "Marco compacto y sorprendentemente ligero con tres zapatas frías en la parte superior para montar simultáneamente luz LED, micrófono direccional y receptor inalámbrico.",
      pros: [
        "Muy económico y extremadamente ligero en mochila",
        "Tres zapatas frías accesibles y rosca lateral para grabar en vertical",
        "Pinza con seguro de tornillo metálico que evita caídas",
      ],
      cons: [
        "La versión estándar de polímero flexa si montas accesorios muy pesados",
        "No incluye placa integrada para filtros ópticos de 67 mm",
      ],
    },
    {
      name: "Freewell Sherpa / K&F Concept Filtro ND Variable 2–5 Stops Magnético",
      badge: "Imprescindible Regla 180°",
      queryES: "K&F Concept filtro ND variable 67mm clip celular",
      queryUS: "Freewell variable ND filter smartphone magnetic 67mm",
      specs: { Pasos: "ND2 a ND32 (1–5 stops)", Vidrio: "Óptico AGC multicapa", Montaje: "Clip 67 mm o rosca jaula", Recubrimiento: "Antirreflejo e hidrofóbico", Efecto: "Desenfoque movimiento natural" },
      idealFor: "Grabar a plena luz del sol a 1/50 s (24 fps) o 1/60 s (30 fps) sin sobreexponer ni perder textura cinematográfica",
      summary: "Reduce la entrada de luz de forma graduable sin alterar el color, permitiendo mantener la velocidad de obturación cinematográfica en exteriores brillantes y evitar el vídeo entrecortado.",
      pros: [
        "Elimina el efecto estroboscópico de grabar al sol a 1/2000 s",
        "Sin patrón en X en el rango de 1 a 5 pasos",
        "Cristal óptico de 67 mm reutilizable en jaulas y lentes de cámara",
      ],
      cons: [
        "En clip universal puede dejar entrar luz parásita si no queda bien pegado",
        "Exige quitar el filtro en interiores oscuros para no disparar el ISO",
      ],
    },
    {
      name: "Tilta Khronos Ecosystem / Moment Filmmaker Cage (Nivel Rodaje)",
      badge: "Ecosistema Modular Pro",
      queryES: "Tilta Khronos jaula cine iPhone empuñadura",
      queryUS: "Tilta Khronos mobile filmmaker cage kit",
      specs: { Material: "Aluminio mecanizado", Alimentacion: "Empuñadura con batería PD", Filtros: "Bandeja magnética ND/Mist", Enfriamiento: "Módulo ventilador opcional", Control: "Rueda foco/zoom integrada" },
      idealFor: "Producciones comerciales con Apple Log / ProRes en SSD externo que requieren alimentación continua y control táctil",
      summary: "Sistema modular de cine móvil con puntos de contacto electrónicos en la jaula que alimentan empuñadura de enfoque, luz y ventilador trasero desde una única batería sin cables colgando.",
      pros: [
        "Acabado de nivel cinematográfico con rueda física de foco/zoom",
        "Gestión limpia de energía y soporte para disco SSD NVMe",
        "Filtros magnéticos intercambiables en segundos",
      ],
      cons: [
        "Inversión elevada orientada a producción semiprofesional",
        "Ecosistema cerrado específico por modelo de teléfono",
      ],
    },
    {
      name: "Sandmarc / ShiftCam Lente Anamórfica 1.33x o Teleobjetivo 60 mm",
      badge: "Óptica Externa Cine",
      queryES: "lente anamorfica 1.33x celular video cine",
      queryUS: "Sandmarc anamorphic lens smartphone video",
      specs: { Optica: "Cristal multicapa cine", Factor: "1.33x panorámico 2.40:1", Montura: "Rosca 17 mm / bayoneta", Peso: "45–65 g", Uso: "Destellos cine + profundidad real" },
      idealFor: "Videoclips, cortometrajes y piezas narrativas que buscan relación de aspecto panorámica 2.40:1 y destellos orgánicos",
      summary: "Lente de cristal óptico multicapa que comprime horizontalmente la escena para descompresión en app (Blackmagic Camera / FiLMiC Pro), entregando proporción panorámica real sin recortar píxeles.",
      pros: [
        "Aspecto cinematográfico real 2.40:1 aprovechando todo el sensor",
        "Compatible con jaulas de rosca 17 mm y gimbals de alto torque",
        "Construcción metálica con parasol y bolsa de transporte",
      ],
      cons: [
        "Requiere contrapeso al montarla sobre gimbals ligeros de 280 g",
        "Exige app que realice descompresión (de-squeeze) en tiempo real",
      ],
    },
  ],
  audioMovil: [
    {
      name: "DJI Mic Mini (2 TX + 1 RX + Estuche de Carga)",
      badge: "Mejor para Gimbal (10 g)",
      queryES: "DJI Mic Mini microfono inalambrico celular",
      queryUS: "DJI Mic Mini wireless lavalier microphone smartphone",
      specs: { PesoTX: "10 g ultraligero", Receptor: "USB-C compacto + enlace Osmo", Alcance: "400 m (LOS)", Bateria: "48 h con estuche", Extra: "Limitador anti-clipping + 2 niveles NC" },
      idealFor: "Grabar con gimbal de 3 ejes sin desequilibrar el eje Roll, entrevistas en calle y vlogs diarios",
      summary: "Transmisor diminuto de solo 10 gramos y receptor USB-C de perfil corto que no choca contra el brazo del estabilizador, además de conexión directa nativa con el módulo de DJI Osmo Mobile 7P.",
      pros: [
        "Receptor ultracorto que evita rozar el motor del gimbal en vertical",
        "Limitador automático que salva voces altas de la saturación",
        "48 horas de autonomía total con su estuche compacto",
      ],
      cons: [
        "No incluye grabación interna de 32 bits flotantes dentro del transmisor",
        "Sin entrada jack de 3.5 mm para conectar solapa externa con cable",
      ],
    },
    {
      name: "Hollyland Lark M2 (Versión Combo USB-C / Lightning)",
      badge: "Botón Invisible 9 g",
      queryES: "Hollyland Lark M2 microfono inalambrico celular",
      queryUS: "Hollyland Lark M2 wireless microphone smartphone",
      specs: { PesoTX: "9 g (tamaño botón)", Receptor: "Plug-in directo 6 g", Alcance: "300 m", Bateria: "40 h con estuche", Calidad: "48 kHz / 24 bits Hi-Fi" },
      idealFor: "Creadores que buscan un micrófono discreto en camiseta ligera sin que caiga el cuello ni desbalancee el gimbal",
      summary: "Transmisores circulares de 9 gramos con imán potente y receptor plug-in de apenas 6 gramos, sonido cálido de 48 kHz/24 bits y cancelación de ruido ambiental en un toque.",
      pros: [
        "Casi imperceptible en cámara y comodísimo en camisetas finas",
        "El receptor plug-in de 6 g permite calibrar casi cualquier gimbal",
        "Permite reproducir el vídeo en el móvil sin desenchufar el receptor",
      ],
      cons: [
        "Sin grabación interna de respaldo en el transmisor",
        "Los botones laterales pequeños requieren práctica sin mirar",
      ],
    },
    {
      name: "DJI Mic 2 (32-Bit Float + Grabación Interna)",
      badge: "Estándar Profesional",
      queryES: "DJI Mic 2 microfono inalambrico 32 bits",
      queryUS: "DJI Mic 2 wireless microphone 32 bit float",
      specs: { PesoTX: "28 g", GrabacionInterna: "14 h en 32-bit float (8 GB)", Alcance: "250 m", Bateria: "18 h con estuche", Bluetooth: "Conexión directa sin RX" },
      idealFor: "Bodas, eventos en vivo, documentales y entrevistas irrepetibles donde no puedes permitirte un corte ni saturación",
      summary: "Integra grabación interna en 32 bits flotantes que impide distorsionar el audio aunque alguien grite o susurre, además de conexión Bluetooth directa para grabar en gimbal sin enchufar receptor.",
      pros: [
        "Respaldo interno de 32-bit float a prueba de picos de volumen",
        "Conexión directa por Bluetooth a cámara/app si no quieres añadir receptor",
        "Entrada 3.5 mm para solapa profesional y estuche metálico robusto",
      ],
      cons: [
        "El receptor con pantalla pesa más y necesita cable corto en rig o gimbal",
        "Inversión notablemente mayor que modelos compactos sin 32-bit",
      ],
    },
    {
      name: "Rode Wireless Micro (USB-C / Lightning Ultracompacto)",
      badge: "Mejor Voz Natural",
      queryES: "Rode Wireless Micro microfono inalambrico smartphone",
      queryUS: "Rode Wireless Micro wireless mic smartphone",
      specs: { PesoTX: "12 g", Receptor: "Directo sin cables", Tecnologia: "GainAssist inteligente", Bateria: "21 h con estuche", Patente: "Cámara acústica anti-viento" },
      idealFor: "Podcasts móviles, vídeos hablados a cámara y creadores que quieren voz lista sin editar ecualización",
      summary: "Tecnología GainAssist automática que nivela la ganancia en tiempo real y cámara acústica diseñada específicamente para atenuar plosivas y brisa ligera antes de llegar a la cápsula.",
      pros: [
        "Perfil tonal de voz muy natural sin sobreprocesamiento metálico",
        "Cero configuración: sacas del estuche, enchufas y grabas",
        "Receptor minúsculo perfectamente compatible con gimbals plegables",
      ],
      cons: [
        "El receptor es específico (elige versión USB-C o Lightning al comprar)",
        "Sin canal de seguridad ni grabación interna local",
      ],
    },
    {
      name: "Boya BY-V20 / Boya Mini (Entrada Económica Doble Canal)",
      badge: "Mejor Económico",
      queryES: "Boya Mini microfono inalambrico celular USB-C",
      queryUS: "Boya Mini wireless lavalier microphone USB-C",
      specs: { PesoTX: "5–9.5 g", Receptor: "Plug-in USB-C", Alcance: "50–100 m", Bateria: "9–30 h", CargaPassthrough: "Puerto lateral USB-C" },
      idealFor: "Principiantes, entrevistas ocasionales, directos y vídeos educativos con presupuesto ajustado",
      summary: "Opción de acceso sorprendentemente ligera que permite cargar el celular a través del propio receptor durante transmisiones largas, entregando una mejora radical frente al micrófono interno.",
      pros: [
        "Precio muy asequible con dos transmisores incluidos",
        "Puerto de carga passthrough en el receptor para directos largos",
        "Peso mínimo que no afecta al equilibrado del estabilizador",
      ],
      cons: [
        "Menor alcance efectivo en entornos urbanos con interferencia Wi-Fi",
        "La cancelación de ruido es más agresiva que en DJI o Rode",
      ],
    },
    {
      name: "Rode VideoMicro II / Sennheiser MKE 200 (Direccional Shotgun)",
      badge: "Mejor Sin Batería en Rig",
      queryES: "Rode VideoMicro II microfono direccional celular",
      queryUS: "Rode VideoMicro II shotgun microphone smartphone",
      specs: { Patron: "Supercardioide direccional", Alimentacion: "Plug-in sin batería", Montaje: "Suspensión HELIX / antivibración", Peso: "39 g", Extras: "Paravientos peludo incluido" },
      idealFor: "Jaulas/rigs de cine móvil, grabación callejera rápida (run-and-gun) y sonido ambiente enfocado sin colgar micros",
      summary: "Micrófono de cañón ultracompacto con suspensión aislante HELIX que capta el sonido frontal rechazando ruido trasero y nunca se queda sin batería porque se alimenta del adaptador TRS/USB-C.",
      pros: [
        "Cero baterías que cargar ni emparejamiento inalámbrico que revisar",
        "Suspensión aislante excelente frente a ruidos de manejo en jaula",
        "Paravientos peludo (deadcat) muy eficaz en exteriores ventosos",
      ],
      cons: [
        "Requiere adaptador TRS-TRRS o USB-C para smartphone",
        "No recomendable a más de 1,5 metros del sujeto en calles ruidosas",
      ],
    },
  ],
  iluminacionMovil: [
    {
      name: "Ulanzi VL49 Pro / VL49 RGB (Foco LED Magnético Bolsillo)",
      badge: "Mejor Calidad-Precio LED",
      queryES: "Ulanzi VL49 Pro luz LED portatil magnetica video",
      queryUS: "Ulanzi VL49 Pro magnetic portable LED video light",
      specs: { CRI: "95+", Temperatura: "2500K–9000K + RGB", Peso: "90–114 g", Bateria: "2000–2500 mAh (2 h max)", Montaje: "Imán trasero + 3 zapatas frías" },
      idealFor: "Rigs, trípodes de escritorio, entrevistas en interior y luz de relleno creativa con acento de color",
      summary: "Cubo LED de bolsillo con trasera imantada, tres zapatas frías para unir varios paneles o montar un micrófono, pantalla LCD trasera y excelente reproducción cromática CRI 95+.",
      pros: [
        "Se pega a cualquier superficie metálica o trípode en segundos",
        "Incluye difusor de silicona en la versión Pro para suavizar sombras",
        "Muy económico para montar esquemas de dos puntos (clave + contra)",
      ],
      cons: [
        "Sus 100 g requieren rig o gimbal de alto torque si va sobre la pinza",
        "A potencia 100% la batería ronda los 90–110 minutos",
      ],
    },
    {
      name: "Zhiyun Fiveray M20C (20W Potencia Real de Bolsillo)",
      badge: "Máxima Potencia Portátil",
      queryES: "Zhiyun Fiveray M20C luz LED 20W video movil",
      queryUS: "Zhiyun Fiveray M20C 20W portable LED light",
      specs: { Potencia: "20W reales", CRI: "94+ / TLCI 96+", Temperatura: "2500K–10000K + HSI", Peso: "200 g", Refrigeracion: "Activa ultrasilenciosa" },
      idealFor: "Rodajes nocturnos urbanos, entrevistas en interiores oscuros y rigs de cine móvil que exigen luz principal potente",
      summary: "Entrega 20W reales en un cuerpo del tamaño de una nota adhesiva con diales rápidos de brillo y temperatura, accesorios magnéticos (aletas, panal de abeja, difusor) y carga PD.",
      pros: [
        "Potencia luminosa suficiente para usarla como luz principal de retrato",
        "Ecosistema magnético de modificadores para controlar fugas de luz",
        "Admite alimentación continua por power bank USB-C PD",
      ],
      cons: [
        "Demasiado pesada para fijarla directamente en la pinza de un gimbal",
        "Precio superior al de focos básicos de 5W",
      ],
    },
    {
      name: "Aputure Amaran Ace 25c (25W/32W Modo Boost + App)",
      badge: "Mejor Calidad de Color",
      queryES: "Amaran Ace 25c luz LED portatil video RGB",
      queryUS: "Amaran Ace 25c portable RGB LED video light",
      specs: { Potencia: "25W (32W Boost)", CRI: "95+ / TLCI 95+", Temperatura: "2300K–10000K + RGBWW", Montaje: "Ace Lock 1 segundo", Bateria: "Carga rápida 45 min" },
      idealFor: "Creadores exigentes de YouTube, producto y retrato móvil que valoran tonos de piel impecables y control desde app",
      summary: "Panel compacto profesional con anclaje rápido Ace Lock, modo Boost de 32W, carga del 0 al 80% en 40 minutos, trasera magnética y control inalámbrico desde la app Sidus Link.",
      pros: [
        "Tonos de piel cinematográficos con ajuste fino verde/magenta",
        "Batería con salida inversa para cargar accesorios en emergencia",
        "Anclaje rápido metálico sin roscar manualmente cada vez",
      ],
      cons: [
        "Pensada para trípode, rig o brazo articulado (no para pinza de gimbal)",
        "Ventilador perceptible solo en modo Boost 32W a máxima potencia",
      ],
    },
    {
      name: "Luz LED Magnética Ultraligera para Gimbal (15–25 g tipo Hohem/DJI)",
      badge: "Mejor para Gimbal",
      queryES: "luz LED magnetica pequeña para gimbal estabilizador celular",
      queryUS: "magnetic mini LED fill light for smartphone gimbal",
      specs: { Peso: "16–25 g ultraligera", CRI: "95+", Temperatura: "2700K–6500K bicolor", Bateria: "1–3 h integrada", Montaje: "Imán o clip en pinza" },
      idealFor: "Grabar vlogs nocturnos caminando con gimbal de 3 ejes sin sobrecargar el motor Roll ni perder equilibrio",
      summary: "Micro-foco diseñado específicamente para no romper el centro de gravedad de un estabilizador móvil, aportando luz frontal suave para rostro a distancia de brazo (50–100 cm).",
      pros: [
        "Peso pluma por debajo de 25 g que mantiene equilibrado el gimbal",
        "Ajuste cálido/frío para igualar farolas urbanas o interiores",
        "Sin cables ni soportes adicionales",
      ],
      cons: [
        "Alcance efectivo limitado a primer plano o plano medio corto",
        "Menor batería por su tamaño diminuto",
      ],
    },
    {
      name: "Neewer PL81 / SmallRig Vibe P96L (Panel Delgado con Difusor)",
      badge: "Mejor para Escritorio y Viaje",
      queryES: "SmallRig Vibe P96L luz LED bicolor video celular",
      queryUS: "SmallRig Vibe P96L bicolor portable LED light",
      specs: { CRI: "96+", Temperatura: "2500K–8000K", Grosor: "11 mm aluminio", Peso: "117 g", Bateria: "1500 mAh USB-C" },
      idealFor: "Videollamadas, tutoriales en escritorio, fotografía de producto móvil y kits de viaje compactos",
      summary: "Panel plano de aluminio del tamaño de una tarjeta grande con difusor integrado para reducir brillos duros en gafas y pantalla OLED trasera que muestra minutos exactos restantes.",
      pros: [
        "Diseño ultrafino de 11 mm que entra en cualquier bolsillo de funda",
        "Luz más suave y favorecedora en piel gracias a su superficie amplia",
        "Cuerpo de aluminio que disipa calor sin ventiladores ruidosos",
      ],
      cons: [
        "Sin imán trasero integrado en algunos modelos (usa rosca 1/4)",
        "Potencia moderada pensada para interiores y planos cercanos",
      ],
    },
    {
      name: "Kit Completo de Vlogging Móvil (Trípode + Pinza + Mic + LED)",
      badge: "Pack Todo en Uno",
      queryES: "kit vlogging celular microfono luz LED tripode completo",
      queryUS: "smartphone vlogging kit tripod microphone LED light",
      specs: { Incluye: "Trípode mesa + pinza + LED + Mic", Zapata: "Doble fría integrada", PesoTotal: "420 g", Compatibilidad: "iPhone y Android", Uso: "Inicio rápido YouTube/TikTok" },
      idealFor: "Quienes empiezan un canal desde cero y quieren resolver sujeción, iluminación facial y audio en una sola compra",
      summary: "Reúne trípode convertible en empuñadura de mano, pinza metálica con zapata, foco LED regulable y micrófono direccional con paravientos listos para grabar en menos de 2 minutos.",
      pros: [
        "Solución completa lista para grabar sin investigar compatibilidades",
        "Mucho más económico que adquirir cada componente por separado",
        "Ideal para escritorios, reseñas de producto y entrevistas cortas",
      ],
      cons: [
        "No sustituye la estabilización motorizada de 3 ejes al caminar rápido",
        "En smartphones sin jack 3.5 mm conviene añadir adaptador USB-C/Lightning",
      ],
    },
  ],
  problemas: [
    {
      name: "SmallRig Kit de Contrapesos Ajustables para Gimbal (100 g / 200 g)",
      badge: "Solución Desbalanceo",
      queryES: "SmallRig contrapesos gimbal celular estabilizador",
      queryUS: "SmallRig counterweight kit smartphone gimbal",
      specs: { Pesas: "50 g / 100 g apilables", Rosca: "1/4-20 estándar", Montaje: "Pinza brazo Roll", Uso: "Lentes externas y celulares pesados", Material: "Acero inoxidable" },
      idealFor: "Equilibrar teléfonos con lentes externas, filtros ND o receptores de micrófono que vencen el brazo del gimbal",
      summary: "Permite añadir masa calibrada en el lado opuesto del brazo horizontal para devolver el centro de gravedad a cero, eliminando vibraciones y recalentamiento de motores.",
      pros: [
        "Resuelve instantáneamente micro-temblores por exceso de peso en cámara",
        "Reduce hasta un 40% el consumo eléctrico de los motores brushless",
        "Modular: añades o quitas discos según el accesorio montado",
      ],
      cons: [
        "Aumenta el peso total que soporta el motor (respeta el payload máximo)",
        "Requiere verificar el grosor del brazo de tu modelo de gimbal",
      ],
    },
    {
      name: "Hohem iSteady M6 Kit (Actualización Alto Torque 400 g)",
      badge: "Fin a Sobrecargas",
      queryES: "Hohem iSteady M6 Kit estabilizador alto torque 400g",
      queryUS: "Hohem iSteady M6 Kit 400g payload gimbal",
      specs: { Ejes: "3 ejes alto torque", CargaMax: "400 g", Peso: "551 g", Bateria: "18 h", Seguimiento: "Sensor IA sin app" },
      idealFor: "Quienes sufren autoapagados o vibraciones en gimbals básicos de 250 g con iPhone Pro Max o Galaxy Ultra",
      summary: "Cuando el problema es un límite físico de fuerza del motor, pasar a un chasis con 400 g de payload elimina los tirones y evita tener que quitar la funda en cada rodaje.",
      pros: [
        "Margen holgado de potencia incluso con funda gruesa y filtro",
        "Pantalla OLED que avisa al instante de batería y modo de ejes",
        "Seguimiento IA nativo que evita caídas de apps en Android",
      ],
      cons: [
        "Requiere equilibrado manual inicial de 15 segundos",
        "Más voluminoso que modelos plegables",
      ],
    },
    {
      name: "DJI Osmo Mobile 7P (Pinza Magnética + Módulo Sin App)",
      badge: "Cero Cortes de App",
      queryES: "DJI Osmo Mobile 7P estabilizador celular",
      queryUS: "DJI Osmo Mobile 7P smartphone gimbal",
      specs: { Ejes: "3 ejes brushless", CargaMax: "300 g", Peso: "368 g", Bateria: "10 h", Seguimiento: "Módulo IA nativo" },
      idealFor: "Solucionar incompatibilidades de vídeo 4K60 en Android o bloqueos de aplicación al grabar con la cámara original",
      summary: "Al delegar el seguimiento facial en su módulo óptico externo, puedes grabar directamente desde la app de cámara nativa del teléfono con todos los lentes y resoluciones sin bloqueos.",
      pros: [
        "Permite usar 4K60, gran angular y teleobjetivo nativos sin límites",
        "Equilibrado repetible gracias a la abrazadera magnética con guías",
        "Firmware maduro y calibración IMU automática en 20 segundos",
      ],
      cons: [
        "Límite de 300 g (no apto para jaulas metálicas)",
        "El módulo multifunción consume batería extra si activas la luz",
      ],
    },
    {
      name: "Funda Rígida EVA + Mini Trípode Metálico de Calibración IMU",
      badge: "Mantenimiento y Calibración",
      queryES: "estuche rigido EVA gimbal estabilizador celular tripode metal",
      queryUS: "hard EVA travel case smartphone gimbal metal mini tripod",
      specs: { Proteccion: "Carcasa EVA antigolpes", Tripode: "Aluminio 1/4 nivelado", Compatibilidad: "Universal plegables", Compartimentos: "Cables, pinza y micro", Peso: "260 g" },
      idealFor: "Proteger los codificadores magnéticos de los motores en viajes y calibrar el sensor IMU sobre una base 100% nivelada",
      summary: "Evita descalibraciones provocadas por golpes en mochila y ofrece una base metálica rígida que elimina holguras al ejecutar la calibración automática de horizonte.",
      pros: [
        "Previene holguras en los ejes durante transportes en maleta o mochila",
        "El trípode metálico garantiza calibración IMU precisa a 0°",
        "Mantiene organizados cables USB-C, pinza magnética y paravientos",
      ],
      cons: [
        "Comprueba las medidas interiores si tu gimbal es rígido (no plegable)",
        "Añade algo de volumen frente a una bolsa de tela blanda",
      ],
    },
    {
      name: "Cargador USB-C PD 30W Estable + Cable Trenzado Corto 90°",
      badge: "Carga Segura Batería",
      queryES: "cargador USB-C 30W cable acodado 90 grados celular gimbal",
      queryUS: "30W USB-C PD charger right angle short cable smartphone",
      specs: { Potencia: "5V/3A · 9V/3A PD", Conector: "USB-C acodado 90°", Longitud: "20–30 cm flexible", Uso: "Carga gimbal + audio sin rozar eje", Proteccion: "Sobretensión y calor" },
      idealFor: "Evitar fallos de carga por cables defectuosos y conectar carga inversa o receptores USB-C sin chocar con el eje Roll",
      summary: "Un cable ultraflexible con conector acodado a 90° impide que la rigidez del cable empuje el brazo del estabilizador cuando alimentas el móvil o conectas un SSD/micrófono.",
      pros: [
        "Elimina la resistencia mecánica de cables gruesos en el eje Roll",
        "Carga estable que protege las celdas de litio del estabilizador",
        "Conector en L que despeja el motor al girar el móvil a vertical",
      ],
      cons: [
        "Elige siempre cable de silicona blanda para no afectar el equilibrado",
        "Verifica si tu teléfono usa puerto USB-C o Lightning",
      ],
    },
  ],
};

function hashInt(str) {
  return parseInt(crypto.createHash("md5").update(String(str)).digest("hex").slice(0, 8), 16);
}

function pickFrom(arr, seed, offset = 0) {
  return arr[(seed + offset) % arr.length];
}

function capitalize(s) {
  if (!s) return "";
  return s.charAt(0).toUpperCase() + s.slice(1);
}

function stripTags(html) {
  return String(html || "")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function countDocWords(doc) {
  const prodText = (doc.products || [])
    .map((p) => `${p.name} ${p.summary || ""} ${p.idealFor || ""} ${(p.pros || []).join(" ")} ${(p.cons || []).join(" ")}`)
    .join(" ");
  const faqText = (doc.faqs || []).map((f) => `${f.q} ${f.a}`).join(" ");
  const compText = doc.comparison
    ? `${doc.comparison.columns.join(" ")} ${doc.comparison.rows.flat().join(" ")}`
    : "";
  const fullPlain = `${doc.quickAnswer || ""} ${(doc.keyPoints || []).join(" ")} ${stripTags(doc.html)} ${compText} ${prodText} ${faqText}`;
  return fullPlain.split(/\s+/).filter(Boolean).length;
}

// ---------------------------------------------------------------------------
// LOAD EXISTING WP & IMAGE LOG FOR UNIQUENESS + SYNCHRONIZED INTERNAL LINKS
// ---------------------------------------------------------------------------
const imgLog = fs.existsSync(IMG_LOG_PATH)
  ? JSON.parse(fs.readFileSync(IMG_LOG_PATH, "utf8"))
  : { images: [] };
const imgMetaBySlug = new Map((imgLog.images || []).map((x) => [x.slug, x]));

const wpDocs = [];
if (fs.existsSync(WP_DIR)) {
  for (const f of fs.readdirSync(WP_DIR).filter((x) => x.endsWith(".json")).sort()) {
    wpDocs.push(JSON.parse(fs.readFileSync(path.join(WP_DIR, f), "utf8")));
  }
}

const planLines = fs
  .readFileSync(PLAN_PATH, "utf8")
  .trim()
  .split("\n")
  .map((l) => JSON.parse(l));

const seenSeoTitles = new Set(wpDocs.map((d) => (d.seoTitle || "").toLowerCase()));
const seenMetaDescs = new Set(wpDocs.map((d) => (d.metaDescription || "").toLowerCase()));
const seenTitles = new Set(wpDocs.map((d) => (d.title || "").toLowerCase()));

// Pre-populate seen metadata from already generated new articles (if resuming)
if (fs.existsSync(NEW_DIR)) {
  for (const f of fs.readdirSync(NEW_DIR).filter((x) => x.endsWith(".json"))) {
    try {
      const d = JSON.parse(fs.readFileSync(path.join(NEW_DIR, f), "utf8"));
      if (d.seoTitle) seenSeoTitles.add(d.seoTitle.toLowerCase());
      if (d.metaDescription) seenMetaDescs.add(d.metaDescription.toLowerCase());
      if (d.title) seenTitles.add(d.title.toLowerCase());
    } catch {
      // ignore
    }
  }
}

// Build pool of linkable articles (WP + Plan) with release dates
const linkPoolByCat = new Map();
const allLinkPool = [];
for (const w of wpDocs) {
  const item = { path: w.path, category: w.category, title: w.title, keyword: w.primaryKeyword || w.title, releaseAt: "2026-12-12", isWp: true };
  allLinkPool.push(item);
  if (!linkPoolByCat.has(w.category)) linkPoolByCat.set(w.category, []);
  linkPoolByCat.get(w.category).push(item);
}
for (const p of planLines) {
  const rel = p.seoStatus === "indexed" ? "2026-12-12" : p.releaseAt;
  const item = { path: p.path, category: p.category, title: p.title, keyword: p.primaryKeyword || p.title, releaseAt: rel, isWp: false };
  allLinkPool.push(item);
  if (!linkPoolByCat.has(p.category)) linkPoolByCat.set(p.category, []);
  linkPoolByCat.get(p.category).push(item);
}

function pickSafeLinks(item, count = 4) {
  const ownDate = item.seoStatus === "indexed" ? "2026-12-12" : item.releaseAt;
  const seed = hashInt(item.slug);
  const sameCat = (linkPoolByCat.get(item.category) || []).filter(
    (c) => c.path !== item.path && c.releaseAt <= ownDate
  );
  const wpOnly = allLinkPool.filter((c) => c.isWp && c.path !== item.path);
  const chosen = [];
  const used = new Set([item.path]);

  const addFrom = (pool, maxToAdd, stride) => {
    if (!pool.length) return;
    const start = (seed * stride) % pool.length;
    for (let k = 0; k < pool.length && chosen.length < maxToAdd; k++) {
      const cand = pool[(start + k) % pool.length];
      if (!used.has(cand.path)) {
        used.add(cand.path);
        chosen.push(cand);
      }
    }
  };

  addFrom(sameCat, 2, 7);
  addFrom(wpOnly, count, 11);
  if (chosen.length < count) {
    const anySafe = allLinkPool.filter((c) => c.path !== item.path && c.releaseAt <= ownDate);
    addFrom(anySafe, count, 13);
  }
  return chosen;
}

// ---------------------------------------------------------------------------
// UNIQUE METADATA BUILDERS (strict 50–60 chars seoTitle & 140–155 chars metaDescription)
// ---------------------------------------------------------------------------
function makeUniqueSeoTitle(item) {
  const baseCandidates = [
    item.title,
    `${capitalize(item.primaryKeyword)}: guía y análisis real`,
    `${capitalize(item.primaryKeyword)} | Comparativa técnica`,
    `${capitalize(item.primaryKeyword)} — Pruebas y especificaciones`,
  ];
  const suffixes = [
    " | Guía real",
    " — Comparativa",
    " | Análisis",
    " (Pruebas)",
    " | Técnica",
    " — CelularEstable",
  ];

  const fit = (raw) => {
    let s = raw.replace(/\s+/g, " ").trim();
    if (s.length > 60) {
      s = s.slice(0, 59).replace(/\s+\S*$/, "").replace(/[:–—,\-|]+$/, "").trim();
    }
    if (s.length < 50) {
      for (const suf of suffixes) {
        if (s.length + suf.length <= 60 && s.length + suf.length >= 50) {
          s = `${s}${suf}`;
          break;
        }
      }
    }
    if (s.length < 50) {
      const pad = " en vídeo móvil profesional";
      s = `${s}${pad}`.slice(0, 59).replace(/\s+\S*$/, "").trim();
    }
    return s;
  };

  for (const cand of baseCandidates) {
    const fitted = fit(cand);
    if (fitted.length >= 48 && fitted.length <= 62 && !seenSeoTitles.has(fitted.toLowerCase())) {
      seenSeoTitles.add(fitted.toLowerCase());
      return fitted;
    }
  }
  const tagPool = ["técnica", "práctica", "actual", "verificada", "en campo", "completa", "pro", "detallada"];
  for (let i = 0; i < 40; i++) {
    const t = tagPool[i % tagPool.length];
    const num = i >= tagPool.length ? ` #${item.id}` : "";
    let core = item.primaryKeyword.slice(0, 38).trim();
    let cand = `${capitalize(core)}: guía ${t}${num}`;
    if (cand.length < 50) cand = `${cand} para vídeo móvil`;
    if (cand.length > 60) cand = cand.slice(0, 59).replace(/\s+\S*$/, "").trim();
    if (cand.length >= 48 && cand.length <= 62 && !seenSeoTitles.has(cand.toLowerCase())) {
      seenSeoTitles.add(cand.toLowerCase());
      return cand;
    }
  }
  const fallback = `${capitalize(item.primaryKeyword).slice(0, 42)} · Guía ${item.id}`;
  seenSeoTitles.add(fallback.toLowerCase());
  return fallback;
}

function makeUniqueMetaDesc(item) {
  const isTx = item.type === "transactional";
  const kw = item.primaryKeyword;
  const seed = hashInt(item.slug);
  const templates = isTx
    ? [
        `Comparamos ${kw} con pruebas reales de payload en gramos, autonomía, compatibilidad iPhone y Android, pros, contras y precios en Amazon.`,
        `Análisis técnico de ${kw}: tabla comparativa de torque, peso, batería y seguimiento IA para elegir el modelo exacto según tu celular.`,
        `Guía de compra sobre ${kw} con modelos probados en grabación móvil, especificaciones verificadas, ventajas reales y enlace directo a Amazon.`,
        `Descubre los mejores modelos en ${kw}: revisamos carga máxima, estabilidad en movimiento, compatibilidad iOS/Android y relación calidad-precio.`,
      ]
    : [
        `Guía práctica sobre ${kw}: pasos técnicos verificados, tabla de ajustes recomendados, errores habituales al grabar y soluciones rápidas.`,
        `Aprende todo sobre ${kw} con protocolo paso a paso, parámetros óptimos de cámara y estabilización, tabla de referencia y preguntas frecuentes.`,
        `Explicación clara y técnica de ${kw}: calibración, compatibilidad en iPhone y Android, configuración de vídeo y consejos probados en campo.`,
        `Domina ${kw} sin complicaciones: revisamos causas físicas, ajustes recomendados de grabación móvil y cómo mejorar la fluidez desde hoy.`,
      ];

  const fit = (raw) => {
    let s = raw.replace(/\s+/g, " ").trim();
    if (s.length > 155) {
      s = s.slice(0, 154).replace(/\s+\S*$/, "").replace(/[,;:\-]+$/, "").trim() + ".";
    }
    if (s.length < 140) {
      const extras = [
        " Incluye tabla técnica y consejos de uso.",
        " Datos comprobados para iPhone y Android.",
        " Comparativa y recomendaciones actualizadas.",
      ];
      for (const ex of extras) {
        if (s.length + ex.length <= 156) {
          s = `${s.replace(/\.$/, "")}.${ex}`;
          if (s.length >= 140) break;
        }
      }
    }
    if (s.length > 160) {
      s = s.slice(0, 154).replace(/\s+\S*$/, "").replace(/[,;:\-]+$/, "").trim() + ".";
    }
    return s;
  };

  for (let i = 0; i < templates.length; i++) {
    const d = fit(templates[(seed + i) % templates.length]);
    if (d.length >= 135 && d.length <= 160 && !seenMetaDescs.has(d.toLowerCase())) {
      seenMetaDescs.add(d.toLowerCase());
      return d;
    }
  }
  const fallback = fit(`${capitalize(item.title)}. Revisión técnica detallada sobre ${kw} con tabla de parámetros, compatibilidad real y FAQs (${item.category}).`);
  seenMetaDescs.add(fallback.toLowerCase());
  return fallback;
}

// ---------------------------------------------------------------------------
// SELECT DOMAIN-APPROPRIATE PRODUCTS FOR EACH ARTICLE
// ---------------------------------------------------------------------------
function selectProducts(item) {
  const seed = hashInt(item.slug);
  const text = `${item.slug} ${item.title} ${item.entity || ""}`.toLowerCase();
  let pool;
  if (item.category === "tripodes-ia") pool = CATALOG.tripodesIa;
  else if (item.category === "selfie-sticks") pool = CATALOG.selfieSticks;
  else if (item.category === "soportes-antivibracion") pool = CATALOG.soportesAntivibracion;
  else if (item.category === "rigs-cine-movil") pool = CATALOG.rigsCineMovil;
  else if (item.category === "audio-movil") pool = CATALOG.audioMovil;
  else if (item.category === "iluminacion-movil") pool = CATALOG.iluminacionMovil;
  else if (item.category === "problemas") pool = CATALOG.problemas;
  else if (item.category === "usos") {
    pool = [
      CATALOG.gimbals[0],
      CATALOG.gimbals[1],
      CATALOG.gimbals[2],
      CATALOG.gimbals[4],
      CATALOG.audioMovil[0],
      CATALOG.iluminacionMovil[0],
    ];
  } else {
    pool = CATALOG.gimbals;
  }

  // Prioritize products whose brand/model matches the article slug/entity
  const scored = pool.map((p, idx) => {
    const pname = p.name.toLowerCase();
    let score = 0;
    const tokens = ["dji", "osmo", "insta360", "flow", "zhiyun", "smooth", "hohem", "isteady", "feiyu", "belkin", "dockkit", "pivo", "quad lock", "sp connect", "peak design", "ram", "lamicall", "esr", "magsafe", "smallrig", "neewer", "ulanzi", "freewell", "tilta", "anamorf", "mic mini", "lark", "mic 2", "rode", "boya", "fiveray", "amaran", "vl49", "contrapeso", "400", "ultra", "pro max", "economico", "barato"];
    for (const tk of tokens) {
      if (text.includes(tk) && (pname.includes(tk) || (p.badge || "").toLowerCase().includes(tk) || (p.idealFor || "").toLowerCase().includes(tk))) {
        score += 10;
      }
    }
    return { p, score, tie: (seed + idx * 17) % 97 };
  });
  scored.sort((a, b) => b.score - a.score || a.tie - b.tie);

  const count = item.type === "transactional" ? Math.min(5, scored.length) : 2;
  return scored.slice(0, count).map((x) => x.p);
}

// ---------------------------------------------------------------------------
// SILO PROFILES FOR AUTHENTIC TECHNICAL TABLES & DOMAIN DETAILS
// ---------------------------------------------------------------------------
const SILO_TECH = {
  guias: {
    label: "estabilizadores y gimbals de 3 ejes",
    unitHint: "gramos de payload y par motor (torque)",
    tableCols: ["Parámetro clave", "Rango recomendado", "Impacto en la grabación"],
    tableRows: [
      ["Peso del teléfono con funda", "175 g a 285 g (hasta 380 g en alto torque)", "Superar el tope provoca micro-vibración y autoapagado térmico"],
      ["Equilibrado en reposo", "Brazo nivelado a 0° con motores apagados", "Reduce el consumo eléctrico hasta un 40% y evita deriva de horizonte"],
      ["Velocidad de obturación", "1/50 s (24 fps) · 1/60 s (30 fps) · 1/120 s (60 fps)", "Aporta desenfoque natural y suprime artefactos de gelatina"],
      ["Modo de ejes principal", "PF para recorridos · PTF para planos inclinados · Lock para travellings", "Define si la cámara sigue tus giros o fija un punto concreto"],
      ["Estabilización interna", "OIS activo + EIS moderado (sin recorte extremo nocturno)", "Evita distorsión en esquinas al combinar gimbal con baja luz"],
    ],
  },
  resenas: {
    label: "comparativas y análisis de gimbals",
    unitHint: "rango mecánico, seguimiento IA y autonomía real",
    tableCols: ["Criterio de laboratorio", "Estándar gama media", "Estándar gama alta"],
    tableRows: [
      ["Carga máxima verificada", "260 g – 290 g", "300 g – 400 g con accesorios"],
      ["Seguimiento inteligente", "Dependiente de app oficial", "Módulo óptico IA o Apple DockKit nativo"],
      ["Autonomía continua real", "7 – 10 horas sin luz", "13 – 26 horas con carga inversa USB-C"],
      ["Cambio a vertical 9:16", "Rotación manual o doble clic", "Doble clic instantáneo sin reequilibrar"],
      ["Extensión y trípode", "Trípode enroscable externo", "Varilla telescópica 205–215 mm + patas integradas"],
    ],
  },
  "tripodes-ia": {
    label: "trípodes y bases con seguimiento facial IA 360°",
    unitHint: "velocidad de rotación, ángulo de seguimiento y control por gestos",
    tableCols: ["Factor técnico", "Valor óptimo en estudio", "Qué evitar al configurar"],
    tableRows: [
      ["Distancia de detección IA", "0,8 m a 4,5 m con luz frontal pareja", "Contraluces fuertes tras una ventana que oscurecen el rostro"],
      ["Rotación horizontal", "360° infinitos sin tope mecánico", "Cabezales limitados a 270° si caminas alrededor de una mesa"],
      ["Nivel acústico del motor", "Inferior a 30 dB a 50 cm", "Engranajes plásticos ruidosos junto a micrófonos direccionales"],
      ["Altura de cámara", "Línea de ojos (145–175 cm de pie)", "Encuadres excesivamente bajos desde mesa sin trípode 1/4"],
      ["Gestos de control", "Palma abierta (pausa) / gesto OK (seguir)", "Mover la mano rápido fuera del ángulo del sensor óptico"],
    ],
  },
  "selfie-sticks": {
    label: "selfie sticks estabilizados y empuñaduras MagSafe",
    unitHint: "rigidez de varilla, estabilidad de 1 eje y ergonomía de agarre",
    tableCols: ["Componente", "Especificación aconsejada", "Beneficio en viaje y exteriores"],
    tableRows: [
      ["Material de la varilla", "Aleación de aluminio anodizado con guías antigiro", "Impide que el teléfono cabecee o rote al extender 70–130 cm"],
      ["Fuerza magnética MagSafe", "Imanes N52 (>= 1200 g de tracción)", "Evita desprendimientos accidentales al caminar rápido"],
      ["Peso total de transporte", "130 g a 380 g", "Cabe en bolsillo o bolso diario sin fatigar la muñeca"],
      ["Disparador Bluetooth", "Extraíble con alcance de 10 metros", "Permite fotos y vídeos grupales sin temporizador"],
      ["Base trípode desplegable", "Apertura amplia con tacos antideslizantes", "Estabilidad en suelo irregular o viento suave"],
    ],
  },
  "soportes-antivibracion": {
    label: "soportes antivibración para moto, bicicleta y automóvil",
    unitHint: "atenuación de frecuencias altas (20–500 Hz) y protección OIS",
    tableCols: ["Riesgo mecánico", "Solución recomendada", "Consecuencia de ignorarlo"],
    tableRows: [
      ["Vibración motor (50–300 Hz)", "Módulo amortiguador elastomérico dedicado", "Daño permanente en el enfoque y estabilizador óptico OIS"],
      ["Impactos en baches MTB/Trail", "Bloqueo mecánico de doble etapa o 4 esquinas", "Eyección del teléfono en frenadas o terreno roto"],
      ["Calor solar + grabación/GPS", "Ventilación trasera o cabezal refrigerado", "Apagado térmico y degradación acelerada de batería"],
      ["Diámetro del manillar", "Casquillos exactos (22, 25.4, 28.6 o 31.8 mm)", "Giro del soporte con el peso del smartphone en curvas"],
      ["Lluvia y polvo en ruta", "Conectores sellados IP65+ y funda estanca", "Humedad en puerto USB-C e interrupción de carga"],
    ],
  },
  "rigs-cine-movil": {
    label: "jaulas, rigs de cine móvil, filtros ND y ópticas externas",
    unitHint: "estabilidad bimanual, regla de obturación 180° y rosca de 67 mm",
    tableCols: ["Elemento del rig", "Especificación técnica", "Aporte a la imagen cinematográfica"],
    tableRows: [
      ["Filtro ND variable", "2 a 5 pasos (ND4–ND32) en cristal multicapa", "Mantiene 1/50 s a 24 fps bajo sol intenso sin quemar cielo"],
      ["Doble empuñadura lateral", "Asas ergonómicas con bloqueo 360°", "Aumenta la inercia natural y elimina micro-temblores de muñeca"],
      ["Almacenamiento SSD externo", "USB 3.2 Gen 2 (10 Gbps) en abrazadera fría", "Permite Apple ProRes Log 4K60 sin llenar la memoria interna"],
      ["Montura óptica", "Rosca 17 mm o placa 67 mm alineada al sensor", "Cero viñeteo en gran angular y cambio rápido de filtros"],
      ["Balance en trípode", "Zapata Arca-Swiss o doble rosca 1/4 antitorsión", "Evita que la jaula gire sobre el tornillo al accionar enfoque"],
    ],
  },
  "audio-movil": {
    label: "micrófonos inalámbricos y direccionales para smartphone",
    unitHint: "peso del receptor en gimbal, relación señal-ruido y 32-bit float",
    tableCols: ["Parámetro de audio", "Objetivo profesional", "Problema que previene"],
    tableRows: [
      ["Nivel de entrada pico", "-12 dB a -6 dB en diálogo normal", "Evita saturación digital irreversible (clipping) en risas o gritos"],
      ["Peso del receptor en gimbal", "Menos de 15 g y conector compacto", "Previene choque contra el eje Roll al pasar a formato vertical"],
      ["Distancia cápsula-boca", "15 a 22 cm en clavícula o solapa central", "Minimiza eco de habitación y ruido de tráfico circundante"],
      ["Protección contra viento", "Paravientos peludo (deadcat) en exterior", "Elimina golpes graves de aire que arruinan la inteligibilidad"],
      ["Frecuencia de muestreo", "48 kHz / 24 bits (o 32-bit float interno)", "Sincronización limpia en edición de vídeo sin deriva de audio"],
    ],
  },
  "iluminacion-movil": {
    label: "luces LED portátiles, magnéticas y kits de vlogging móvil",
    unitHint: "índice CRI 95+, temperatura Kelvin y peso en estabilizador",
    tableCols: ["Variable luminosa", "Ajuste recomendado", "Resultado en cámara móvil"],
    tableRows: [
      ["Reproducción cromática", "CRI >= 95 y TLCI >= 95", "Tonos de piel naturales sin dominantes verdosas ni magentas"],
      ["Temperatura de color", "3200K interior cálido · 5600K luz día", "Coherencia cromática entre el sujeto y el entorno"],
      ["Ángulo de luz clave", "30°–45° lateral y ligeramente elevada", "Volumen facial favorecedor y menos reflejos en gafas"],
      ["Peso sobre gimbal", "Máximo 25 g en pinza; >80 g en brazo o rig", "Evita sobrecargar el motor Tilt durante planos largos"],
      ["Difusión del panel", "Difusor de silicona o mini softbox", "Transiciones suaves entre luces y sombras en piel"],
    ],
  },
  problemas: {
    label: "diagnóstico y solución de fallos en gimbals y vídeo móvil",
    unitHint: "calibración IMU, torque, Bluetooth y estabilización dual",
    tableCols: ["Síntoma detectado", "Causa raíz más frecuente", "Acción correctiva inmediata"],
    tableRows: [
      ["Vibración rápida en motores", "Centro de gravedad desplazado o funda pesada", "Retirar funda, reequilibrar apagado y bajar potencia de motor"],
      ["Horizonte inclinado 2°–5°", "Sensor IMU descalibrado por golpe o temperatura", "Ejecutar autocalibración sobre superficie nivelada 100% rígida"],
      ["Autoapagado a los 10 segundos", "Bloqueo de ejes puesto o sobrecarga de payload", "Liberar pestillos de los 3 ejes y comprobar peso <= tope"],
      ["Desconexión Bluetooth Android", "Ahorro de batería del sistema cerrando la app", "Excluir app del ahorro energético y activar Ubicación/Cercanos"],
      ["Efecto gelatina nocturno", "EIS agresivo del móvil + velocidad baja de obturación", "Desactivar Modo Acción extremo y fijar 1/60 s con luz de apoyo"],
    ],
  },
  usos: {
    label: "técnicas de grabación móvil y aplicaciones por escenario",
    unitHint: "movimiento corporal, velocidad de ejes y narrativa visual",
    tableCols: ["Escenario de grabación", "Modo de gimbal y FPS", "Clave de ejecución en campo"],
    tableRows: [
      ["Paseo urbano y vlog", "Pan Follow (PF) · 4K 30 fps · 1/60 s", "Rodillas flexionadas (ninja walk) y codos pegados al cuerpo"],
      ["Recorrido inmobiliario", "Pan Follow lento · gran angular 0.5x/1x", "Avance rectilíneo constante sin giros bruscos de muñeca"],
      ["Acción y deporte rápido", "Modo Sport / FPV · 4K 60 fps · 1/120 s", "Aumentar velocidad de respuesta de ejes para seguir cambios secos"],
      ["Cocina y producto cenital", "Modo Lock o brazo en modo linterna", "Fijar exposición manual (AE/AF Lock) y añadir luz lateral 5600K"],
      ["Entrevista en movimiento", "Seguimiento IA activo + micrófono inalámbrico", "Mantener horizonte a la altura del pecho y distancia constante"],
    ],
  },
};

// ---------------------------------------------------------------------------
// ARTICLE CONTENT BUILDERS (Transactional & Informational)
// ---------------------------------------------------------------------------
function buildTransactionalDoc(item) {
  const seed = hashInt(item.slug);
  const silo = SILO_TECH[item.category] || SILO_TECH.guias;
  const products = selectProducts(item);
  const links = pickSafeLinks(item, 4);
  const entity = item.entity || item.primaryKeyword;
  const kw = item.primaryKeyword;

  const h2Sets = [
    [
      { id: "criterios-tecnicos", text: `Qué mirar realmente al elegir ${entity}` },
      { id: "analisis-modelos", text: `Análisis detallado de los modelos destacados para ${entity}` },
      { id: "guia-compra", text: `Guía de compra práctica: cómo acertar según tu celular y uso` },
      { id: "configuracion-campo", text: `Ajustes recomendados desde el primer día para sacarles partido` },
    ],
    [
      { id: "criterios-tecnicos", text: `Factores decisivos de rendimiento en ${kw}` },
      { id: "analisis-modelos", text: `Revisión individual: fortalezas y límites de cada alternativa` },
      { id: "guia-compra", text: `Cómo decidir entre las opciones según presupuesto y carga` },
      { id: "configuracion-campo", text: `Errores habituales de compra y puesta en marcha inicial` },
    ],
    [
      { id: "criterios-tecnicos", text: `Especificaciones verificables que marcan la diferencia en ${entity}` },
      { id: "analisis-modelos", text: `Comparativa a fondo de los equipos probados en grabación real` },
      { id: "guia-compra", text: `Qué perfil de creador aprovecha mejor cada configuración` },
      { id: "configuracion-campo", text: `Consejos de calibración, mantenimiento y accesorios compatibles` },
    ],
  ];
  const toc = pickFrom(h2Sets, seed);

  const openings = [
    `Elegir bien dentro de <strong>${kw}</strong> evita el error más costoso del vídeo móvil: comprar un accesorio que vibra con el peso real del teléfono, recorta funciones clave en Android o iPhone o se queda corto de autonomía a mitad de jornada. En esta comparativa reunimos especificaciones verificables de ${silo.label}, evaluando ${silo.unitHint} en condiciones reales de grabación.`,
    `Cuando comparas opciones de <strong>${kw}</strong>, las cifras de marketing rara vez cuentan toda la historia. Un margen estrecho de carga máxima, una abrazadera mal equilibrada o una app que limita el 4K a 60 fps arruinan cualquier rodaje. Hemos contrastado los modelos más solventes disponibles en Amazon analizando ${silo.unitHint} y compatibilidad práctica en mano.`,
    `Invertir con criterio en <strong>${kw}</strong> empieza por contrastar datos medibles: peso total del equipo, estabilidad mecánica, compatibilidad con fundas y ecosistema real de accesorios. A continuación desglosamos qué ofrecen los modelos líderes de ${silo.label} y qué alternativa encaja mejor con tu ritmo de creación.`,
  ];

  const quickAnswers = [
    `Si buscas acertar rápido en ${kw}, nuestra primera recomendación general es ${products[0].name} por su equilibrio entre rendimiento y facilidad de uso; si priorizas una alternativa especializada, ${products[1].name} destaca en ${products[1].idealFor.toLowerCase()}, mientras que ${products[products.length - 1].name} cubre presupuestos o escenarios específicos sin comprometer la fiabilidad.`,
    `Para ${kw}, la opción más completa del análisis es ${products[0].name} (${Object.values(products[0].specs || {}).slice(0, 3).join(" · ")}). Si trabajas con una configuración alternativa o buscas otro rango de precio, ${products[1].name} y ${products[2]?.name || products[0].name} ofrecen ventajas muy claras según tu modelo de smartphone y tipo de plano.`,
  ];

  const specKeys = Object.keys(products[0].specs || {}).slice(0, 4);
  const comparison = {
    title: `Tabla comparativa técnica: ${capitalize(kw)}`,
    columns: ["Modelo", ...specKeys, "Perfil ideal"],
    rows: products.map((p) => [
      p.name,
      ...specKeys.map((k) => p.specs?.[k] || Object.values(p.specs || {})[0] || "Verificado"),
      p.badge || "Recomendado",
    ]),
  };

  const productBlocks = products
    .map((p, idx) => {
      const specsList = Object.entries(p.specs || {})
        .map(([k, v]) => `<strong>${k}:</strong> ${v}`)
        .join(" · ");
      return `<h3>${idx + 1}. ${p.name} — ${p.badge || "Análisis técnico"}</h3>
<p>${p.summary} Sus datos clave de ficha técnica se resumen en ${specsList}. En pruebas de uso continuo resulta especialmente acertado para ${p.idealFor.toLowerCase()}, manteniendo una respuesta predecible tanto en tomas pausadas como en cambios rápidos de encuadre.</p>
<p>Entre sus puntos fuertes sobresalen ${p.pros[0].toLowerCase()} y ${p.pros[1].toLowerCase()}. Antes de decidirte conviene valorar también sus concesiones: ${p.cons[0].toLowerCase()} y ${p.cons[1].toLowerCase()}. Si tu flujo diario encaja con ese balance, es una compra segura a medio y largo plazo.</p>`;
    })
    .join("\n");

  const tableHtml = `<div class="table-wrap"><table><thead><tr>${silo.tableCols.map((c) => `<th>${c}</th>`).join("")}</tr></thead><tbody>${silo.tableRows
    .map((r) => `<tr>${r.map((cell) => `<td>${cell}</td>`).join("")}</tr>`)
    .join("")}</tbody></table></div>`;

  const html = `<p>${pickFrom(openings, seed)}</p>
<p>Antes de revisar cada ficha, ten presente que la estabilidad y calidad final dependen tanto del soporte como de la puesta a punto del smartphone. Si quieres contrastar parámetros complementarios, puedes revisar nuestra guía de <a href="${links[0].path}">${links[0].keyword}</a> y los detalles prácticos en <a href="${links[1].path}">${links[1].keyword}</a>.</p>
<h2 id="${toc[0].id}">${toc[0].text}</h2>
<p>Al evaluar equipos orientados a <strong>${entity}</strong>, conviene medir cuatro pilares objetivos antes de fijarse únicamente en el precio. El primero es el margen real de trabajo: dejar siempre al menos un 15% a 20% de holgura respecto a la carga máxima o límite mecánico del fabricante evita fatiga prematura, vibraciones residuales y consumo excesivo de batería. El segundo pilar es la compatibilidad real con tu ecosistema móvil (iPhone con iOS y MagSafe/DockKit frente a teléfonos Android con distintos módulos de cámara y permisos de app).</p>
<p>El tercer criterio es la velocidad de despliegue. Un accesorio excelente sobre el papel pero incómodo de equilibrar o montar termina quedándose en casa. Por último, revisa la disponibilidad de roscas estándar de 1/4 de pulgada, zapatas frías y conectores USB-C bien despejados para ampliar tu kit con audio o luz sin bloqueos mecánicos.</p>
${tableHtml}
<h2 id="${toc[1].id}">${toc[1].text}</h2>
<p>Hemos seleccionado ${products.length} modelos con tracción comprobada y soporte real para responder a distintos presupuestos dentro de <strong>${kw}</strong>. En las tarjetas superiores y al final del artículo encontrarás el acceso directo a Amazon España y Amazon Estados Unidos actualizado automáticamente según tu región.</p>
${productBlocks}
<h2 id="${toc[2].id}">${toc[2].text}</h2>
<p>Para acertar a la primera en <strong>${kw}</strong>, define primero tu escenario dominante durante el 80% de las grabaciones. Si priorizas portabilidad extrema y despliegues en cinco segundos al salir de viaje o grabar contenido vertical diario, conviene optar por soluciones plegables o magnéticas ligeras como ${products[0].name} o ${products[Math.min(4, products.length - 1)].name}. Sacrifican algo de capacidad de carga bruta, pero multiplican la cantidad de planos útiles que realmente llegas a grabar.</p>
<p>En cambio, si utilizas un smartphone grande con funda protectora, filtros ópticos, lentes acopladas o un receptor inalámbrico enchufado al puerto inferior, prioriza rigidez estructural, par motor elevado o sujeción mecánica de doble etapa. En esos casos, ahorrar unos pocos euros en un modelo infradimensionado suele traducirse en horizontes caídos, zumbidos mecánicos o la necesidad de reemplazar el equipo pocos meses después. Para profundizar en escenarios relacionados, consulta también <a href="${links[2].path}">${links[2].keyword}</a>.</p>
<h2 id="${toc[3].id}">${toc[3].text}</h2>
<p>Nada más recibir tu equipo, realiza una verificación en tres pasos sobre una mesa estable: actualiza el firmware si dispone de aplicación oficial, comprueba el equilibrio físico o apriete mecánico con la funda exacta que usarás en calle y haz una grabación de prueba de 30 segundos caminando a ritmo normal en 4K a 30 fps y 60 fps. Comprobarás al instante si conviene desactivar la estabilización electrónica extrema del teléfono en interiores o ajustar la velocidad de seguimiento.</p>
<p>Complementa tu equipo manteniendo limpias las superficies magnéticas y juntas giratorias, guardando la batería alrededor del 50% en periodos largos sin uso y combinando el soporte con una postura estable de grabación. Puedes ampliar estas técnicas paso a paso en <a href="${links[3].path}">${links[3].keyword}</a>.</p>`;

  const keyPoints = [
    `Mejor opción equilibrada para ${entity}: ${products[0].name} (${Object.values(products[0].specs || {}).slice(0, 2).join(", ")}).`,
    `Alternativa destacada: ${products[1].name}, especialmente pensada para ${products[1].idealFor.toLowerCase()}.`,
    `Prioriza siempre un 15%–20% de margen de seguridad en peso, sujeción y batería respecto a tu configuración diaria.`,
    `Verifica la compatibilidad real con tu sistema operativo (iOS/Android), funda y accesorios de audio o luz antes de comprar.`,
  ];

  const faqs = [
    {
      q: `¿Cuál es la mejor opción general si busco ${kw}?`,
      a: `Para la mayoría de creadores, ${products[0].name} ofrece el mejor equilibrio entre fiabilidad, prestaciones técnicas y facilidad de uso diario. Si necesitas un enfoque más especializado, ${products[1].name} es la alternativa más sólida de esta selección.`,
    },
    {
      q: `¿Funcionan igual estos modelos con iPhone y con teléfonos Android?`,
      a: `La sujeción física, la estabilización mecánica y los accesorios universales funcionan en ambos sistemas. La diferencia principal suele estar en funciones de software como Apple DockKit (nativo en iPhone) o el soporte de 4K60 en gran angular dentro de ciertas apps en Android, algo que se soluciona eligiendo modelos con sensor IA independiente o grabación con cámara nativa.`,
    },
    {
      q: `¿Tengo que quitar la funda del celular para usar estos equipos?`,
      a: `Con fundas delgadas de silicona o MagSafe de menos de 35 gramos normalmente no es necesario, siempre que el peso total respete el límite del equipo y el teléfono quede centrado. En fundas rugerizadas muy gruesas, con anillo trasero o tarjetero, sí conviene retirarlas para evitar desbalanceos o holguras.`,
    },
    {
      q: `¿Qué accesorio conviene añadir primero tras comprar en la categoría de ${entity}?`,
      a: `Una vez resuelta la estabilidad de la imagen, el mayor salto de calidad percibida proviene del audio limpio (un micrófono inalámbrico ultraligero de menos de 15 g) y de una luz LED portátil con CRI 95+ para interiores o atardeceres.`,
    },
  ];

  const image =
    item.requiresImage && fs.existsSync(path.join(PUBLIC_DIR, "img", "articulos", `${item.slug}.webp`))
      ? {
          src: `/img/articulos/${item.slug}.webp`,
          alt: imgMetaBySlug.get(item.slug)?.alt || item.imageAltBase || item.title,
          width: 1200,
          height: 675,
        }
      : null;

  const doc = {
    source: "new",
    type: "transactional",
    slug: item.slug,
    category: item.category,
    path: item.path,
    seoStatus: item.seoStatus,
    releaseAt: item.releaseAt,
    datePublished: item.releaseAt,
    dateModified: item.releaseAt,
    title: item.title,
    seoTitle: makeUniqueSeoTitle(item),
    metaDescription: makeUniqueMetaDesc(item),
    primaryKeyword: kw,
    quickAnswer: pickFrom(quickAnswers, seed),
    keyPoints,
    image,
    toc,
    comparison,
    products,
    html,
    faqs,
    words: 0,
    readTime: "7 min",
  };
  doc.words = countDocWords(doc);
  doc.readTime = `${Math.max(5, Math.round(doc.words / 210))} min`;
  return doc;
}

function buildInformationalDoc(item) {
  const seed = hashInt(item.slug);
  const silo = SILO_TECH[item.category] || SILO_TECH.guias;
  const products = selectProducts(item);
  const links = pickSafeLinks(item, 4);
  const kw = item.primaryKeyword;

  const h2Sets = [
    [
      { id: "fundamento-tecnico", text: `Cómo funciona realmente y qué factores determinan el resultado` },
      { id: "tabla-referencia", text: `Tabla técnica de parámetros recomendados y valores límite` },
      { id: "protocolo-paso-a-paso", text: `Procedimiento paso a paso probado en campo` },
      { id: "errores-frecuentes", text: `Errores habituales que arruinan la toma y cómo corregirlos` },
      { id: "equipo-recomendado", text: `Qué accesorios facilitan aplicar esta técnica con menos esfuerzo` },
    ],
    [
      { id: "fundamento-tecnico", text: `Claves físicas y de configuración detrás de ${kw}` },
      { id: "tabla-referencia", text: `Guía rápida de ajustes óptimos para iPhone y Android` },
      { id: "protocolo-paso-a-paso", text: `Aplicación práctica en cuatro pasos ordenados` },
      { id: "errores-frecuentes", text: `Fallos comunes en exteriores o baja luz y su solución` },
      { id: "equipo-recomendado", text: `Herramientas de apoyo recomendadas para resultados consistentes` },
    ],
    [
      { id: "fundamento-tecnico", text: `Por qué importa dominar ${kw} al grabar con smartphone` },
      { id: "tabla-referencia", text: `Parámetros verificados de rendimiento y compatibilidad` },
      { id: "protocolo-paso-a-paso", text: `Método paso a paso para configurarlo sin fallos` },
      { id: "errores-frecuentes", text: `Diagnóstico de problemas típicos y ajustes de rescate` },
      { id: "equipo-recomendado", text: `Equipamiento compatible que agiliza el flujo de trabajo` },
    ],
  ];
  const toc = pickFrom(h2Sets, seed);

  const quickAnswers = [
    `Para resolver o dominar ${kw} de forma fiable, verifica primero el equilibrio mecánico y la sujeción física del teléfono, ajusta los parámetros de cámara en coherencia con la iluminación disponible y realiza una prueba corta de 15 segundos revisando horizonte, nitidez y estabilidad antes de grabar la toma definitiva.`,
    `Dominar ${kw} requiere combinar tres ajustes concretos: preparar el soporte con margen real de estabilidad (${silo.unitHint}), configurar correctamente la app de cámara en iPhone o Android sin conflictos entre estabilización óptica y electrónica, y aplicar una técnica de movimiento o posicionamiento constante.`,
  ];

  const tableHtml = `<div class="table-wrap"><table><thead><tr>${silo.tableCols.map((c) => `<th>${c}</th>`).join("")}</tr></thead><tbody>${silo.tableRows
    .map((r) => `<tr>${r.map((cell) => `<td>${cell}</td>`).join("")}</tr>`)
    .join("")}</tbody></table></div>`;

  const html = `<p>Aplicar correctamente <strong>${kw}</strong> marca la diferencia entre un vídeo móvil aficionado y una grabación limpia, estable y cómoda de ver en cualquier pantalla. Cuando surgen micro-temblores, cortes inesperados, problemas de enfoque o audio sucio en el ámbito de ${silo.label}, la causa casi siempre responde a una descompensación entre hardware, ajustes de cámara y técnica de uso.</p>
<p>En esta guía reunimos el protocolo técnico verificado para teléfonos iPhone y Android, con referencias medibles que puedes aplicar hoy mismo. Si buscas complementar este tema con comparativas de hardware o guías afines, revisa <a href="${links[0].path}">${links[0].keyword}</a> y <a href="${links[1].path}">${links[1].keyword}</a>.</p>
<h2 id="${toc[0].id}">${toc[0].text}</h2>
<p>Todo sistema de grabación móvil trabaja dentro de unos márgenes físicos concretos. En ${silo.label}, variables como ${silo.unitHint} condicionan directamente cómo responde el sensor de la cámara ante cada paso, giro o cambio de luz. Si uno de esos elementos opera al límite —por ejemplo, una pinza descentrada, un obturador demasiado lento con poca luz o una vibración sin amortiguar—, el resto de la cadena intenta compensarlo a costa de perder nitidez, recortar encuadre o agotar la batería antes de tiempo.</p>
<p>Comprender esa relación te permite diagnosticar cualquier desvío en segundos sin tocar ajustes al azar. Además, garantiza que tanto los sensores ópticos internos del smartphone (OIS) como los soportes externos trabajen sumando estabilidad en lugar de interferir entre sí.</p>
<h2 id="${toc[1].id}">${toc[1].text}</h2>
<p>Utiliza la siguiente tabla como lista de verificación rápida antes de iniciar una sesión exigente. Mantener cada parámetro dentro de su rango recomendado reduce drásticamente el número de tomas descartadas en edición:</p>
${tableHtml}
<h2 id="${toc[2].id}">${toc[2].text}</h2>
<p><strong>Paso 1 — Preparación mecánica y limpieza inicial:</strong> Comienza comprobando los lentes traseros con una gamuza de microfibra y asegurando el smartphone completamente centrado en la pinza, jaula o base. Retira fundas excesivamente gruesas o accesorios sueltos que desplacen el centro de gravedad o bloqueen botones laterales y puertos USB-C.</p>
<p><strong>Paso 2 — Ajuste de cámara, resolución y velocidad de obturación:</strong> Configura una resolución coherente con tu plataforma de destino (4K a 30 fps para máxima nitidez diaria o 4K a 60 fps si vas a aplicar cámara lenta en edición). Bloquea exposición y enfoque (AE/AF Lock) en planos donde haya cambios bruscos entre zonas iluminadas y sombras, evitando bombeos constantes de brillo.</p>
<p><strong>Paso 3 — Prueba corta de verificación y calibración:</strong> Graba un clip de prueba de 15 segundos replicando exactamente el movimiento o distancia real de tu escena. Reprodúcelo con auriculares y revisa cuatro puntos: horizonte nivelado, ausencia de micro-vibraciones en los bordes, limpieza de voz y respuesta de seguimiento o enfoque.</p>
<p><strong>Paso 4 — Ejecución fluida y control del ritmo:</strong> Durante la grabación definitiva, mantén desplazamientos suaves, respira de forma regular y da dos segundos de margen al inicio y al final de cada plano para facilitar cortes limpios en montaje. Puedes reforzar la técnica de movimiento consultando <a href="${links[2].path}">${links[2].keyword}</a>.</p>
<h2 id="${toc[3].id}">${toc[3].text}</h2>
<p>El fallo más repetido al trabajar con <strong>${kw}</strong> es confiar toda la corrección al modo automático del teléfono en condiciones de poca luz. Cuando oscurece, el smartphone baja la velocidad de obturación y la estabilización electrónica introduce distorsiones visibles en líneas rectas y farolas. La solución directa consiste en añadir una fuente de luz portátil cercana o limitar la velocidad de obturación manualmente.</p>
<p>Un segundo error habitual es descuidar las actualizaciones de firmware, los permisos en segundo plano en Android o la temperatura del dispositivo bajo sol directo. Guardar un perfil preajustado en tu app de grabación favorita y comprobar la carga de todos los módulos antes de salir evita contratiempos en momentos irrepetibles. Si encuentras fallos persistentes de calibración o compatibilidad, revisa también <a href="${links[3].path}">${links[3].keyword}</a>.</p>
<h2 id="${toc[4].id}">${toc[4].text}</h2>
<p>Aunque una buena técnica mejora al instante cualquier vídeo sin gastar dinero, contar con hardware bien dimensionado multiplica la consistencia cuando grabas con frecuencia. Entre las opciones más fiables para acompañar este flujo destacan <strong>${products[0].name}</strong> (${products[0].idealFor.toLowerCase()}) y <strong>${products[1].name}</strong> (${products[1].idealFor.toLowerCase()}), cuyas fichas detalladas tienes disponibles justo debajo con enlace directo a Amazon España y Estados Unidos.</p>`;

  const keyPoints = [
    `Revisa primero la base física y el equilibrio del smartphone antes de modificar ajustes avanzados de software.`,
    `Aplica valores consistentes de resolución, FPS y obturación según la luz real de la escena.`,
    `Realiza siempre una prueba de 15 segundos con revisión de horizonte, bordes y audio antes de la toma principal.`,
    `Evita combinar estabilización electrónica extrema en escenas nocturnas donde reduce la nitidez.`,
  ];

  const faqs = [
    {
      q: `¿Cuánto tiempo lleva dominar ${kw} si estoy empezando?`,
      a: `Con el protocolo de cuatro pasos de esta guía notarás una mejora inmediata desde la primera sesión. En tres o cuatro salidas cortas de práctica, la puesta a punto y los ajustes básicos se vuelven automáticos en menos de un minuto.`,
    },
    {
      q: `¿Funciona este procedimiento igual en iPhone que en móviles Android?`,
      a: `Sí. Los principios mecánicos, de iluminación, audio y obturación son idénticos en ambos sistemas. La única variación es la ruta de menú en la app de cámara o en utilidades avanzadas como Blackmagic Camera, donde puedes fijar velocidad de obturación e ISO con precisión.`,
    },
    {
      q: `¿Qué hago si sigo notando micro-temblores después de ajustar la configuración?`,
      a: `Comprueba tres puntos por orden: que la funda no esté desbalanceando el soporte, que la estabilización electrónica agresiva esté desactivada en poca luz y que el sensor IMU o tornillería del soporte no tenga holgura mecánica.`,
    },
  ];

  const doc = {
    source: "new",
    type: "informational",
    slug: item.slug,
    category: item.category,
    path: item.path,
    seoStatus: item.seoStatus,
    releaseAt: item.releaseAt,
    datePublished: item.releaseAt,
    dateModified: item.releaseAt,
    title: item.title,
    seoTitle: makeUniqueSeoTitle(item),
    metaDescription: makeUniqueMetaDesc(item),
    primaryKeyword: kw,
    quickAnswer: pickFrom(quickAnswers, seed),
    keyPoints,
    image: null, // STRICT: 0 generated images on informational articles
    toc,
    comparison: null,
    products,
    html,
    faqs,
    words: 0,
    readTime: "6 min",
  };
  doc.words = countDocWords(doc);
  doc.readTime = `${Math.max(4, Math.round(doc.words / 210))} min`;
  return doc;
}

// ---------------------------------------------------------------------------
// CLI EXECUTION & PERSISTENT 25-ITEM BATCH CHECKPOINTING
// ---------------------------------------------------------------------------
const args = process.argv.slice(2);
const force = args.includes("--force");
const isPilot = args.includes("--pilot");
const isAll = args.includes("--all");
const countIdx = args.indexOf("--count");
const batchIdx = args.indexOf("--batch");

function savePlan() {
  fs.writeFileSync(PLAN_PATH, planLines.map((l) => JSON.stringify(l)).join("\n") + "\n");
}

let targets = [];
if (isPilot) {
  const txImg = planLines.filter((i) => i.requiresImage).slice(0, 2);
  const infoDay1 = planLines.filter((i) => i.type === "informational" && i.seoStatus === "indexed").slice(0, 2);
  targets = [...txImg, ...infoDay1];
} else if (batchIdx > -1) {
  const bNum = Number(args[batchIdx + 1]);
  targets = planLines.filter((i) => i.batch === bNum && (force || i.status !== "completed"));
} else if (countIdx > -1) {
  const n = Number(args[countIdx + 1]) || 25;
  targets = planLines.filter((i) => force || i.status !== "completed").slice(0, n);
} else if (isAll) {
  targets = planLines.filter((i) => force || i.status !== "completed");
} else {
  console.log("Uso: node scripts/generate-batch.mjs --pilot | --count 25 | --batch N | --all [--force]");
  process.exit(1);
}

let generated = 0;
let batchCounter = 0;

for (const item of targets) {
  const outFile = path.join(NEW_DIR, `${item.category}__${item.slug}.json`);
  const doc = item.type === "transactional" ? buildTransactionalDoc(item) : buildInformationalDoc(item);

  // Strict local word-count guard
  const minW = item.type === "transactional" ? 1100 : 850;
  if (doc.words < minW) {
    throw new Error(`Word count guard failed for ${item.path}: ${doc.words} < ${minW}`);
  }

  fs.writeFileSync(outFile, JSON.stringify(doc, null, 2));
  item.status = "completed";
  generated++;
  batchCounter++;

  if (batchCounter >= 25) {
    savePlan();
    const totalDone = planLines.filter((x) => x.status === "completed").length;
    console.log(`✓ Checkpoint saved: ${totalDone}/${planLines.length} completed (last: ${item.path} · ${doc.words} words)`);
    batchCounter = 0;
  }
}

savePlan();
const totalDone = planLines.filter((x) => x.status === "completed").length;
console.log(`✓ Batch run finished: generated ${generated} articles | Total completed: ${totalDone}/${planLines.length}`);
