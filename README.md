# Veyra — website

The public site for Veyra, the AI-native desktop video editor. Single page,
dark, 3D, and written so that every claim on it can be checked against the
application.

```bash
npm install
npm run dev        # http://localhost:5180
npm run build      # typecheck, then bundle to dist/
npm run preview    # serve the built bundle
npm run assets     # regenerate og-image.png and favicon.png
```

---

## The one file you will actually edit

`src/config/site.ts` is the single source of truth for every product fact and
outbound URL. Nothing is hardcoded anywhere else.

| Value | What it does |
|---|---|
| `DOWNLOAD_URL` | Empty → every download control renders as an honest, inert "not yet published" button. Set it → all four controls become real links, and the small print under them changes to match. Nothing else needs touching. |
| `DOWNLOAD_SHA256`, `DOWNLOAD_SIZE` | Shown next to the download only when set. |
| `PRODUCT` | Name, version, `versionLabel`, platforms, `freeDuringAlpha`. Drives the navigation, hero, download and footer. |
| `SYSTEM_REQUIREMENTS` | The spec table in the download section. |
| `LINKS` | Docs, privacy, terms, support, contact, GitHub, Instagram, releases. **A `null` entry is not rendered.** That is deliberate: the site never shows a link to a destination that does not exist. Fill one in and it appears. |
| `DEMO_VIDEO` | `src: null` → the screening section shows a title card that says no demo has been published. Set `src` and the same frame becomes a real player. |

Content lives in `src/data/` — `features.ts`, `changelog.ts`, `trust.ts`.
Adding a release means prepending one object to `CHANGELOG`; the newest entry
is automatically marked current.

### Before launch

These are `null` on purpose and should be filled in or consciously left out:

- `LINKS.privacy`, `LINKS.terms` — required by most app stores and by GDPR if
  you collect anything at all
- `LINKS.documentation`, `LINKS.support`, `LINKS.contact`
- `LINKS.github`, `LINKS.instagram`, `LINKS.releases`
- `DOWNLOAD_URL` and ideally `DOWNLOAD_SHA256`
- The canonical host: `index.html` and `public/sitemap.xml` both assume
  `https://veyra.app/`

---

## Stack

React 18 · TypeScript · Vite · react-three-fiber + drei + three · Lenis

Deliberately absent: a CSS framework (the design system is ~120 lines of
custom properties in `src/styles/tokens.css`), an animation library (motion is
CSS transitions plus damped `requestAnimationFrame`), a postprocessing pass
(glow is additive geometry, which is cheaper and does not blow out the frame),
and any analytics vendor.

Fonts are self-hosted through `@fontsource-variable`, so the page makes no
third-party request at all.

## Layout

```
src/
├── components/
│   ├── Navbar/          compacting nav, section tracking, mobile sheet
│   ├── Hero/            wordmark, headline, CTAs, hero canvas host
│   ├── Scene3D/         SceneCanvas shell, LazyScene gate, SceneBoundary
│   ├── ProductDemo/     sticky six-beat scroll sequence
│   ├── FeatureSection/  the four capabilities + the "not in 0.1" list
│   ├── AISection/       the Director, over the AI scene
│   ├── EditorDemo/      the interactive interface mock-up
│   ├── VideoSection/    screening frame / demo placeholder
│   ├── DownloadSection/ conversion + system requirements
│   ├── TrustSection/    honest status, test coverage
│   ├── Changelog/       release history
│   ├── Footer/
│   └── ui/              Button, Reveal, RevealText, Badge, Wordmark, …
├── scenes/
│   ├── VeyraHeroScene   the floating editing core
│   ├── EditorScene      the scroll-driven sequence
│   ├── AIScene          particles, lattice, scan sheet
│   ├── shared/          ParticleField, primitives (Glow, Panel, Waveform)
│   └── sceneState.ts    scroll values shared with lazy scenes
├── config/site.ts
├── data/
├── hooks/
├── lib/
└── styles/
```

## How the 3D is kept cheap

Three scenes, three WebGL contexts, none of them loaded with the page.

- `three` is its own Rollup chunk (~210 KB gzipped) and is fetched only when a
  scene comes within 600px of the viewport.
- `SceneCanvas` sets `frameloop="never"` the moment a scene leaves the
  viewport or the tab is hidden, so an off-screen scene costs nothing.
- `useDeviceTier` reads cores, memory, pointer type and pixel ratio once, then
  scales particle counts, shadows, DPR and secondary geometry. A weak device
  still gets the same composition, with less work in it.
- No WebGL2 → every scene renders a CSS poster with the same light and horizon
  instead. `SceneBoundary` does the same if a chunk fails or a context is lost.
- Scroll progress is written into refs, never React state, so scrolling never
  re-renders the tree.

## Motion and access

Every animated surface has a `prefers-reduced-motion` path — CSS animations
stop, reveals resolve to their final state, parallax and magnetic pull are not
attached, and the scroll sequence still scrubs because it was always driven by
scroll rather than by a timer.

Smooth scrolling (Lenis) is skipped entirely under reduced motion and on touch
devices, where the platform's own inertia is better.

## Analytics

`src/lib/analytics.ts` defines a fixed event vocabulary (`page_view`,
`download_click`, `section_view`, `demo_interaction`) and a `setAnalyticsSink`
hook. No sink is attached, no script is loaded, and nothing is collected.
Attaching a privacy-friendly provider is a one-line change in one file. There
are no identifiers, no session recording, and no free-text capture by design.

## Honesty rules this site is built to

These are enforced by the structure, not by discipline alone:

1. Feature copy comes from `src/data/features.ts`, and everything in it is in
   the shipping build. Anything unbuilt lives in `IN_DEVELOPMENT` and is
   rendered under a heading that says "Not in 0.1".
2. A `null` link is never rendered.
3. An unset `DOWNLOAD_URL` produces an inert button that says so, never a dead
   link.
4. The demo video placeholder says it is a placeholder and has no play button.
5. The interface demo is labelled "Mock-up" in its own title bar and again
   beneath it.
6. There are no customer counts, logos, awards, testimonials or press
   mentions, because there are none to report.
