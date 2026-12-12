import type { Metadata } from "next";
import LegalPageShell from "@/components/LegalPageShell";
import { OWNER_CITY, OWNER_EMAIL, OWNER_NAME, SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: "Aviso Legal | CelularEstable",
  description:
    "Información legal identificativa del titular de CelularEstable.com, propiedad intelectual y condiciones generales de acceso.",
  alternates: { canonical: `${SITE_URL}/aviso-legal/` },
};

export default function AvisoLegalPage() {
  return (
    <LegalPageShell
      eyebrow="Información Legal"
      title="Aviso Legal"
      description="Datos identificativos del titular y condiciones generales de uso del dominio celularestable.com."
    >
      <h2>1. Datos identificativos del titular</h2>
      <p>
        El presente sitio web <strong>https://celularestable.com/</strong> pertenece a{" "}
        <strong>{OWNER_NAME}</strong>, domiciliado en <strong>{OWNER_CITY}</strong>, con dirección
        de correo electrónico de contacto <a href={`mailto:${OWNER_EMAIL}`}>{OWNER_EMAIL}</a>.
      </p>

      <h2>2. Finalidad del sitio web</h2>
      <p>
        CelularEstable ofrece contenido informativo, análisis técnicos, comparativas y guías de uso
        sobre estabilizadores para smartphone (gimbals), trípodes con seguimiento facial IA, soportes
        antivibración, jaulas de cine móvil, audio e iluminación portátil.
      </p>

      <h2>3. Propiedad intelectual</h2>
      <p>
        Todos los textos, estructuras comparativas, tablas, diseños y código fuente originales
        publicados en este dominio pertenecen a {OWNER_NAME} o cuentan con licencia legítima de uso.
        Las marcas comerciales citadas (DJI, Insta360, Zhiyun, Hohem, Apple, Samsung, Ulanzi,
        SmallRig, Quad Lock, Amazon, entre otras) pertenecen a sus respectivos propietarios y se
        mencionan únicamente con fines informativos y comparativos.
      </p>

      <h2>4. Exclusión de responsabilidad</h2>
      <p>
        Los precios, disponibilidad y especificaciones de terceros mostrados en tiendas externas
        pueden variar sin previo aviso. Verifica siempre las especificaciones finales y condiciones
        de garantía en la página oficial del vendedor antes de confirmar cualquier compra.
      </p>
    </LegalPageShell>
  );
}
