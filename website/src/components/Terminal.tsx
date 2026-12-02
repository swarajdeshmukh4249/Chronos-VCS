/* A terminal window. Lines starting with "$ " are commands; tone marks a line ok, bad, x or y. */
export default function Terminal({ title, lines, alarm }: { title: string; lines: (string | [string, string])[]; alarm?: boolean }) {
  return (
    <div className={`term ${alarm ? "alarm" : ""}`}>
      <div className="term-bar"><i /><i /><i /><span>{title}</span></div>
      <pre className="mono">
        {lines.map((l, i) => {
          const [text, tone] = Array.isArray(l) ? l : [l, ""];
          const cmd = text.startsWith("$ ");
          return <span key={i} className={tone || (cmd ? "cmd" : "")}>{cmd ? <><em>$</em>{text.slice(1)}</> : text}{"\n"}</span>;
        })}
      </pre>
    </div>
  );
}
