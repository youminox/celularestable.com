import Link from "next/link";
import { SITE_URL } from "@/lib/site";

export interface Crumb {
  name: string;
  href?: string;
}

export function JsonLd({ data }: { data: Record<string, unknown> }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }}
    />
  );
}

export default function Breadcrumbs({ items }: { items: Crumb[] }) {
  const schema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((c, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: c.name,
      ...(c.href ? { item: c.href.startsWith("http") ? c.href : `${SITE_URL}${c.href}` } : {}),
    })),
  };

  return (
    <>
      <JsonLd data={schema} />
      <nav aria-label="Migas de pan" className="mb-5 text-xs sm:text-sm text-slate-500">
        <ol className="flex flex-wrap items-center gap-1.5">
          {items.map((c, i) => {
            const last = i === items.length - 1;
            return (
              <li key={`${c.name}-${i}`} className="flex items-center gap-1.5">
                {i > 0 && <span aria-hidden className="text-slate-400">/</span>}
                {c.href && !last ? (
                  <Link href={c.href} className="hover:text-cyan-700 transition-colors font-medium">
                    {c.name}
                  </Link>
                ) : (
                  <span className="font-semibold text-slate-700" aria-current="page">
                    {c.name}
                  </span>
                )}
              </li>
            );
          })}
        </ol>
      </nav>
    </>
  );
}
