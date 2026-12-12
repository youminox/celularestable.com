import Header from "./Header";
import Footer from "./Footer";
import Breadcrumbs from "./Breadcrumbs";

export default function LegalPageShell({
  title,
  eyebrow,
  description,
  children,
}: {
  title: string;
  eyebrow: string;
  description: string;
  children: React.ReactNode;
}) {
  return (
    <>
      <Header variant="light" />
      <main className="pb-20">
        <section className="border-b border-slate-200 bg-white pt-10 pb-10">
          <div className="wrap max-w-3xl">
            <Breadcrumbs items={[{ name: "Inicio", href: "/" }, { name: title }]} />
            <span className="eyebrow">{eyebrow}</span>
            <h1 className="mt-2 font-display text-3xl sm:text-4xl font-extrabold text-slate-950">
              {title}
            </h1>
            <p className="mt-3 text-base text-slate-600">{description}</p>
          </div>
        </section>
        <div className="wrap max-w-3xl pt-8 prose-article">{children}</div>
      </main>
      <Footer />
    </>
  );
}
