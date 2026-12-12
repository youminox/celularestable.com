import Image from "next/image";
import Link from "next/link";
import type { ArticleIndexEntry, Category } from "@/lib/content";

export default function ArticleCard({
  article,
  category,
  priority = false,
}: {
  article: ArticleIndexEntry;
  category?: Category;
  priority?: boolean;
}) {
  const isTx = article.type === "transactional";

  return (
    <Link
      href={article.path}
      className="card spot group flex flex-col overflow-hidden"
    >
      {article.image && (
        <div className="relative aspect-[16/9] w-full overflow-hidden bg-slate-900">
          <Image
            src={article.image.src}
            alt={article.image.alt}
            width={article.image.width || 1200}
            height={article.image.height || 675}
            priority={priority}
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 380px"
            className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]"
          />
          <span className="absolute left-3 top-3 rounded-full bg-slate-950/80 px-2.5 py-1 text-[11px] font-bold text-cyan-300 backdrop-blur">
            {category?.shortName || article.category}
          </span>
        </div>
      )}

      <div className="flex flex-1 flex-col p-5">
        <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold uppercase tracking-wider">
          {!article.image && (
            <span className="rounded-full bg-cyan-50 px-2.5 py-0.5 text-cyan-800 border border-cyan-200/70">
              {category?.shortName || article.category}
            </span>
          )}
          <span
            className={`rounded-full px-2.5 py-0.5 ${
              isTx
                ? "bg-amber-100/90 text-amber-900"
                : "bg-slate-100 text-slate-600"
            }`}
          >
            {isTx ? "Comparativa" : "Guía técnica"}
          </span>
          <span className="text-slate-400">{article.readTime}</span>
        </div>

        <h3 className="mt-3 font-display text-lg font-extrabold leading-snug text-slate-900 group-hover:text-cyan-700 transition-colors">
          {article.title}
        </h3>

        <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-slate-600">
          {article.metaDescription || article.quickAnswer}
        </p>

        <div className="mt-auto pt-4 flex items-center justify-between text-xs font-bold text-cyan-700">
          <span>Leer análisis completo</span>
          <span className="transition-transform group-hover:translate-x-1" aria-hidden>
            →
          </span>
        </div>
      </div>
    </Link>
  );
}
