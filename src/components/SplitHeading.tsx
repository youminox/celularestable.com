export default function SplitHeading({
  text,
  accent,
  as: Tag = "h2",
  className = "",
}: {
  text: string;
  accent?: { text: string; className?: string };
  as?: "h1" | "h2" | "h3";
  className?: string;
}) {
  const words = text.trim().split(/\s+/);
  const accentWords = accent ? accent.text.trim().split(/\s+/) : [];

  return (
    <Tag className={`split ${className}`}>
      {words.map((w, i) => (
        <span
          key={`${w}-${i}`}
          className="word mr-[0.26em]"
          style={{ transitionDelay: `${i * 35}ms` }}
        >
          {w}
        </span>
      ))}
      {accent && (
        <span className={accent.className || "text-gradient"}>
          {accentWords.map((w, i) => (
            <span
              key={`a-${w}-${i}`}
              className="word mr-[0.26em]"
              style={{ transitionDelay: `${(words.length + i) * 35}ms` }}
            >
              {w}
            </span>
          ))}
        </span>
      )}
    </Tag>
  );
}
