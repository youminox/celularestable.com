import type { Metadata } from "next";
import LegalPageShell from "@/components/LegalPageShell";
import { OWNER_CITY, OWNER_EMAIL, OWNER_NAME, SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: "Política de Cookies | CelularEstable",
  description:
    "Información sobre las cookies técnicas, preferencias locales y cookies publicitarias de terceros empleadas en CelularEstable.com.",
  alternates: { canonical: `${SITE_URL}/politica-de-cookies/` },
};

export default function PoliticaCookiesPage() {
  return (
    <LegalPageShell
      eyebrow="Transparencia Digital"
      title="Política de Cookies"
      description="Detalle claro de las cookies y almacenamiento local usados por celularestable.com."
    >
      <p>
        Esta web, propiedad de <strong>{OWNER_NAME}</strong> ({OWNER_CITY}, contacto{" "}
        <a href={`mailto:${OWNER_EMAIL}`}>{OWNER_EMAIL}</a>), utiliza cookies y almacenamiento local
        del navegador para recordar tu región preferida de tienda Amazon (España o Estados Unidos),
        mantener la sesión del chat técnico y mostrar anuncios mediante Google AdSense.
      </p>

      <h2>Tipos de cookies empleadas</h2>
      <ul>
        <li>
          <strong>Técnicas y de preferencias locales:</strong> guardan tu selección de tienda Amazon
          (<code>ce_amazon_region</code>) y el identificador anónimo de conversación del chat (
          <code>ce_visitor_id</code>).
        </li>
        <li>
          <strong>Publicitarias de terceros (Google AdSense):</strong> gestionadas por Google para
          controlar la frecuencia de anuncios, prevenir fraude y mostrar publicidad personalizada o
          no personalizada según tu configuración.
        </li>
        <li>
          <strong>Afiliación de Amazon:</strong> cuando haces clic en un botón de producto, Amazon
          puede asignar una cookie en su propio dominio para atribuir la recomendación.
        </li>
      </ul>

      <h2>Cómo desactivar o eliminar cookies</h2>
      <p>
        Puedes bloquear o borrar las cookies desde los ajustes de Chrome, Safari, Firefox o Edge en
        cualquier momento. La desactivación de cookies publicitarias no impide leer ninguna guía de
        CelularEstable.
      </p>
    </LegalPageShell>
  );
}
