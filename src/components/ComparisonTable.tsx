export default function ComparisonTable({
  comparison,
}: {
  comparison: { title?: string; columns: string[]; rows: string[][] } | null;
}) {
  if (!comparison || !comparison.rows?.length) return null;

  return (
    <section className="my-8">
      {comparison.title && (
        <h2 className="font-display text-xl sm:text-2xl font-extrabold text-slate-900 mb-3">
          {comparison.title}
        </h2>
      )}
      <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-2xs">
        <table className="w-full border-collapse text-left text-xs sm:text-sm">
          <thead className="bg-slate-900 text-slate-50">
            <tr>
              {comparison.columns.map((col) => (
                <th key={col} className="px-4 py-3 font-bold whitespace-nowrap">
                  {col}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {comparison.rows.map((row, rIdx) => (
              <tr
                key={rIdx}
                className={rIdx % 2 === 0 ? "bg-white" : "bg-slate-50/90"}
              >
                {row.map((cell, cIdx) => (
                  <td
                    key={cIdx}
                    className={`px-4 py-3 border-b border-slate-100 ${
                      cIdx === 0 ? "font-bold text-slate-900" : "text-slate-700"
                    }`}
                  >
                    {cell}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
