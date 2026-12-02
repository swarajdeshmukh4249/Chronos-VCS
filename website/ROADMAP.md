# Chrono website roadmap

The product site for Chrono VCS. Next.js + React Three Fiber + GSAP + Lenis.
See README.md to run, build and deploy it.

| Phase | Scope | Status |
|---|---|---|
| 1. Homepage foundation | Hold-to-enter intro, 3D hero (gate, crystal, commit pillars, hold to rewind), pinned paradox story, plain-English command bar, feature cards, architecture, footer | Done |
| 2. Production-ready homepage | Phone and tablet layouts, 3D quality tiers and a no-WebGL fallback, reduced motion, accessibility, SEO and share image, icon, 404 page, production build | Done |
| 3. Multi-page site | Shared shell (nav, footer, cursor, smooth scroll), page transitions, How it works, Docs (command reference), Changelog (from merged PRs), Team | Done |
| 4. Playground | In-browser demo: edit cells on two branches, merge, watch Chrono flag the paradox. Later: the real engine compiled to WebAssembly | Done (TypeScript model). WebAssembly build is future work |
| 5. Delight | Paradox creature personality, "undo" easter egg that rewinds the page, optional sound | Done, except sound |
| 6. Launch | Static export, CI build for the site, manual GitHub Pages deploy, link from the main README | Ready: needs Pages enabled and a first manual deploy; main README link not added yet |
