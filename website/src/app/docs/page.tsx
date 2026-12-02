import type { Metadata } from "next";
import PageHead from "@/components/PageHead";
import Terminal from "@/components/Terminal";
import DocsNav from "@/components/DocsNav";

export const metadata: Metadata = { title: "Docs", description: "Install Chrono, learn every command, and see how it stores history and checks spreadsheet merges." };

const TOC: [string, string][] = [
  ["install", "Install"], ["quick-start", "Quick start"], ["commands", "Commands"], ["plain-english", "Plain English"],
  ["spreadsheets", "Spreadsheets"], ["storage", "Storage"], ["settings", "Settings"], ["tests", "Tests"],
];

const COMMANDS: [string, string][] = [
  ["chrono init", "Start tracking history in this folder."],
  ["chrono add <file>", "Include a file in future commits."],
  ["chrono commit -m \"<message>\"", "Save a new version of every tracked file."],
  ["chrono log", "List commits, newest first. * marks the current one."],
  ["chrono log --graph", "Every commit, with branches and merges drawn beside it."],
  ["chrono show <id>", "One commit’s details and files."],
  ["chrono status", "Check for changes no commit holds yet."],
  ["chrono diff <from> <to>", "What changed. Cell by cell for .csv files."],
  ["chrono checkout <id>", "Put the files from that commit back."],
  ["chrono checkout --before <date>", "The files as they were when that day began."],
  ["chrono revert <id>", "Put that commit’s files back and record it as a new commit."],
  ["chrono branch <name>", "Start a branch. With no name, list branches."],
  ["chrono switch <name>", "Work on another branch."],
  ["chrono merge <branch>", "Bring a branch in. Flags formulas whose merged value nobody saw."],
  ["chrono merge --abort", "Cancel a merge that stopped on conflicts."],
  ["chrono undo", "Take back the last command that changed something."],
  ["chrono verify", "Check no saved history was changed or lost."],
  ["chrono say \"<request>\"", "Run a request written in plain English."],
  ["chrono view", "Open the repository as a web page in your browser."],
  ["<any command> --explain", "Say what the command does inside, then do it."],
];

const STORAGE: [string, string][] = [
  ["HEAD", "ref: main on a branch, or a commit id after checkout <id>"],
  ["branches/<name>", "The branch’s newest commit id"],
  ["commits/<id>.txt", "Hash check, id, parent, optional merged id, author, time, message, then one line per file"],
  ["objects/<hash>", "One version of a file, named by its FNV-1a hash, so identical content is stored once"],
  ["tracked", "One tracked path per line"],
  ["MERGE", "The commit and branch while a merge waits on conflicts"],
  ["undo/<n>.txt", "Snapshots that chrono undo restores"],
];

export default function Docs() {
  return (
    <>
      <PageHead kicker="Docs" serif="Everything" display="in one place." lead="Install Chrono, learn the commands, and see exactly what it stores. History lives as plain text, so nothing here is a black box." tone="bone" />
      <section className="docs" data-bg="bone">
        <div className="wrap docs-grid">
          <DocsNav items={TOC} />
          <article className="docs-body prose">
            <section id="install">
              <h2 className="display">Install</h2>
              <p>You need CMake 3.16 or newer and a C++17 compiler: GCC, Clang, MSVC or MinGW. On MinGW the runtime is linked statically, so the .exe also runs from Git Bash.</p>
              <Terminal title="Build" lines={["$ git clone https://github.com/swarajdeshmukh4249/Chronos-VCS", "$ cd Chronos-VCS", "$ cmake -S . -B build", "$ cmake --build build", "$ ctest --test-dir build --output-on-failure"]} />
              <p>The <code>chrono</code> program ends up in <code>build/</code>. Put that folder on your PATH, or call it by its full path.</p>
            </section>

            <section id="quick-start">
              <h2 className="display">Quick start</h2>
              <p>A first session: start a repository, save two versions of a file, then go back to the first.</p>
              <Terminal title="A first session" lines={[
                "$ chrono init", "Started a Chrono repository in /home/swaraj/budget",
                "$ chrono add notes.txt", "Tracking notes.txt",
                "$ chrono commit -m \"first draft\"", ["Saved commit #1 (1 file)", "ok"],
                "$ chrono commit -m \"updated totals\"", ["Saved commit #2 (1 file)", "ok"],
                "$ chrono revert 1", ["Saved commit #3: Revert to #1: first draft", "ok"],
                "$ chrono log",
                "* #3  2026-10-27 10:45  Swaraj  Revert to #1: first draft",
                "  #2  2026-10-27 10:45  Swaraj  updated totals",
                "  #1  2026-10-27 10:45  Swaraj  first draft",
              ]} />
              <p>Commit ids count 1, 2, 3, so “go back to commit 1” means exactly that.</p>
            </section>

            <section id="commands">
              <h2 className="display">Commands</h2>
              <div className="scroll">
                <table className="cmd-table">
                  <thead><tr><th>Command</th><th>What it does</th></tr></thead>
                  <tbody>{COMMANDS.map(([c, d]) => <tr key={c}><td><code>{c}</code></td><td>{d}</td></tr>)}</tbody>
                </table>
              </div>
            </section>

            <section id="plain-english">
              <h2 className="display">Plain English</h2>
              <p><code>chrono say</code> takes a request in everyday words. A rule-based parser, written for Chrono, finds what you want, which commits, branches, files and times you mean, then says what it understood before it runs anything. It runs offline.</p>
              <Terminal title="chrono say" lines={[
                "$ chrono say \"show what changed between commit 1 and 2\"",
                ["Understood: compare commit 1 with commit 2", "x"],
                "Running: chrono diff 1 2",
                "",
                "budget.csv",
                "@ B2",
                ["- 10", "bad"],
                ["+ 50", "ok"],
              ]} />
              <p>Anything that would replace unsaved work asks first, and a request it can’t place gets a “did you mean…?” with the closest matches instead of a guess.</p>
            </section>

            <section id="spreadsheets">
              <h2 className="display">Spreadsheets</h2>
              <p>For <code>.csv</code> files, Chrono switches strategy: diffs and merges work cell by cell, and every formula is parsed into a tree. Supported formulas include arithmetic, comparisons, <code>IF</code> and ranges such as <code>SUM(B2:B9)</code>, which are kept as ranges so whole-column sums stay fast.</p>
              <p>After cells are merged, Chrono builds the dependency graph of the result. Any formula that reads changes from both branches is evaluated on each branch and on the merge. If the merged value matches neither branch, the merge stops and Chrono explains the paradox, the values each side saw, and the cells it knocks on. There are no conflict markers to delete: check the value, fix the cell if it’s wrong, and commit.</p>
              <Terminal alarm title="chrono merge experiment" lines={[
                "$ chrono merge experiment", ["Merge stopped: 1 conflict to fix.", "bad"], "", "budget.csv, cell B5",
                "  B5 (changed on the other branch) reads B2 (changed on this branch).",
                ["  Merged, it is OVER BUDGET, a value neither branch saw.", "bad"],
                "", "When every file is fixed:  chrono commit -m \"<message>\"", "To cancel the merge:       chrono merge --abort   (or chrono undo)",
              ]} />
            </section>

            <section id="storage">
              <h2 className="display">Storage</h2>
              <p>Everything lives under <code>.chrono/</code> as plain text, so you can open it and see exactly what was saved.</p>
              <div className="scroll">
                <table className="cmd-table">
                  <thead><tr><th>Path</th><th>Holds</th></tr></thead>
                  <tbody>{STORAGE.map(([p, d]) => <tr key={p}><td><code>{p}</code></td><td>{d}</td></tr>)}</tbody>
                </table>
              </div>
              <p><code>chrono verify</code> recomputes every hash and names the exact file and commit if anything was changed or lost.</p>
            </section>

            <section id="settings">
              <h2 className="display">Settings</h2>
              <p>The author on each commit comes from <code>CHRONO_AUTHOR</code>, then <code>USER</code> or <code>USERNAME</code>.</p>
            </section>

            <section id="tests">
              <h2 className="display">Tests</h2>
              <p>The build makes five programs. Every pull request runs all of the tests on Linux, macOS and Windows.</p>
              <div className="scroll">
                <table className="cmd-table">
                  <thead><tr><th>Program</th><th>What it is</th></tr></thead>
                  <tbody>
                    {[["chrono", "The command-line tool"], ["core_tests", "Tests for the version control core"], ["sheet_tests", "Tests for the spreadsheet engine"], ["nlp_tests", "Tests for the plain-English layer"], ["demo_tests", "The whole demo script, step by step"]].map(([a, b]) => <tr key={a}><td><code>{a}</code></td><td>{b}</td></tr>)}
                  </tbody>
                </table>
              </div>
            </section>
          </article>
        </div>
      </section>
    </>
  );
}
