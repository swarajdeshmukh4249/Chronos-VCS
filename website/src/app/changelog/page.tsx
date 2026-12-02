import type { Metadata } from "next";
import PageHead from "@/components/PageHead";
import data from "@/lib/changelog.json";
import { GITHUB } from "@/lib/site";

export const metadata: Metadata = { title: "Changelog", description: "Every pull request merged into Chrono, newest first." };

type Entry = { n: number; date: string; who: string; branch: string; title: string };

function day(d: string) {
  const [y, m, dd] = d.split("-").map(Number);
  return new Date(y, m - 1, dd).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
}

export default function Changelog() {
  const entries = data as Entry[];
  const days = [...new Set(entries.map((e) => e.date))];
  return (
    <>
      <PageHead kicker="Changelog" serif="Every version," display="remembered." lead={`${entries.length} pull requests merged into main, newest first. Each one was reviewed by the other person and tested on three operating systems before it landed.`} tone="dark" />
      <section className="band clog" data-bg="dark">
        <div className="wrap">
          <div className="clog-key"><span className="sw">Swaraj</span><span className="tn">Tanishka</span></div>
          {days.map((d) => (
            <div className="clog-day rise" key={d}>
              <h2 className="display">{day(d)}</h2>
              <ol>
                {entries.filter((e) => e.date === d).map((e) => (
                  <li key={e.n} className={e.who === "Tanishka" ? "tn" : "sw"}>
                    <a href={`${GITHUB}/pull/${e.n}`} target="_blank" rel="noreferrer">
                      <span className="pr">#{e.n}</span>
                      <span className="t">{e.title}</span>
                      <span className="meta">{e.who} · <code>{e.branch}</code></span>
                    </a>
                  </li>
                ))}
              </ol>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
