import Link from "next/link";
import { AMAZON_DISCLOSURE, OWNER_EMAIL } from "@/lib/site";

const SILOS_1 = [
  { href: "/guias/", label: "Gimbals de 3 Ejes" },
  { href: "/resenas/", label: "Reseñas y Comparativas" },
  { href: "/tripodes-ia/", label: "Trípodes con Seguimiento IA" },
  { href: "/selfie-sticks/", label: "Selfie Sticks y Grips MagSafe" },
  { href: "/soportes-antivibracion/", label: "Soportes Moto, Bici y Auto" },
  { href: "/rigs-cine-movil/", label: "Jaulas, Rigs y Filtros ND" },
];

const SILOS_2 = [
  { href: "/audio-movil/", label: "Micrófonos para Gimbal" },
  { href: "/iluminacion-movil/", label: "Luces LED y Kits Vlogging" },
  { href: "/problemas/", label: "Calibración y Solución de Fallos" },
  { href: "/usos/", label: "Técnicas de Grabación Móvil" },
  { href: "/apps/", label: "Apps de Grabación y Control" },
  { href: "/#verificador", label: "Verificador de Payload" },
];

const LEGAL = [
  { href: "/sobre-nosotros/", label: "Sobre Nosotros y Metodología" },
  { href: "/contacto/", label: "Contacto" },
  { href: "/aviso-legal/", label: "Aviso Legal" },
  { href: "/politica-de-privacidad/", label: "Política de Privacidad" },
  { href: "/politica-de-cookies/", label: "Política de Cookies" },
  { href: "/terminos-y-condiciones/", label: "Términos y Condiciones" },
  { href: "/aviso-afiliados-amazon/", label: "Aviso de Afiliados de Amazon" },
];

export default function Footer() {
  return (
    <footer className="border-t border-slate-800 bg-[#070b14] text-slate-300">
      <div className="wrap py-16">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          <div>
            <Link href="/" className="font-display text-xl font-extrabold text-white">
              Celular<span className="text-cyan-400">Estable</span>
            </Link>
            <p className="mt-3 text-sm leading-relaxed text-slate-400">
              Laboratorio editorial independiente especializado en estabilizadores de 3 ejes,
              trípodes IA, soportes antivibración y equipamiento real de videografía móvil.
            </p>
            <p className="mt-4 text-xs leading-relaxed text-slate-300">
              Esta web es Propiedad de{" "}
              <Link
                href="/carlos-eden-lingan-borja/"
                className="font-semibold text-white underline decoration-cyan-400/80 underline-offset-4 transition-colors hover:text-cyan-300"
              >
                CARLOS EDEN LINGAN BORJA
              </Link>
              . Contacto:{" "}
              <a href={`mailto:${OWNER_EMAIL}`} className="underline hover:text-cyan-400">
                {OWNER_EMAIL}
              </a>
            </p>
          </div>

          <div>
            <h3 className="text-xs font-extrabold uppercase tracking-widest text-cyan-400">
              Estabilización y Soportes
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              {SILOS_1.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="hover:text-white transition-colors">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-extrabold uppercase tracking-widest text-cyan-400">
              Producción y Soporte
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              {SILOS_2.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="hover:text-white transition-colors">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-extrabold uppercase tracking-widest text-cyan-400">
              Transparencia y Legal
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              {LEGAL.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="hover:text-white transition-colors">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-12 border-t border-slate-800/90 pt-6 text-xs leading-relaxed text-slate-400 flex flex-col sm:flex-row justify-between gap-4">
          <p>{AMAZON_DISCLOSURE}</p>
          <p className="shrink-0 text-slate-500">
            © {new Date().getFullYear()} CelularEstable.com
          </p>
        </div>
      </div>
    </footer>
  );
}
