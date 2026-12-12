import type { Metadata } from "next";
import LegalPageShell from "@/components/LegalPageShell";
import { OWNER_CITY, OWNER_EMAIL, OWNER_NAME, SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: "Términos y Condiciones | CelularEstable",
  description:
    "Términos y condiciones de uso de las guías, herramientas interactivas y chat técnico de CelularEstable.com.",
  alternates: { canonical: `${SITE_URL}/terminos-y-condiciones/` },
};

export default function TerminosCondicionesPage() {
  return (
    <LegalPageShell
      eyebrow="Condiciones de Uso"
      title="Términos y Condiciones"
      description="Reglas de acceso y uso responsable de los contenidos y calculadoras de celularestable.com."
    >
      <p>
        El acceso y uso del sitio web <strong>https://celularestable.com/</strong>, titularidad de{" "}
        <strong>{OWNER_NAME}</strong> ({OWNER_CITY}, <a href={`mailto:${OWNER_EMAIL}`}>{OWNER_EMAIL}</a>
        ), implica la aceptación de los presentes términos de uso.
      </p>

      <h2>1. Carácter informativo de las guías y herramientas</h2>
      <p>
        El Verificador de Compatibilidad y Payload, los análisis comparativos y las respuestas del
        asistente IA tienen carácter estrictamente orientativo. Antes de acoplar un smartphone a un
        gimbal, motocicleta o soporte externo, verifica siempre las instrucciones de seguridad y
        límites de peso oficiales de cada fabricante.
      </p>

      <h2>2. Compras en tiendas de terceros</h2>
      <p>
        CelularEstable no vende productos directamente ni gestiona cobros, envíos o devoluciones.
        Todas las transacciones realizadas a través de enlaces salientes hacia Amazon.com o
        Amazon.es se rigen por los términos y garantías del comercio de destino.
      </p>

      <h2>3. Uso permitido</h2>
      <p>
        Queda prohibida la reproducción masiva automatizada o copia íntegra de nuestros artículos y
        bases de datos sin autorización escrita previa de {OWNER_NAME}.
      </p>
    </LegalPageShell>
  );
}
