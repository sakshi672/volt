# VOLT — The Architecture of Energy

An independently runnable, original electric mobility concept and educational engineering exhibition. **Energy, engineered.** V1 is fictional. The procedural vehicle and all engineering geometry are conceptual, with no automotive validation.

## Run locally

Requires Node.js 22.14+ and npm. In this directory:

```sh
npm install
npm run dev
```

Open the Local URL printed by Vite. On Windows PowerShell with script restrictions, use `npm.cmd` instead of `npm`. To use the port checked during implementation, run `npm.cmd run dev -- --port 5180`, then open `http://127.0.0.1:5180/`. The implementation preview server was stopped during final cleanup.

```sh
npm test
npm run lint
npm run typecheck
npm run build
npm run preview
```

## Experience

- `/`: original wordmark, responsive editorial homepage, interactive procedural V1, exterior/transparent/chassis modes, material colours, wheel options and camera presets.
- Architecture explorer: seven system descriptions with five different visibility/pathway modes.
- Journey of Energy: eight manually navigable stages, optional timed playback and regeneration direction.
- Battery Lab: pack/module/cylindrical-cell/internal-layer levels and exploded assembly control.
- Chemistry: charging/discharging/resting explanations, separated internal ion and external electron pathways.
- Charging and range estimators: consistent units, source-side charging convention and explicit assumptions.
- Motor Lab: geometric assembly, adjustable frequency and pole pairs, calculated ideal speed and three phase curves.
- `/control-centre`: shared energy budget, pause/play, time multiplier, scenarios, module/cell selection, illustrative balancing and energy history.
- `/specifications`: conceptual parameters and limitations.
- Four downloadable original SVG campaign posters and brand assets.

## Architecture

`src/main.tsx` contains editorial sections, accessible controls and application routing. `src/Scene.tsx` is dynamically imported and contains the reusable original vehicle, battery and motor scenes. Its viewport observer unmounts offscreen WebGL scenes. `src/engineering.ts` separates pure calculations from rendering. `tests/engineering.test.ts` uses independently derived reference values. `src/style.css` contains the responsive design system. `public/assets/` contains original editable vector assets; documentation is copied to `public/` for in-site access.

### Model organization

Vehicle body and glass use custom loft geometry; components use rounded boxes, cylinders, tubes and wheel groups. Eight modules are shared conceptually with the battery pack view; the model is deliberately an abstraction, without a defined real series/parallel electrical topology. All primary battery cell depictions are cylindrical. Battery explosion separates conceptual layers. Camera presets and orbit controls provide complementary keyboard-selectable and pointer-operated views.

To add a vehicle variant, parameterize `Vehicle` and loft rings in `Scene.tsx`, add a material palette and expose new choices in `Hero`. To add a battery mode, extend the `Battery` level handling and provide equivalent text in `BatteryLab`. Keep component roles and disclosure labels consistent. Document any new calculation in `TECHNICAL_REFERENCES.md` and add independent equation checks.

### Energy and state

The eight-stage journey is an explanatory state machine, not a physical transport simulation. Direction markers identify energy transfer rather than electron speed. Dashboard energy updates with signed battery power and elapsed simulated seconds. SOC, remaining energy, display voltage and remaining range derive from that shared budget. The charging calculator uses source-side power, while dashboard power is explicitly battery-side.

## Deployment

`npm run build` creates `dist/`. Deploy the directory to a static host. Configure an SPA fallback to `index.html` for `/control-centre` and `/specifications`; existing `/assets/*` and Markdown files must be served directly. Vite's dev and preview servers handle the local fallback. No API keys, backend, accounts or paid service are required. Google Fonts is optional; system font fallbacks remain usable offline. No hosting registration or publication has been performed.

## Performance and accessibility

Lazy-loaded 3D code, viewport-based canvas disposal, capped DPR (1–1.5), procedural materials, low resolution environment and contact-shadow budgets, semantic HTML, visible focus, labelled sliders, textual explanations and reduced-motion CSS. A static inline SVG replaces WebGL where unavailable. See implementation report for remaining limits; mobile GPU performance is not a certified benchmark.

## Documentation

- [Design system](DESIGN_SYSTEM.md)
- [Equations, sources and assumptions](TECHNICAL_REFERENCES.md)
- [Asset licenses](ASSET_LICENSES.md)
- [Implementation and verification report](IMPLEMENTATION_REPORT.md)

VOLT is an independent conceptual design and educational visualization project. V1 is a fictional electric mobility platform. Vehicle specifications, engineering models and simulated telemetry are illustrative and do not represent a validated commercial vehicle or battery system.
