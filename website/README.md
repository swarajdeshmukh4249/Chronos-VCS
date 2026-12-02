# Chrono website

The product site for Chrono VCS: a 3D hero, the paradox story, a live merge playground, docs, a changelog and the team page.

Built with Next.js 15 (static export), React Three Fiber, GSAP + ScrollTrigger and Lenis. Fonts are self-hosted through Fontsource, so builds need no network access to Google Fonts.

## Run it

```bash
cd website
npm install
npm run dev        # http://localhost:3000
```

## Build

```bash
npm run build      # writes the static site to out/
npx serve out      # preview it
```

To serve from a sub-path, such as GitHub Pages at `/Chronos-VCS`, set the base path at build time:

```bash
NEXT_PUBLIC_BASE_PATH=/Chronos-VCS \
NEXT_PUBLIC_SITE_URL=https://swarajdeshmukh4249.github.io/Chronos-VCS \
npm run build
```

## Deploy

`.github/workflows/website.yml` type-checks, lints and builds the site on every pull request that touches `website/`. Deploying is manual:

1. In the repository settings, set **Pages → Source** to **GitHub Actions** (one time).
2. Open **Actions → Website → Run workflow**, tick **Deploy to GitHub Pages** and run it.

## Update the changelog

The changelog page reads `src/lib/changelog.json`, built from the merged pull requests on `main`:

```bash
npm run changelog
```

## Map

| Path | What it is |
|---|---|
| `src/app/` | Pages: home, how-it-works, playground, docs, changelog, team, 404, share image, sitemap |
| `src/components/Shell.tsx` | Smooth scroll, page curtain, background colour per section, reveal animations |
| `src/components/Scene.tsx` | The 3D hero: gate, crystal, commit pillars, reflective water |
| `src/components/Paradox.tsx` | The pinned five-step paradox story (it plays on its own on phones) |
| `src/lib/engine.ts` | A small TypeScript model of Chrono's spreadsheet merge that powers the playground |

The playground's engine is a model, written for the browser. The real merge is the C++ code in `../src`.

## Easter eggs

Type `undo` anywhere, or hold **R** on the hero, to rewind time.
