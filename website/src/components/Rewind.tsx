"use client";
import { useEffect } from "react";
import { hold } from "@/lib/hold";
import { getLenis } from "./Shell";

/* Easter egg: type "undo" anywhere and the page rewinds to the top like a tape. */
export default function Rewind() {
  useEffect(() => {
    let buf = "";
    let busy = false;
    const key = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (t.closest("input,textarea,[contenteditable]") || e.key.length !== 1 || document.body.classList.contains("locked")) return;
      buf = (buf + e.key.toLowerCase()).slice(-4);
      if (buf !== "undo" || busy) return;
      busy = true;
      buf = "";
      const root = document.documentElement;
      root.classList.add("vhs");
      hold.target = 1;
      getLenis()?.scrollTo(0, { duration: 1.8, easing: (x: number) => 1 - Math.pow(1 - x, 3) });
      setTimeout(() => { hold.target = 0; }, 1500);
      setTimeout(() => { root.classList.remove("vhs"); busy = false; }, 2000);
    };
    addEventListener("keydown", key);
    return () => removeEventListener("keydown", key);
  }, []);
  return <div className="vhs-ui" aria-hidden="true"><span>◀◀ REW</span><i /></div>;
}
