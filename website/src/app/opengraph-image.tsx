import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";

export const dynamic = "force-static";
export const alt = "Chrono — time travel for spreadsheets";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function OG() {
  const dir = join(process.cwd(), "node_modules/@fontsource");
  const [serif, display] = await Promise.all([
    readFile(join(dir, "bodoni-moda/files/bodoni-moda-latin-400-italic.woff")),
    readFile(join(dir, "funnel-display/files/funnel-display-latin-400-normal.woff")),
  ]);
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", background: "linear-gradient(180deg,#93ab9f,#e6ebdf 70%,#c9d4cb)", position: "relative", fontFamily: "Display" }}>
        <div style={{ position: "absolute", right: 80, top: 90, width: 420, height: 420, borderRadius: 420, border: "34px solid #f1efe7", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <div style={{ width: 300, height: 300, borderRadius: 300, border: "2px solid #1d241f", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <div style={{ width: 22, height: 22, borderRadius: 22, background: "#ff4a2e" }} />
          </div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "flex-end", padding: 80, color: "#141814" }}>
          <div style={{ fontSize: 34, marginBottom: 20, letterSpacing: -1 }}>chrono</div>
          <div style={{ fontSize: 124, fontFamily: "Serif", fontStyle: "italic", lineHeight: 0.95 }}>Time travel</div>
          <div style={{ fontSize: 88, lineHeight: 1, letterSpacing: -4 }}>for your formulas</div>
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [
        { name: "Serif", data: serif, style: "italic", weight: 400 },
        { name: "Display", data: display, style: "normal", weight: 400 },
      ],
    },
  );
}
