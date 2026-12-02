import type { Metadata } from "next";
import PageHead from "@/components/PageHead";
import Playground from "@/components/Playground";

export const metadata: Metadata = { title: "Playground", description: "Edit two branches of a spreadsheet, merge them, and watch Chrono catch the formulas Git lets through." };

export default function Page() {
  return (
    <>
      <PageHead kicker="Playground" serif="Break a budget," display="then catch it." lead="Three sheets: where both branches started, and two branches that edit it. Change any cell and the merge below updates as you type, with Git’s verdict next to Chrono’s." />
      <section className="band pg-band" data-bg="bone">
        <div className="wrap"><Playground /></div>
      </section>
    </>
  );
}
