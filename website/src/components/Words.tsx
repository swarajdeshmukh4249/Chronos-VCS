/* Splits text into masked words so GSAP can slide each one up. */
export default function Words({ text, className }: { text: string; className?: string }) {
  return (
    <span className={className}>
      {text.split(" ").map((w, i) => (
        <span className="rv" key={i}>
          <span>{w}&nbsp;</span>
        </span>
      ))}
    </span>
  );
}
