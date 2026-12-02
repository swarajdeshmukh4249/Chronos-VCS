/** Prefix for href attributes when the site lives under a sub-path. router.push adds it itself. */
export const BASE = process.env.NEXT_PUBLIC_BASE_PATH || "";

export const GITHUB = "https://github.com/swarajdeshmukh4249/Chronos-VCS";

export const PAGES: { href: string; a: string; b: string }[] = [
  { href: "/", a: "The", b: "beginning" },
  { href: "/how-it-works", a: "How it", b: "works" },
  { href: "/playground", a: "The", b: "playground" },
  { href: "/docs", a: "The", b: "docs" },
  { href: "/changelog", a: "Change", b: "log" },
  { href: "/team", a: "The", b: "team" },
];
