import type { Metadata } from "next";
import LegalPageShell from "@/components/LegalPageShell";
import { OWNER_CITY, OWNER_EMAIL, OWNER_NAME, SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: "Contacto | CelularEstable",
  description:
    "Contacta con el equipo editorial y titular de CelularEstable para consultas técnicas, correcciones, colaboraciones o asuntos legales.",
  alternates: { canonical: `${SITE_URL}/contacto/` },
};

export default function ContactoPage() {
  return (
    <LegalPageShell
      eyebrow="Atención Editorial"
      title="Contacto"
      description="Canales directos para dudas sobre guías, correcciones técnicas, privacidad o colaboraciones."
    >
      <p>
        Si deseas proponer la revisión de un estabilizador, reportar una actualización de firmware o
        comunicarte por asuntos editoriales, legales o de privacidad, puedes escribirnos directamente:
      </p>
      <ul>
        <li>
          <strong>Titular del sitio web:</strong> {OWNER_NAME}
        </li>
        <li>
          <strong>Domicilio:</strong> {OWNER_CITY}
        </li>
        <li>
          <strong>Correo electrónico:</strong>{" "}
          <a href={`mailto:${OWNER_EMAIL}`}>{OWNER_EMAIL}</a>
        </li>
      </ul>
      <h2>Consultas rápidas sobre tu equipo</h2>
      <p>
        Para recomendaciones inmediatas según el peso de tu smartphone y tus accesorios, también
        tienes disponible nuestro <strong>Verificador de Payload en la portada</strong> y el{" "}
        <strong>Asesor Gimbals IA</strong> en la esquina inferior derecha.
      </p>
    </LegalPageShell>
  );
}
