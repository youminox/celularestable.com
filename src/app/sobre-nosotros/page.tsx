import type { Metadata } from "next";
import Link from "next/link";
import LegalPageShell from "@/components/LegalPageShell";
import { OWNER_CITY, OWNER_EMAIL, OWNER_NAME, SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: "Sobre Nosotros y Metodología Editorial | CelularEstable",
  description:
    "Conoce al equipo editorial de CelularEstable y nuestra metodología técnica para evaluar gimbals, trípodes IA, soportes antivibración y audio móvil.",
  alternates: { canonical: `${SITE_URL}/sobre-nosotros/` },
};

export default function SobreNosotrosPage() {
  return (
    <LegalPageShell
      eyebrow="E-E-A-T · Metodología y Transparencia"
      title="Sobre Nosotros y Metodología de Análisis"
      description="Cómo evaluamos estabilizadores de 3 ejes, soportes antivibración y accesorios de grabación móvil sin métricas inventadas."
    >
      <p>
        <strong>CelularEstable.com</strong> es una publicación digital independiente en español
        dedicada exclusivamente a la estabilización de video móvil y al equipamiento para creadores
        que graban con smartphone. La web pertenece a <strong>{OWNER_NAME}</strong>, domiciliado en{" "}
        <strong>{OWNER_CITY}</strong>, con correo de contacto{" "}
        <a href={`mailto:${OWNER_EMAIL}`}>{OWNER_EMAIL}</a>.
      </p>

      <h2>Nuestra metodología técnica de evaluación</h2>
      <p>
        En un mercado saturado de listados genéricos que repiten fichas comerciales, estructuramos
        cada comparativa y guía de solución de fallos sobre cuatro ejes medibles:
      </p>
      <ul>
        <li>
          <strong>Carga útil real (payload en gramos) y margen de torque:</strong> contrastamos el
          peso real de smartphones actuales (como iPhone Pro Max o Samsung Galaxy Ultra) sumando
          funda MagSafe (+35–45 g), filtros ND (+30–40 g) y receptores inalámbricos (+18–25 g) frente
          a la capacidad de motores brushless de cada modelo.
        </li>
        <li>
          <strong>Estabilidad en 3 ejes y amortiguación mecánica OIS:</strong> diferenciamos la
          estabilización motorizada (Pan, Tilt, Roll) de la protección mecánica frente a vibraciones
          de alta frecuencia en motocicletas y bicicletas.
        </li>
        <li>
          <strong>Paridad de aplicaciones iOS vs Android:</strong> documentamos de forma honesta qué
          funciones dependen de Apple DockKit o de la app propietaria (DJI Mimo, Insta360, ZY Cami,
          Hohem Joy) y cuándo conviene un sensor de seguimiento IA por hardware independiente.
        </li>
        <li>
          <strong>Autonomía efectiva y ergonomía:</strong> evaluamos la duración real con Bluetooth y
          luz LED activos, el tamaño plegado, la rapidez de cambio vertical para Reels/TikTok y la
          calidad de las pinzas.
        </li>
      </ul>

      <h2>Independencia editorial y monetización</h2>
      <p>
        CelularEstable se financia mediante publicidad gestionada por Google AdSense y enlaces de
        afiliado del Programa de Afiliados de Amazon en Estados Unidos y España. Ningún fabricante
        paga por aparecer en una posición destacada ni aprueba nuestras recomendaciones antes de su
        publicación. Puedes revisar el detalle completo en nuestro{" "}
        <Link href="/aviso-afiliados-amazon/">Aviso de Afiliados de Amazon</Link>.
      </p>
    </LegalPageShell>
  );
}
