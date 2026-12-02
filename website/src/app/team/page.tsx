import type { Metadata } from "next";
import PageHead from "@/components/PageHead";
import { GITHUB } from "@/lib/site";

export const metadata: Metadata = { title: "Team", description: "Chrono is built by Swaraj and Tanishka for an object-oriented programming course." };

const PEOPLE = [
  { name: "Swaraj", gh: "swarajdeshmukh4249", role: "Version control core and plain-English commands", own: ["Commits, history and storage", "Branches, three-way merge and undo", "Hashing and chrono verify", "The plain-English parser and chrono say", "CI on three operating systems"], tone: "x" },
  { name: "Tanishka", gh: "tanishkatanawade", role: "Spreadsheet engine and semantic merge", own: ["Cells, grid and the formula engine", "Dependency graph and cycle detection", "Cell-level diff and merge", "DependencyAwareMerge, the paradox check", "chrono view, log --graph and --explain"], tone: "y" },
];

const PRACTICES = [
  ["One short branch per pull request", "Made from an up-to-date main and deleted once it merges."],
  ["Every pull request is reviewed", "By the other person. Blocking problems are fixed first; the rest become follow-up issues."],
  ["Merge commits, never squash", "So stacked branches keep their history."],
  ["Small commits that build", "Each commit compiles and passes the tests on its own."],
  ["Tested everywhere", "GitHub Actions builds and tests on Linux, macOS and Windows. It once caught a Linux-only clash with glibc."],
];

const OOP: [string, string][] = [
  ["Encapsulation", "Commit, Cell and Repository keep their data private"],
  ["Constructor overloading", "Cell() and its number and text forms"],
  ["Abstract classes", "Formula, MergeStrategy, DiffAlgorithm, Command"],
  ["Templates", "History<T> and Grid<T>"],
  ["Exceptions", "One ChronoException hierarchy"],
  ["Interpreter", "The Formula tree from FormulaParser"],
  ["Strategy", "Line or cell diff and merge, chosen per file"],
  ["Command and Factory", "Every changing command, built by CommandFactory"],
  ["Memento", "The snapshots behind chrono undo"],
];

export default function Team() {
  return (
    <>
      <PageHead kicker="Team" serif="Two people," display="one time machine." lead="Chrono is an object-oriented programming course project, written from scratch in C++17. One of us built the version control, the other built the spreadsheet brain, and they meet in the merge." />
      <section className="band" data-bg="light">
        <div className="wrap people">
          {PEOPLE.map((p) => (
            <article key={p.name} className={`person rise ${p.tone}`}>
              <div className="avatar" aria-hidden="true">{p.name[0]}</div>
              <h2 className="display">{p.name}</h2>
              <p className="role">{p.role}</p>
              <ul>{p.own.map((o) => <li key={o}>{o}</li>)}</ul>
              <a className="pill ghost" href={`https://github.com/${p.gh}`} target="_blank" rel="noreferrer">@{p.gh} ↗</a>
            </article>
          ))}
        </div>
      </section>
      <section className="band" data-bg="dark">
        <div className="wrap split2">
          <div>
            <p className="kicker">How we work</p>
            <h2 className="reveal"><span className="display">Reviewed,</span><br /><span className="serif">every time.</span></h2>
          </div>
          <ul className="practices">
            {PRACTICES.map(([t, d]) => <li key={t} className="rise"><b>{t}</b><span>{d}</span></li>)}
          </ul>
        </div>
      </section>
      <section className="band" data-bg="bone">
        <div className="wrap">
          <p className="kicker">For the course</p>
          <h2 className="reveal"><span className="display">The OOP ideas,</span><br /><span className="serif">and where they live.</span></h2>
          <div className="oop">
            {OOP.map(([a, b]) => <div key={a} className="rise"><b>{a}</b><span>{b}</span></div>)}
          </div>
          <p className="body"><a className="ulink" href={GITHUB} target="_blank" rel="noreferrer">Read the source on GitHub ↗</a></p>
        </div>
      </section>
    </>
  );
}
