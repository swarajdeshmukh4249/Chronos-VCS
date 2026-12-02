import type { Metadata } from "next";
import PageHead from "@/components/PageHead";
import Terminal from "@/components/Terminal";
import TLink from "@/components/TLink";

export const metadata: Metadata = { title: "How it works", description: "How Chrono finds the merge mistakes Git can’t see: cell-level diffs, a formula dependency graph and a check on every merged value." };

const STEPS = [
  { t: "Find the common ancestor", d: "Chrono walks the commit graph back from both branches to the newest commit they share: the merge base.", tag: "merge base" },
  { t: "Diff each side, cell by cell", d: "For .csv files the repository picks CellDiff instead of the line diff, so a change is “B2: 10 → 50”, not a whole rewritten line.", tag: "CellDiff" },
  { t: "Merge the cells", d: "Edits to different cells combine. The same cell changed two different ways is a conflict, and Chrono names the cell and both values.", tag: "CellMerge" },
  { t: "Build the dependency graph", d: "Every formula in the merged sheet is parsed into a tree, and each cell records what it reads. Ranges stay ranges, so SUM(B:B) stays fast.", tag: "DependencyGraph" },
  { t: "Check what nobody saw", d: "A formula that reads changes from both branches gets evaluated three ways. If the merged value matches neither branch, the merge stops, and the report names the cells it knocks on.", tag: "DependencyAwareMerge" },
];

const BASE = ["Item,Amount", "Rent,10", "Fuel,14", "Food,9", "Check,=B2*2"];

export default function HowItWorks() {
  return (
    <>
      <PageHead kicker="How it works" serif="Seeing through" display="the merge." lead="Git compares lines of text. A spreadsheet is a web of formulas. Here is how Chrono reads the web, and why that catches a mistake a clean merge hides." />

      <section className="band" data-bg="dark">
        <div className="wrap split2">
          <div className="rise">
            <p className="kicker">What Git sees</p>
            <h2 className="reveal"><span className="display">Five lines.</span><br /><span className="serif">Two edits.</span></h2>
            <p className="body">To Git, budget.csv is just text. One branch edits line 2, the other edits line 5. The edits are far apart, so Git combines them and calls it clean. It has no idea that line 5 is a formula reading line 2.</p>
          </div>
          <div className="lines rise" aria-label="budget.csv as Git sees it">
            {BASE.map((l, i) => (
              <div key={i} className={`ln ${i === 1 ? "lx" : i === 4 ? "ly" : ""}`}>
                <span className="no">{i + 1}</span>
                <code>{i === 1 ? <><s>Rent,10</s> Rent,50</> : i === 4 ? <><s>Check,=B2*2</s> Check,&quot;=IF(B2&gt;20,&quot;&quot;OVER BUDGET&quot;&quot;,B2*2)&quot;</> : l}</code>
                {i === 1 && <span className="who x">main</span>}
                {i === 4 && <span className="who y">experiment</span>}
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="band" data-bg="bone">
        <div className="wrap split2">
          <div className="rise">
            <p className="kicker">What Chrono sees</p>
            <h2 className="reveal"><span className="display">A web of</span><br /><span className="serif">formulas.</span></h2>
            <p className="body">Chrono parses every formula into a tree and records which cells it reads. B5 reads B2. So an edit to B2 on one branch and an edit to B5 on the other are not unrelated at all: they meet inside B5.</p>
          </div>
          <svg className="graph rise" viewBox="0 0 520 320" role="img" aria-label="Dependency graph: B5 reads B2; B3 and B4 are untouched">
            <path d="M120 90 C 240 90 260 220 380 220" className="edge hot" />
            <path d="M120 170 C 220 170 260 230 380 225" className="edge" />
            <path d="M120 250 C 220 250 260 235 380 230" className="edge dim" />
            <g className="node x"><rect x="40" y="62" width="110" height="56" rx="14" /><text x="95" y="86">B2</text><text x="95" y="104" className="s">Rent 10 → 50</text></g>
            <g className="node"><rect x="40" y="142" width="110" height="56" rx="14" /><text x="95" y="166">B3</text><text x="95" y="184" className="s">Fuel 14</text></g>
            <g className="node"><rect x="40" y="222" width="110" height="56" rx="14" /><text x="95" y="246">B4</text><text x="95" y="264" className="s">Food 9</text></g>
            <g className="node y"><rect x="360" y="186" width="130" height="80" rx="16" /><text x="425" y="214">B5</text><text x="425" y="234" className="s">=IF(B2&gt;20, …)</text><text x="425" y="252" className="s r">OVER BUDGET</text></g>
            <circle r="6" className="pulse"><animateMotion dur="2.4s" repeatCount="indefinite" path="M120 90 C 240 90 260 220 380 220" /></circle>
          </svg>
        </div>
      </section>

      <section className="band" data-bg="dark">
        <div className="wrap">
          <p className="kicker">The check, step by step</p>
          <h2 className="reveal"><span className="display">Five things happen</span><br /><span className="serif">on every merge.</span></h2>
          <ol className="steps">
            {STEPS.map((s) => (
              <li key={s.t} className="rise">
                <h3 className="display">{s.t}</h3>
                <p>{s.d}</p>
                <code>{s.tag}</code>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="band" data-bg="dark">
        <div className="wrap">
          <p className="kicker">Same files, two tools</p>
          <h2 className="reveal"><span className="display">The real output,</span><br /><span className="serif">side by side.</span></h2>
          <div className="duo">
            <Terminal title="git merge experiment" lines={["$ git merge experiment", "Auto-merging budget.csv", ["Merge made by the 'ort' strategy.", "ok"], " budget.csv | 2 +-", " 1 file changed, 1 insertion(+), 1 deletion(-)"]} />
            <Terminal alarm title="chrono merge experiment" lines={[
              "$ chrono merge experiment",
              ["Merge stopped: 1 conflict to fix.", "bad"],
              "",
              "budget.csv, cell B5",
              "  B5 (changed on the other branch) reads B2",
              "  (changed on this branch). Merged, it is",
              ["  OVER BUDGET, a value neither branch saw:", "bad"],
              "  this branch had 100 and the other branch 20.",
              ["  on main: 100", "x"],
              ["  on experiment: 20", "y"],
              "  before: 20",
            ]} />
          </div>
          <p className="fine">Both captured from the same three commits. Chrono’s long line is wrapped here to fit.</p>
          <div className="cta-row">
            <TLink className="pill" href="/playground">Try your own merge <span className="arr">↘</span></TLink>
            <TLink className="pill ghost" href="/docs#spreadsheets">Read the details</TLink>
          </div>
        </div>
      </section>
    </>
  );
}
