import type { Metadata } from "next";
import LegalPageShell from "@/components/LegalPageShell";
import {
  AMAZON_DISCLOSURE,
  AMAZON_TAG_ES,
  AMAZON_TAG_US,
  OWNER_CITY,
  OWNER_EMAIL,
  OWNER_NAME,
  SITE_URL,
} from "@/lib/site";

export const metadata: Metadata = {
  title: "Aviso de Afiliados de Amazon | CelularEstable",
  description:
    "Divulgación transparente de participación en el Programa de Afiliados de Amazon USA y Amazon España en CelularEstable.com.",
  alternates: { canonical: `${SITE_URL}/aviso-afiliados-amazon/` },
};

export default function AvisoAfiliadosPage() {
  return (
    <LegalPageShell
      eyebrow="Transparencia Comercial"
      title="Aviso de Afiliados de Amazon"
      description="Información clara sobre los enlaces patrocinados a Amazon.com y Amazon.es en este sitio."
    >
      <p>
        <strong>{AMAZON_DISCLOSURE}</strong>
      </p>
      <p>
        <strong>CelularEstable.com</strong>, propiedad de <strong>{OWNER_NAME}</strong> (domiciliado
        en <strong>{OWNER_CITY}</strong>, correo{" "}
        <a href={`mailto:${OWNER_EMAIL}`}>{OWNER_EMAIL}</a>), participa en el Programa de Afiliados
        de Amazon Services LLC y Amazon EU, programas de publicidad para afiliados diseñados para
        ofrecer a sitios web un medio para obtener comisiones por publicidad mediante enlaces hacia{" "}
        <strong>Amazon.com</strong> (identificador <code>{AMAZON_TAG_US}</code>) y{" "}
        <strong>Amazon.es</strong> (identificador <code>{AMAZON_TAG_ES}</code>).
      </p>

      <h2>¿Aumenta el precio del producto para ti?</h2>
      <p>
        No. El precio que ves en Amazon es exactamente el mismo tanto si llegas desde nuestros
        enlaces como si buscas el producto por tu cuenta. Todos los enlaces salientes hacia Amazon
        están identificados mediante el atributo técnico <code>rel=&quot;nofollow sponsored&quot;</code>.
      </p>

      <h2>Criterio editorial independiente</h2>
      <p>
        La inclusión de un gimbal, trípode IA, soporte antivibración, micrófono o luz LED en nuestras
        tablas responde únicamente a criterios técnicos (carga útil en gramos, autonomía,
        compatibilidad iOS/Android y fiabilidad mecánica) y nunca a comisiones de terceros.
      </p>
    </LegalPageShell>
  );
}
