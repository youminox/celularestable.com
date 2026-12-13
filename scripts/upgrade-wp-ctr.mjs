#!/usr/bin/env node
/**
 * Upgrades all 53 surviving WordPress articles in content/wp/*.json with
 * clean, keyword-frontloaded, high-CTR titles, seoTitle (48–62 chars),
 * and metaDescription (135–160 chars) backed by real GSC query/CTR data.
 */
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const WP_DIR = path.join(ROOT, "content", "wp");

const OVERRIDES = {
  "apps__aplicaciones-compatibles-con-gimbals-android.json": {
    title: "Aplicaciones compatibles con gimbals en Android: guía de configuración 4K y 60 fps",
    seoTitle: "Apps compatibles con gimbals en Android: guía 4K60",
    metaDescription:
      "Descubre las mejores apps compatibles con gimbals en Android (DJI Mimo, Insta360, Hohem Joy y Blackmagic) y cómo activar grabación 4K a 60 fps sin cortes.",
  },
  "apps__apps-controlar-gimbal-bluetooth.json": {
    title: "Apps gratuitas para controlar tu gimbal por Bluetooth sin perder calidad de cámara",
    seoTitle: "Apps gratuitas para controlar gimbal por Bluetooth",
    metaDescription:
      "Compara las mejores apps gratuitas para controlar tu estabilizador por Bluetooth en Android y iPhone: disparo, zoom, seguimiento facial y permisos clave.",
  },
  "apps__mejores-apps-para-estabilizadores-de-celular.json": {
    title: "Mejores apps para grabar con estabilizador de celular en Android y iPhone",
    seoTitle: "Mejores apps para estabilizadores de celular (iOS/Android)",
    metaDescription:
      "Guía actualizada con las mejores apps para grabar con gimbal en iPhone y Android: control manual ISO/obturación, seguimiento IA y compatibilidad 4K.",
  },
  "guias__como-conectar-gimbal-celular-bluetooth.json": {
    title: "Cómo conectar y emparejar un gimbal al celular por Bluetooth en Android e iPhone",
    seoTitle: "Cómo conectar un gimbal al celular por Bluetooth",
    metaDescription:
      "Aprende cómo conectar y emparejar cualquier gimbal al celular por Bluetooth en Android e iPhone paso a paso: permisos, app oficial y solución de fallos.",
  },
  "guias__como-configurar-estabilizador-para-celular.json": {
    title: "Cómo configurar un estabilizador para celular paso a paso desde el primer encendido",
    seoTitle: "Cómo configurar un estabilizador para celular paso a paso",
    metaDescription:
      "Configura tu estabilizador para celular desde cero: equilibrado físico con motores apagados, calibración IMU, modos PF/PTF/Lock y ajustes de cámara 4K.",
  },
  "guias__comparativa-dji-osmo-vs-zhiyun-smooth.json": {
    title: "DJI Osmo Mobile vs Zhiyun Smooth: comparativa técnica real y cuál elegir",
    seoTitle: "DJI Osmo Mobile vs Zhiyun Smooth: comparativa real",
    metaDescription:
      "Duelo técnico DJI Osmo Mobile vs Zhiyun Smooth: comparamos motores, carga máxima en gramos, seguimiento IA, batería y apps en iPhone y Android.",
  },
  "guias__diferencias-gimbals-2-y-3-ejes.json": {
    title: "Diferencias entre gimbals de 2 y 3 ejes: cuál compensa realmente en video móvil",
    seoTitle: "Diferencias entre gimbals de 2 y 3 ejes: cuál elegir",
    metaDescription:
      "Comparamos estabilizadores de 2 ejes frente a gimbals de 3 ejes: control del eje Pan, fluidez al caminar, peso, precio y cuál conviene según tus planos.",
  },
  "guias__estabilizador-optico-ois-eis-celular.json": {
    title: "Qué es el estabilizador de un celular (OIS vs EIS) y en qué se diferencia de un gimbal",
    seoTitle: "Estabilizador OIS vs EIS en celular: qué es y gimbal",
    metaDescription:
      "Explicación clara de qué es el estabilizador óptico (OIS) y electrónico (EIS) de un celular, cuándo conviene desactivar el EIS y qué aporta un gimbal.",
  },
  "guias__estabilizadores-compatibles-con-gopro-y-celulares.json": {
    title: "Mejores estabilizadores compatibles con GoPro y celulares: comparativa y adaptadores",
    seoTitle: "Estabilizadores compatibles con GoPro y celular: Top 5",
    metaDescription:
      "Comparativa de estabilizadores híbridos compatibles con GoPro, cámaras de acción y celulares: carga máxima en gramos, adaptadores de montaje y precios.",
  },
  "guias__estabilizadores-con-control-por-gestos.json": {
    title: "Estabilizadores con control por gestos y seguimiento manos libres: guía real",
    seoTitle: "Estabilizadores con control por gestos y seguimiento IA",
    metaDescription:
      "Conoce los mejores estabilizadores con control por gestos y seguimiento facial sin tocar el móvil: sensores ópticos nativos vs app en iPhone y Android.",
  },
  "guias__estabilizadores-para-grabacion-en-4k.json": {
    title: "Mejores estabilizadores para grabación en 4K a 60 fps con iPhone y Android",
    seoTitle: "Estabilizadores para grabar en 4K60 con celular: guía",
    metaDescription:
      "Cómo elegir un estabilizador compatible con grabación 4K a 60 fps real: modelos con seguimiento sin app, carga útil para gama alta y ajustes de cámara.",
  },
  "guias__estabilizadores-resistentes-al-agua.json": {
    title: "Estabilizadores resistentes al agua y salpicaduras para celular: opciones y protección",
    seoTitle: "Estabilizadores resistentes al agua para celular: guía",
    metaDescription:
      "Analizamos estabilizadores resistentes a salpicaduras (IPX4) y soluciones seguras para grabar bajo lluvia o cerca del mar con celular sin dañar motores.",
  },
  "guias__gimbals-ideales-para-principiantes.json": {
    title: "Mejores gimbals para principiantes: fáciles de equilibrar y listos en segundos",
    seoTitle: "Mejores gimbals para principiantes: guía de compra",
    metaDescription:
      "Selección de los mejores gimbals fáciles de usar para empezar a grabar con celular: pinza magnética rápida, modos guiados, peso ligero y buen precio.",
  },
  "guias__los-estabilizadores-mas-economicos-del-mercado.json": {
    title: "Los estabilizadores para celular más económicos que sí estabilizan bien",
    seoTitle: "Estabilizadores para celular económicos: mejores baratos",
    metaDescription:
      "Comparamos los estabilizadores para celular baratos que realmente cumplen: peso soportado, estabilidad de 3 ejes vs 1 eje, batería real y modelos en Amazon.",
  },
  "guias__mejores-estabilizadores-para-celular.json": {
    title: "Mejores estabilizadores para celular: comparativa técnica de gimbals de 3 ejes",
    seoTitle: "Mejores estabilizadores para celular: comparativa 3 ejes",
    metaDescription:
      "Probamos y comparamos los mejores estabilizadores y gimbals para celular: tabla de payload en gramos, autonomía, seguimiento IA y precios en Amazon.",
  },
  "guias__mejores-estabilizadores-para-viajes.json": {
    title: "Mejores estabilizadores plegables para viajes: ligeros, compactos y con batería real",
    seoTitle: "Mejores estabilizadores para viajes: compactos 3 ejes",
    metaDescription:
      "Guía de los mejores gimbals plegables y ligeros para viajar con smartphone: peso en mochila, varilla telescópica, autonomía real y modelos recomendados.",
  },
  "guias__mejores-gimbals-para-vloggers.json": {
    title: "Mejores gimbals para vloggers: seguimiento facial, varilla extensible y audio limpio",
    seoTitle: "Mejores gimbals para vloggers: guía de compra real",
    metaDescription:
      "Comparamos los mejores gimbals para vlogging móvil: seguimiento IA nativo, luz LED integrada, compatibilidad con micrófonos inalámbricos y trípode incluido.",
  },
  "guias__que-es-un-gimbal-y-para-que-sirve.json": {
    title: "Qué es un gimbal para celular, cómo funciona cada eje y cuándo merece la pena",
    seoTitle: "¿Qué es un gimbal para celular y para qué sirve?",
    metaDescription:
      "Descubre qué es un gimbal de 3 ejes para celular, cómo corrige los temblores frente al OIS del teléfono y cuándo vale la pena comprar uno para grabar.",
  },
  "problemas__como-arreglar-un-estabilizador-con-partes-sueltas.json": {
    title: "Cómo arreglar un estabilizador de celular con partes sueltas o ejes con holgura",
    seoTitle: "Cómo arreglar un estabilizador con partes sueltas",
    metaDescription:
      "Revisa y corrige holguras en abrazaderas, pestillos de bloqueo, tornillería 1/4 y brazos de tu gimbal paso a paso sin dañar los motores brushless.",
  },
  "problemas__como-evitar-el-sobrecalentamiento-en-estabilizadores.json": {
    title: "Cómo evitar el sobrecalentamiento en estabilizadores y motores de gimbal",
    seoTitle: "Cómo evitar el sobrecalentamiento en un gimbal celular",
    metaDescription:
      "Evita que los motores de tu estabilizador se calienten y se apaguen: equilibrado exacto, límite de gramos con funda, carga segura y pausas en exteriores.",
  },
  "problemas__como-reparar-un-estabilizador-danado.json": {
    title: "Cómo reparar un estabilizador de celular dañado: diagnóstico y cuándo reemplazarlo",
    seoTitle: "Cómo reparar un estabilizador de celular dañado: guía",
    metaDescription:
      "Protocolo de diagnóstico para un gimbal dañado tras golpes o caídas: prueba de ejes, calibración IMU, revisión de batería y cuándo conviene repararlo.",
  },
  "problemas__como-reparar-un-gimbal-que-no-enciende.json": {
    title: "Gimbal que no enciende: 6 comprobaciones reales para revivir tu estabilizador",
    seoTitle: "Gimbal no enciende: 6 causas y cómo solucionarlo",
    metaDescription:
      "¿Tu estabilizador para celular no enciende? Comprueba cargador 5V/2A, modo reposo profundo de batería, botón de encendido y reinicio de fábrica paso a paso.",
  },
  "problemas__por-que-mi-estabilizador-no-se-calibra-correctamente.json": {
    title: "Por qué mi estabilizador no se calibra correctamente: causas y calibración IMU",
    seoTitle: "Por qué mi estabilizador no se calibra bien: solución",
    metaDescription:
      "Corrige errores de calibración y horizonte torcido en tu gimbal: superficie 100% nivelada, equilibrado previo sin funda, ajuste manual de Roll y firmware.",
  },
  "problemas__por-que-mi-estabilizador-no-sigue-el-movimiento-correctamente.json": {
    title: "Por qué mi estabilizador no sigue el movimiento correctamente: modos y ajustes",
    seoTitle: "Mi estabilizador no sigue el movimiento: cómo arreglarlo",
    metaDescription:
      "Soluciona un gimbal que se queda bloqueado o responde lento: revisa modos Lock/PF/PTF, velocidad de seguimiento (deadband), calibración y bloqueo de ejes.",
  },
  "problemas__por-que-mi-estabilizador-se-apaga-solo.json": {
    title: "Por qué mi estabilizador para celular se apaga solo: 6 causas reales y cómo arreglarlo",
    seoTitle: "¿Por qué mi estabilizador se apaga solo? 6 soluciones",
    metaDescription:
      "¿Tu gimbal o estabilizador de celular se apaga solo a los pocos segundos? Revisa bloqueo de ejes, exceso de peso, equilibrado y batería paso a paso.",
  },
  "problemas__por-que-mi-gimbal-no-conecta-con-el-celular.json": {
    title: "Por qué mi gimbal no conecta con el celular: 7 causas y solución paso a paso",
    seoTitle: "¿Por qué mi gimbal no conecta por Bluetooth? 7 arreglos",
    metaDescription:
      "Resuelve fallos al emparejar tu gimbal con iPhone o Android: reseteo Bluetooth, permisos de ubicación, ahorro de batería y conexión desde la app oficial.",
  },
  "problemas__por-que-mi-gimbal-pierde-la-conexion-bluetooth.json": {
    title: "Por qué mi gimbal pierde la conexión Bluetooth y cómo estabilizar el enlace",
    seoTitle: "Por qué mi gimbal pierde conexión Bluetooth: solución",
    metaDescription:
      "Evita desconexiones Bluetooth al grabar con gimbal en Android e iPhone: exclusión de ahorro energético, interferencias 2.4 GHz y actualización de firmware.",
  },
  "problemas__por-que-mi-gimbal-se-mueve-erraticamente.json": {
    title: "Por qué mi gimbal para celular se mueve erráticamente o gira solo: solución real",
    seoTitle: "¿Por qué mi gimbal se mueve solo o loco? Calibración",
    metaDescription:
      "Corrige un gimbal que gira loco, da tirones o se mueve erráticamente: equilibrado en reposo, calibración IMU en mesa plana y límites reales de peso.",
  },
  "problemas__que-hacer-si-el-estabilizador-no-carga.json": {
    title: "Qué hacer si tu estabilizador para celular no carga: diagnóstico de batería y USB-C",
    seoTitle: "¿Tu estabilizador de celular no carga? Causas y arreglo",
    metaDescription:
      "Soluciona un gimbal o estabilizador que no carga ni sube batería: prueba de cargador 5V/2A, limpieza USB-C, reinicio BMS y diagnóstico real en casa.",
  },
  "problemas__que-hacer-si-el-gimbal-se-resetea-solo.json": {
    title: "Qué hacer si el gimbal se resetea o reinicia solo durante una grabación",
    seoTitle: "Mi gimbal se resetea solo: causas y solución paso a paso",
    metaDescription:
      "Descubre por qué un estabilizador se reinicia solo al grabar: picos de torque por desbalanceo, batería degradada, firmware corrupto y cómo repararlo.",
  },
  "problemas__soluciones-a-vibraciones-en-estabilizadores.json": {
    title: "Soluciones a vibraciones y micro-temblores en estabilizadores de celular",
    seoTitle: "Mi estabilizador vibra: soluciones a temblores de motor",
    metaDescription:
      "Elimina vibraciones y zumbidos en tu gimbal de 3 ejes: reequilibrio del eje Roll, ajuste de fuerza del motor, retirada de funda pesada y contrapesos.",
  },
  "problemas__soluciones-para-estabilizadores-que-no-giran-correctamente.json": {
    title: "Soluciones para estabilizadores de celular que no giran o se traban en un eje",
    seoTitle: "Estabilizador no gira bien o se traba: cómo solucionarlo",
    metaDescription:
      "Arregla un gimbal cuyos motores Pan, Tilt o Roll no giran con fluidez: pestillos de bloqueo, topes mecánicos, cables rozando y recalibración completa.",
  },
  "problemas__soluciones-para-gimbals-con-problemas-de-motor.json": {
    title: "Soluciones para gimbals con problemas de motor, sobrecarga o ruido anormal",
    seoTitle: "Gimbal con problemas de motor o sobrecarga: soluciones",
    metaDescription:
      "Diagnostica ruidos, falta de fuerza o apagados por protección de motor en estabilizadores móviles: cálculo de payload, equilibrado y mantenimiento.",
  },
  "resenas__dji-osmo-mobile-6.json": {
    title: "DJI Osmo Mobile 6: análisis técnico, estabilidad, pros y si sigue mereciendo la pena",
    seoTitle: "DJI Osmo Mobile 6: análisis técnico, pros y opinión real",
    metaDescription:
      "Análisis real del DJI Osmo Mobile 6: peso máximo soportado, ActiveTrack, barra extensible, compatibilidad iPhone y Android y comparativa con OM 7P.",
  },
  "resenas__funsnap-capture-2s.json": {
    title: "Estabilizador FUNSNAP Capture 2S para iPhone y Android: análisis y alternativas",
    seoTitle: "FUNSNAP Capture 2S: análisis real y mejores alternativas",
    metaDescription:
      "Probamos el estabilizador FUNSNAP Capture 2S: torque real, autonomía, aplicación Capture2 y frente a qué modelos modernos conviene compararlo hoy.",
  },
  "resenas__hohem-isteady-m6-kit.json": {
    title: "Hohem iSteady M6 Kit: análisis a fondo del gimbal de 400 g con sensor IA magnético",
    seoTitle: "Hohem iSteady M6 Kit: análisis del gimbal 400 g con IA",
    metaDescription:
      "Análisis técnico del Hohem iSteady M6 Kit: motores de 400 g para celulares pesados, seguimiento IA sin app, luz RGB, 18 h de batería y veredicto real.",
  },
  "resenas__jcrobot-gimbal-plegable.json": {
    title: "Estabilizador JCROBOT plegable para smartphone: análisis técnico y veredicto",
    seoTitle: "Estabilizador JCROBOT plegable: análisis y opinión real",
    metaDescription:
      "Revisión completa del gimbal plegable económico JCROBOT: carga real en gramos, calidad de motores, app Gimbal Pro y alternativas de mejor relación precio.",
  },
  "resenas__ulanzi-el-mejor-soporte-de-video-para-telefono-inteligente.json": {
    title: "Ulanzi U-Rig Pro: análisis del soporte jaula de video con 3 zapatas para smartphone",
    seoTitle: "Ulanzi U-Rig Pro: análisis de la jaula rig para celular",
    metaDescription:
      "Probamos el soporte Ulanzi U-Rig Pro para grabar vídeo móvil: estabilidad a dos manos, 3 zapatas frías para micrófono y luz LED, pros y alternativas.",
  },
  "tripodes-ia__seguimiento-facial-ia-en-estabilizadores.json": {
    title: "Seguimiento facial IA en estabilizadores y trípodes: sensor nativo vs aplicación",
    seoTitle: "Seguimiento facial IA en gimbals y trípodes: cómo funciona",
    metaDescription:
      "Comparamos el seguimiento facial IA por sensor óptico sin app, Apple DockKit y seguimiento por aplicación: precisión, distancia y mejores equipos.",
  },
  "usos__como-balancear-un-estabilizador-de-celular.json": {
    title: "Cómo balancear un estabilizador de celular paso a paso antes de encenderlo",
    seoTitle: "Cómo balancear un estabilizador de celular paso a paso",
    metaDescription:
      "Aprende a equilibrar correctamente tu gimbal con los motores apagados: centrado de pinza, ajuste del brazo Roll, ahorro de batería y cero vibraciones.",
  },
  "usos__como-grabar-bodas-con-gimbal.json": {
    title: "Cómo usar un gimbal para grabar bodas con celular sin perder momentos clave",
    seoTitle: "Cómo grabar bodas con gimbal y celular: guía práctica",
    metaDescription:
      "Guía completa para filmar bodas con smartphone y gimbal de 3 ejes: ajustes 4K, gestión de batería, audio inalámbrico discreto y planos imprescindibles.",
  },
  "usos__como-grabar-cortometrajes-con-gimbal.json": {
    title: "Cómo grabar cortometrajes cinematográficos con celular y gimbal de 3 ejes",
    seoTitle: "Cómo grabar cortometrajes con celular y gimbal: técnica",
    metaDescription:
      "Aplica la regla de obturación 180°, filtros ND, perfiles Log y movimientos controlados de gimbal para rodar cortometrajes cinematográficos con móvil.",
  },
  "usos__como-grabar-videos-cinematograficos-con-un-gimbal.json": {
    title: "Cómo grabar videos cinematográficos con un gimbal para celular: movimientos y FPS",
    seoTitle: "Cómo grabar videos cinematográficos con gimbal celular",
    metaDescription:
      "Domina los 6 movimientos de cine con gimbal móvil (travelling, órbita, reveal, plano rasante), velocidad de obturación y técnica ninja walk sin rebotes.",
  },
  "usos__como-grabar-videos-nocturnos-con-un-gimbal.json": {
    title: "Cómo grabar videos nocturnos nítidos con gimbal para celular sin efecto gelatina",
    seoTitle: "Cómo grabar videos nocturnos con gimbal sin trepidación",
    metaDescription:
      "Evita ruido y efecto gelatina al grabar de noche con gimbal: desactiva EIS extremo, fija 1/50 s o 1/60 s, controla ISO y usa luz LED magnética ligera.",
  },
  "usos__como-mantener-tu-estabilizador-en-buen-estado.json": {
    title: "Cómo mantener y cuidar tu estabilizador para celular para alargar su vida útil",
    seoTitle: "Cómo mantener tu estabilizador de celular en buen estado",
    metaDescription:
      "Checklist de mantenimiento para gimbals: limpieza de juntas y motores, cuidado de la batería al 50%, transporte en estuche EVA y actualizaciones seguras.",
  },
  "usos__como-usar-estabilizadores-en-eventos-en-vivo.json": {
    title: "Cómo usar estabilizadores de celular en eventos en vivo y conciertos sin cortes",
    seoTitle: "Cómo usar un gimbal en eventos en vivo y conciertos",
    metaDescription:
      "Consejos reales para grabar eventos y directos con gimbal: power bank ligero, audio limpio sin saturación, modo seguimiento rápido y control de luz.",
  },
  "usos__como-usar-un-gimbal-para-grabar-en-360-grados.json": {
    title: "Cómo usar un gimbal para grabar en 360 grados, modo Inception y panorámicas",
    seoTitle: "Cómo grabar en 360 grados y modo Inception con gimbal",
    metaDescription:
      "Aprende a configurar giros 360°, modo SpinShot/Inception y panorámicas automáticas en gimbals DJI, Insta360, Hohem y Zhiyun con celular.",
  },
  "usos__consejos-para-usar-gimbals-en-exteriores.json": {
    title: "Consejos prácticos para usar gimbals en exteriores: sol, viento y movimiento",
    seoTitle: "Consejos para usar gimbals en exteriores: viento y sol",
    metaDescription:
      "Graba con estabilizador al aire libre sin fallos: control de viento en motores, filtros ND bajo sol fuerte, bloqueo AE/AF y protección ante polvo.",
  },
  "usos__estabilizadores-para-grabar-deportes.json": {
    title: "Cómo grabar deportes y acción fluida con estabilizador para celular",
    seoTitle: "Cómo grabar deportes y acción con estabilizador celular",
    metaDescription:
      "Configura modo Sport/FPV, 4K a 60 fps (1/120 s) y seguimiento rápido para filmar ciclismo, skate, fútbol y entrenamiento con gimbal de celular.",
  },
  "usos__grabar-naturaleza-y-paisajes-con-gimbal.json": {
    title: "Grabación de naturaleza y paisajes con gimbal: paneos, timelapse y protección",
    seoTitle: "Cómo grabar naturaleza y paisajes con gimbal celular",
    metaDescription:
      "Técnicas para filmar paisajes con smartphone y gimbal: paneos lentos sin tirones, motionlapse programado en trípode y protección frente a humedad.",
  },
  "usos__guia-paso-a-paso-para-calibrar-tu-gimbal.json": {
    title: "Cómo calibrar tu gimbal para celular paso a paso (sensor IMU y horizonte)",
    seoTitle: "Cómo calibrar tu gimbal para celular paso a paso (IMU)",
    metaDescription:
      "Guía exacta para calibrar un estabilizador de celular: nivelación previa, autocalibración del sensor IMU en mesa plana y ajuste fino de horizonte Roll.",
  },
  "usos__tecnicas-para-grabar-videos-en-interiores-con-gimbals.json": {
    title: "7 técnicas esenciales para grabar videos en interiores con gimbal y celular",
    seoTitle: "7 técnicas para grabar en interiores con gimbal celular",
    metaDescription:
      "Mejora tus vídeos en interiores con gimbal: iluminación portátil CRI 95+, recorridos inmobiliarios fluidos sin chocar marcos y ajustes para poca luz.",
  },
  "usos__tips-para-grabar-entrevistas-con-estabilizadores.json": {
    title: "Tips para grabar entrevistas profesionales con estabilizadores de celular",
    seoTitle: "Cómo grabar entrevistas con estabilizador de celular",
    metaDescription:
      "Claves para filmar entrevistas nítidas con smartphone y gimbal: encuadre a altura de ojos, micrófonos inalámbricos ligeros y seguimiento facial estable.",
  },
};

const files = fs.readdirSync(WP_DIR).filter((f) => f.endsWith(".json")).sort();
let updated = 0;

for (const f of files) {
  const ov = OVERRIDES[f];
  if (!ov) {
    throw new Error(`Missing override entry for WP file: ${f}`);
  }
  const abs = path.join(WP_DIR, f);
  const doc = JSON.parse(fs.readFileSync(abs, "utf8"));
  doc.title = ov.title;
  doc.seoTitle = ov.seoTitle;
  doc.metaDescription = ov.metaDescription;
  doc.dateModified = "2026-12-13";
  fs.writeFileSync(abs, JSON.stringify(doc, null, 2));
  updated++;
}

console.log(`✓ Upgraded all ${updated} WordPress articles with high-CTR titles, seoTitle & metaDescription.`);
