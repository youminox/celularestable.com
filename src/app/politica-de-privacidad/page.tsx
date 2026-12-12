import type { Metadata } from "next";
import LegalPageShell from "@/components/LegalPageShell";
import { OWNER_CITY, OWNER_EMAIL, OWNER_NAME, SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: "Política de Privacidad | CelularEstable",
  description:
    "Política de privacidad y tratamiento de datos personales de CelularEstable.com, publicidad de Google AdSense, chat IA y derechos del usuario.",
  alternates: { canonical: `${SITE_URL}/politica-de-privacidad/` },
};

export default function PoliticaPrivacidadPage() {
  return (
    <LegalPageShell
      eyebrow="Protección de Datos"
      title="Política de Privacidad"
      description="Cómo protegemos y tratamos la información durante tu navegación en CelularEstable.com."
    >
      <h2>1. Responsable del tratamiento</h2>
      <p>
        La web <strong>https://celularestable.com/</strong> pertenece a{" "}
        <strong>{OWNER_NAME}</strong>, domiciliado en <strong>{OWNER_CITY}</strong>, email de
        contacto <a href={`mailto:${OWNER_EMAIL}`}>{OWNER_EMAIL}</a>.
      </p>

      <h2>2. Datos recopilados y finalidad</h2>
      <ul>
        <li>
          <strong>Navegación y publicidad (Google AdSense):</strong> Google y sus socios pueden usar
          cookies o identificadores para mostrar anuncios relevantes y medir su rendimiento. Puedes
          gestionar tus preferencias en la configuración de anuncios de Google.
        </li>
        <li>
          <strong>Asistente de Chat IA:</strong> Cuando interactúas voluntariamente con el chat
          online, almacenamos únicamente el texto de la consulta y un identificador anónimo local de
          sesión para responder tus dudas técnicas sobre estabilizadores y mejorar nuestras guías. No
          introduzcas contraseñas, datos bancarios ni información sensible en el chat.
        </li>
        <li>
          <strong>Contacto por correo electrónico:</strong> Los correos enviados a {OWNER_EMAIL} se
          utilizan únicamente para atender tu solicitud.
        </li>
      </ul>

      <h2>3. Enlaces externos y afiliación</h2>
      <p>
        Al hacer clic en enlaces hacia Amazon.com o Amazon.es abandonas nuestro sitio y pasas a la
        política de privacidad propia de Amazon.
      </p>

      <h2>4. Derechos del usuario</h2>
      <p>
        Puedes solicitar en cualquier momento acceso, rectificación o supresión de tus datos
        escribiendo a <a href={`mailto:${OWNER_EMAIL}`}>{OWNER_EMAIL}</a>.
      </p>
    </LegalPageShell>
  );
}
