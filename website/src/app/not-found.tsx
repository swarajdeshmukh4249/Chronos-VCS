import TLink from "@/components/TLink";

export default function NotFound() {
  return (
    <section className="nf" data-bg="dark">
      <svg className="nf-shard" viewBox="0 0 48 48" aria-hidden="true">
        <path d="M24 3 42 18 35 44 11 42 5 17Z" fill="#ff4a2e" /><path d="M24 3 42 18 26 22Z" fill="#ff7a5f" /><path d="M5 17 26 22 11 42Z" fill="#d93519" />
        <ellipse cx="24" cy="24" rx="7" ry="7.5" fill="#fff" /><circle cx="21" cy="22" r="3.4" fill="#0e1310" className="nf-eye" />
      </svg>
      <p className="kicker">Error 404</p>
      <h1><span className="serif">This commit</span><br /><span className="display">doesn’t exist.</span></h1>
      <p className="body">The paradox wandered off with this page. Try the start of history instead.</p>
      <TLink className="pill" href="/">Back to the beginning <span className="arr">↘</span></TLink>
    </section>
  );
}
