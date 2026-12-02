"use client";
import { useCallback, useEffect, useState } from "react";
import Intro from "@/components/Intro";
import Hero from "@/components/Hero";
import Paradox from "@/components/Paradox";
import Speak from "@/components/Speak";
import Features from "@/components/Features";
import Inside from "@/components/Inside";
import { useShell } from "@/components/Shell";

export default function Home() {
  const { entered, setEntered } = useShell();
  const [intro, setIntro] = useState<boolean | null>(null);

  // the intro plays once per visit
  useEffect(() => {
    let seen = false;
    try { seen = sessionStorage.getItem("chrono-entered") === "1"; } catch { /* storage blocked */ }
    if (seen) { setIntro(false); setEntered(true); } else setIntro(true);
  }, [setEntered]);

  const onDone = useCallback(() => {
    try { sessionStorage.setItem("chrono-entered", "1"); } catch { /* storage blocked */ }
    setEntered(true);
  }, [setEntered]);

  return (
    <>
      {intro && <Intro onDone={onDone} />}
      <Hero entered={entered} />
      <Paradox />
      <Speak />
      <Features />
      <Inside />
    </>
  );
}
