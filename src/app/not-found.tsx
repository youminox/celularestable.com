import Link from "next/link";
import Header from "@/components/Header";
import Footer from "@/components/Footer";

export default function NotFound() {
  return (
    <>
      <Header variant="light" />
      <main className="wrap py-24 text-center max-w-2xl">
        <p className="eyebrow justify-center">Error 404</p>
        <h1 className="mt-3 font-display text-4xl font-extrabold text-slate-950">
          Página no encontrada
        </h1>
        <p className="mt-4 text-base text-slate-600">
          La ruta solicitada no existe o fue consolidada dentro de nuestras guías actualizadas de
          gimbals y videografía móvil.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link href="/" className="btn btn-primary">
            Volver a la portada
          </Link>
          <Link href="/guias/" className="btn btn-ghost">
            Explorar guías de estabilizadores
          </Link>
        </div>
      </main>
      <Footer />
    </>
  );
}
