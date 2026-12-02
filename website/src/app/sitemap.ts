import type { MetadataRoute } from "next";
import { PAGES } from "@/lib/site";
export const dynamic = "force-static";
const SITE = process.env.NEXT_PUBLIC_SITE_URL || "https://swarajdeshmukh4249.github.io/Chronos-VCS";
export default function sitemap(): MetadataRoute.Sitemap {
  return PAGES.map((p) => ({ url: `${SITE}${p.href === "/" ? "" : p.href}` }));
}
