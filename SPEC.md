# Project Specification: Ho Ho Hopeless (Unclaimed Gift Workshop)

## 1. Concept & Vision

**Ho Ho Hopeless** is a deliberately useless web app with no revenue and no utility, built purely for fun.

Somewhere in Santa's workshop is a forgotten corner full of **unclaimed** packages: gifts nobody wished for, nobody wants, and nobody can use. The app shows one random unclaimed package at a time with a cryptic, deadpan Christmas rhyme. The user guesses what is inside *in their own head* (there is deliberately no text input and no scoring). They then click **"Reveal Contents"**, which runs an X-ray scan that sweeps across the wrapped package and shows its completely pointless contents.

### Core Principles

- **100% static:** No backend, no database, no user accounts, no analytics, no state saved between sessions.
- **No guess input:** Users guess in their heads. Never add an input field, a multiple-choice quiz or validation logic.
- **Deadpan bureaucracy meets holiday charm:** The UI should look like an overly serious, slightly dusty North Pole quality-control / lost-and-found terminal, with cozy Christmas wrapping details.
- **Sound is optional:** on by default (the first sound always follows a click, so autoplay rules are met), switched off from the header, and the choice is never remembered between visits. All sounds are synthesised in the browser (Web Audio API); there are no audio files.
- **Single language: English.** All UI copy and content is in English. Do not add translated button labels.

---

## 2. Tech Stack

- **Framework:** React + TypeScript + Vite
- **Styling:** CSS Modules placed next to their components, plus global tokens. No CSS-in-JS.
- **Animation:** Pure CSS transitions / `@keyframes` + `clip-path` for the X-ray sweep. Add Framer Motion only if CSS clearly can't do the job.
- **Icons (optional):** `lucide-react` for small UI icons (scan, shuffle, replay).
- **Data:** A static JSON file inside the `catalog` feature (`src/features/catalog/data/packages.json`), typed by TypeScript interfaces and checked by a validation script.
- **Deployment target:** A static bundle (`npm run build` → `dist/`) that can be hosted on S3 static website hosting, Vercel, Netlify or GitHub Pages.

---

## 3. Architecture: Feature-Based Structure

Code is organised by **domain/feature**, not by technical type. Each feature owns its components, hooks, model, styles and data.

### Features

| Feature | Responsibility |
|---|---|
| `catalog` | The **unclaimed packages** domain: the data model, the seed data, validation and the non-repeating randomizer. Knows nothing about UI. |
| `inspection` | The **guessing → revealed** flow: the inspection desk layout, the metadata strip, the rhyme tag, the reveal card and the phase state machine. |
| `xray` | The **package visual and scanner**: wrapped-package SVGs per shape, X-ray SVG layers, the sweep animation and replay. Has no knowledge of rhymes or descriptions. |
| `landing` | **The way in**: the entrance (a wooden front door, the title, a two-sentence premise, "Enter the Workshop") and the "What is this?" page (premise and three illustrated steps). Its illustrations never use a real package's rhyme or X-ray. |
| `sound` | **Optional workshop sounds**: a Web Audio engine (Jingle Bells on entering, scanner hum, rubber stamp, paper rustle, rattle, switch tick), a provider holding the on/off state, and the header toggle. Silent without a provider. |
| `app` (shell) | Composition root: `main.tsx`, `App.tsx`, the page layout and the header. Joins the features together. |
| `shared` | Generic, feature-agnostic building blocks: buttons, design tokens, global styles, small utilities. |

### Dependency Rules

1. Each feature exposes its public API **only** through its `index.ts`. Never deep-import another feature's internals (`features/xray/components/...` from `inspection` is forbidden).
2. Allowed direction: `app → features → shared`. `shared` never imports from `features` or `app`.
3. Between features: `inspection` may use `catalog` (types), `xray` (the visualizer) and `sound` (`useSound`). `xray` may import **types only** from `catalog` (`PackageShape`, `UnclaimedPackage`). `landing` may use `inspection` (`RhymeTag`), `xray` (`PackageArt`) and `sound` (`ReadAloudButton`). `catalog` and `sound` import from no other feature. (`scripts/` is outside the features and may read `xray/shapes/supportedShapes.ts` directly.)
4. Keep CSS Modules and tests next to the file they belong to.
5. Optionally enforce rules 1–3 with ESLint (`no-restricted-imports` or `eslint-plugin-boundaries`).

### Directory Structure

```text
/
├── public/
│   └── favicon.svg
├── scripts/
│   ├── validate-packages.ts          # Run in CI / prebuild; see §7
│   ├── check-dist.ts                 # postbuild: dist/ is self-contained
│   └── deploy-s3.sh                  # Upload dist/ to S3 with cache headers
├── src/
│   ├── app/
│   │   ├── main.tsx
│   │   ├── App.tsx
│   │   ├── App.module.css
│   │   └── layout/
│   │       ├── Header.tsx
│   │       └── Header.module.css
│   ├── features/
│   │   ├── catalog/
│   │   │   ├── data/
│   │   │   │   └── packages.json      # Seed: 3 packages (see §6)
│   │   │   ├── model/
│   │   │   │   ├── package.ts         # Types (see §4)
│   │   │   │   ├── validatePackage.ts # Pure validation rules, shared by script + tests
│   │   │   │   └── validatePackage.test.ts
│   │   │   ├── hooks/
│   │   │   │   ├── pickNextPackage.ts # Pure selection logic
│   │   │   │   ├── useUnclaimedRandomizer.ts
│   │   │   │   └── useUnclaimedRandomizer.test.ts
│   │   │   ├── packages.ts            # Typed catalog (validated on load in dev)
│   │   │   └── index.ts
│   │   ├── inspection/
│   │   │   ├── model/
│   │   │   │   └── rattleReports.ts / .test.ts    # Report #1, the tired follow-ups, then "asleep"
│   │   │   ├── components/
│   │   │   │   ├── InspectionDesk.tsx / .module.css / .test.tsx   # Orchestrates the flow
│   │   │   │   ├── RattleSlip.tsx / .module.css   # Clerk's note pinned to the stage after a shake
│   │   │   │   ├── MetadataStrip.tsx / .module.css
│   │   │   │   ├── RhymeTag.tsx / .module.css
│   │   │   │   └── RevealCard.tsx / .module.css
│   │   │   ├── hooks/
│   │   │   │   ├── useInspectionPhase.ts              # guessing | scanning | revealed
│   │   │   │   ├── useRattle.ts                       # Shake count + report slip, reset per package
│   │   │   │   └── useInspectionPhase.test.ts
│   │   │   └── index.ts
│   │   ├── landing/
│   │   │   ├── components/EntrancePage.tsx / .module.css  # Landing: door, title, premise, "Enter the Workshop"
│   │   │   ├── components/WoodenDoor.tsx / .module.css    # The department's plank door (SVG)
│   │   │   ├── components/AboutPage.tsx / .module.css     # "What is this?": premise and three steps
│   │   │   ├── components/ScanTeaser.tsx / .module.css    # Half-scanned package with a "?" (spoils nothing)
│   │   │   └── index.ts
│   │   ├── sound/
│   │   │   ├── engine/soundEngine.ts          # Synthesised sounds; lazily creates the AudioContext
│   │   │   ├── context/SoundContext.tsx / .test.tsx   # SoundProvider + useSound (on by default)
│   │   │   ├── components/SoundToggle.tsx     # "Sound: Off/On" in the header
│   │   │   └── index.ts
│   │   └── xray/                              # items/: per-package X-ray drawings (e.g. the glass hammer)
│   │       ├── components/
│   │       │   ├── XrayVisualizer.tsx / .module.css   # Stacks wrapped + X-ray layers, runs sweep
│   │       │   └── ScannerBeam.tsx / .module.css
│   │       ├── shapes/
│   │       │   ├── BoxSquare.tsx      # Each exports { Wrapped, Xray } SVG components
│   │       │   ├── Cylinder.tsx
│   │       │   ├── Envelope.tsx
│   │       │   ├── BoxTall.tsx
│   │       │   ├── Irregular.tsx      # Gathered, tied bundle
│   │       │   ├── parts.tsx          # Shared SVG pieces: paper pattern, bow, X-ray film, dimensions, callouts
│   │       │   ├── shapes.module.css
│   │       │   ├── types.ts           # ShapeArt, shared viewBox
│   │       │   ├── useSvgId.ts        # url(#…)-safe ids
│   │       │   ├── supportedShapes.ts # Shapes with artwork; dependency-free so the validate script can read it
│   │       │   └── shapeRegistry.ts   # SupportedShape → { Wrapped, Xray }
│   │       ├── wrapping/
│   │       │   └── wrappingVariants.css   # --paper / --ribbon / pattern per variant 1–5
│   │       └── index.ts
│   ├── shared/
│   │   ├── ui/
│   │   │   ├── Button.tsx / Button.module.css   # `inactive` = aria-disabled, keeps focus
│   │   │   └── Stamp.tsx / Stamp.module.css     # Rubber-stamp text treatment
│   │   ├── styles/
│   │   │   ├── tokens.css             # Palette, type scale, spacing
│   │   │   └── global.css             # Reset, typography, paper/stamp textures
│   │   └── index.ts
│   └── test/
│       ├── polyfills.ts               # AnimationEvent for jsdom (loads before react-dom)
│       └── setup.ts                   # Testing Library cleanup
├── index.html
├── package.json
├── tsconfig.json
└── vite.config.ts
```

---

## 4. Data Model (`src/features/catalog/model/package.ts`)

```typescript
export type PackageShape = 'box-square' | 'box-tall' | 'cylinder' | 'envelope' | 'irregular';

export type WrappingVariant = 1 | 2 | 3 | 4 | 5;

export interface UnclaimedPackage {
  id: string;                 // "unc-001"
  lotNumber: string;          // "LOT #001"
  status: 'UNCLAIMED';        // Always "UNCLAIMED"
  utilityScore: string;       // "0%", "-4%", "0.001% (as a paperweight)"
  rhyme: string;              // 4 lines, '\n'-separated. Shown BEFORE reveal. See §6 rules.
  rattle: string;             // What the clerk hears when the wrapped package is shaken. Shown BEFORE reveal. See §6.3.
  title: string;              // Short deadpan name of the useless item
  description: string;        // What it is and why it cannot be used
  workshopNote: string;       // Bureaucratic elf note
  xrayLabel: string;          // Technical X-ray readout: "KEY: VALUE // KEY: VALUE"
  shape: PackageShape;        // Which wrapped + X-ray SVG to render
  wrappingVariant: WrappingVariant; // Paper/ribbon palette
}
```

`catalog/index.ts` exports: the `UnclaimedPackage`, `PackageShape` and `WrappingVariant` types, the typed `packages` array (JSON import cast through the validator in dev), and `useUnclaimedRandomizer`.

---

## 5. User Flow & State Machine

### Entrance and "What is this?"

Every visit starts at the **entrance** (nothing is remembered between visits): the department's wooden front door, the title, a two-sentence premise and a big **"Enter the Workshop"** button. Clicking the button or the door swings it inwards into warm light (instant under reduced motion), then the desk appears. The entrance has no header, only the sound and demo-mode toggles.

On the desk, a **"What is this?"** header button opens the explainer: the premise, three illustrated step cards (read the rhyme, guess in your head, X-ray) and **"Back to the Desk"**. Keyboard focus moves to the new content on each switch.

### Phase `guessing` (initial)

1. On load, `useUnclaimedRandomizer` picks a random package.
2. Display:
   - **Header** (app shell): title **Ho Ho Hopeless** and a subtle **"New Package"** button (skips without revealing).
   - **Metadata strip:** `STATUS: UNCLAIMED` | `LOT #XXX` | `UTILITY: {utilityScore}`.
   - **Wrapped package** visual (`shape` + `wrappingVariant`).
   - **Rhyme** on a gift tag / parchment card.
   - A prominent prompt under the tag: a small red "Your job, inspector", then **"Read the rhyme. Guess what's inside."** (guessing happens in the head; no input field).
   - **Rattling:** clicking the wrapped package, or the secondary **"Rattle Package"** button, shakes it and pins a *Rattle report* slip to the stage corner for a few seconds. Report #1 is the package's own `rattle`; reports #2–#5 are the workshop growing tired of you ("Filed in triplicate.", "There is no warranty.", …); from #6 on the package "is pretending to be asleep" and neither moves nor makes a sound. The count resets with each new package; rattling is only possible before the reveal.
   - Primary CTA: **"Reveal Contents"**.

### Phase `scanning` (~1.0–1.4 s)

- The X-ray sweep plays (see §8). Buttons are disabled.
- `prefers-reduced-motion: reduce` → skip the sweep: cross-fade to the X-ray layer over 200 ms, then go straight to `revealed`.

### Sound cues (only when sound is on)

| Moment | Sound |
|---|---|
| Sound switched on | Switch tick (switching off also stops Santa) |
| Enter the Workshop | *Jingle Bells* (chorus; public domain): glockenspiel melody, oom-pah bass and sleigh bells in time (computed shakes of small bells on every eighth note, firmer on the beat, firmest on 2 and 4) at 150 bpm. Starts as the door opens (1.5 s swing), plays at full volume for 2 s from the click, then fades out over 3 s. Switching sound off fades it out at once. |
| Loudspeaker after the landing page's premise | The premise told like a fairytale by Santa (see *Santa's voice* below): phrase by phrase with storyteller pauses, each sentence opening a touch faster and settling slower, the last phrase ("and wanted by no one") slowest. Pressing a loudspeaker before the greeting has played counts as the greeting, so the greeting never cuts into a reading. |
| Landing page opens | Santa says *"Ho, ho, ho-pless!"* (his laugh, the third "ho" running straight into "pless": the site's name), once per visit. Most browsers refuse sound until the visitor has interacted, so where it cannot play straight away it plays on the first click or key press on the landing page. Only when sound is on. |
| Reveal Contents / Replay Scan | Scanner hum and rising whine for the sweep's duration, ending in a readout blip (short version under reduced motion) |
| Loudspeaker on the rhyme tag | The rhyme read aloud by Santa (see *Santa's voice* below), unhurried, with a pause after each line. Pressing again, a new package or switching sound off stops it. |
| Loudspeaker after the revealed explanation ("Why it's completely useless") | The explanation told by Santa the same way as the landing story. A new package or switching sound off stops it. |
| Scan finishes for the first time | Rubber-stamp thunk (not on replays) |
| Rattle (while the package still moves) | A few uneven knocks that die away |
| Next Unclaimed Package / New Package | Paper rustle |

**Santa's voice.** Everything Santa says (the greeting, the landing story, every rhyme, every explanation) is a recording shipped with the site: AAC files in `src/features/sound/speech/recordings/`, made with Kokoro (open-source neural voice, Apache 2.0, voice `bm_george`, an older British man) running locally. `npm run voices` re-records them all (about 3 minutes; first `npm --prefix scripts/voices install`, kept apart from the site's dependencies) and must be run after changing a rhyme, a description, the premise or the greeting (`npm run voices -- unc-003 ho-ho` re-records only those); a test fails while any of them lacks a recording. A text without a recording falls back to the browser's speech synthesis (Web Speech API) in a deep English voice, lowered and slowed; the loudspeaker is hidden only where neither is available.

### Phase `revealed`

- Show the X-ray layer fully, with `xrayLabel`.
- Fade in the **RevealCard**: `title` ("What's inside"), `description` ("Why it's completely useless"), and `workshopNote` as a stamped monospace footer.
- Replace the CTA with **"Next Unclaimed Package"**; show a secondary **"Replay Scan"** control.

### Randomization Rules (`useUnclaimedRandomizer`)

- Keep `seenIds: Set<string>` in React state for the current session only.
- Always pick at random from unseen packages first.
- When every package has been seen, clear `seenIds` but never return the package that was just shown (no immediate repeat). With a catalog of 1, repeating is allowed.
- Accept the random source as an optional parameter (`random = Math.random`) so tests are deterministic.
- **Demo mode:** a **"Demo mode: Off/On"** toggle next to the sound toggle on the entrance. When on, randomisation is off: packages come in catalog order, top to bottom in `packages.json`, starting with the first and going back to it after the last ("Next Unclaimed Package" and "New Package" both step forward). Switching it on starts from the first package. Like sound, it is not remembered between visits.

---

## 6. Content Guidelines

### 6.1 The Item

1. **Truly useless:** Not just boring (plain socks), but broken by design or absurd in a way you only notice once you think about it: it does its job only where the job doesn't exist, or it is sealed against its own purpose.
2. **Real-sounding:** Describe it like a catalogue listing for an earnest product. The joke lands harder when played straight.

### 6.2 The Rhyme (most important)

The rhyme is the game. It must be **a fair riddle, not a description**. The goal: on the first read the user should *not* know what it is; after the reveal they should think *"oh, of course."*

**Craft rules:**

1. **Form:** Exactly 4 lines, in iambic tetrameter (8 syllables, da-DUM ×4), rhymed AABB or ABAB. Small metrical variations are fine only if the line still reads aloud smoothly.
2. **True rhymes only.** No near rhymes (`off / leaf`), no rhyming a word with itself, no padding words added just to land a rhyme.
3. **Every line earns its place.** No filler like "this is a gift for you." Each line is a clue, a misdirection or the twist.
4. **Speak as the object (or about it) through character, not function.** Give it a personality (loyal, brave, stubborn) whose flaw is the uselessness.
5. **Structure:** lines 1–2 set up what the object proudly *does*; lines 3–4 turn to why it is pointless.

**Concealment rules (it must not be too evident):**

1. **Never** use the item's name, any word from its `title`, its category noun, or obvious synonyms (e.g. for a torch: *torch, flashlight, lamp, light, beam, battery, bulb*).
2. **Never** name the item's main verb directly (*read, brew, illuminate, listen*). Point at it sideways through a related image (*a spine to bend* for books; *chase off gloom* for light).
3. At most **one** concrete clue per rhyme; everything else should be about character or circumstance.
4. **Read-aloud test:** if someone hearing the rhyme for the first time would name the item within five seconds, it is too obvious. Rewrite.
5. **Fairness test:** after the reveal, every line must make sense in hindsight. No clue may be false.

The validation script enforces rule 1 automatically against `title` (§7); the rest need human/agent review of every entry.

### 6.3 Rattle

- One deadpan sentence or two about what shaking the package sounds like.
- It is shown before the reveal, so the **concealment rules of §6.2 apply** (the validator checks it against `title`). It should add texture, not a second clue: if the rhyme already points at something, the rattle must not point at it too.

### 6.4 Workshop Note & X-Ray Label

- `workshopNote`: written by a tired North Pole logistics clerk. Dates, departments, shelf numbers, small grievances. One or two sentences.
- `xrayLabel`: 2–3 `KEY: VALUE` pairs separated by ` // `, all caps. It may hint at the item, since the user only sees it after the reveal.

### 6.5 Seed Data (`src/features/catalog/data/packages.json`)

The catalog started with these 3 packages, covering three shapes (`envelope`, `cylinder`, `box-square`). It now holds 13, using all five shapes; the file itself is the source of truth.

```json
[
  {
    "id": "unc-001",
    "lotNumber": "LOT #001",
    "status": "UNCLAIMED",
    "utilityScore": "0%",
    "rhyme": "I'm slender, loyal, flat and true;\nI mark the spot you wandered to.\nBut this tale has no spine to bend —\nIt's breathed, not bound, from end to end.",
    "title": "A Leather Bookmark for Audiobooks",
    "description": "Hand-stitched from genuine synthetic leather with a brass-effect tassel. Engineered to sit precisely between chapter 4 and chapter 5 of an MP3 file. Compatible with all major streaming formats in the sense that it does not interfere with any of them.",
    "workshopNote": "Returned by Quality Control, Dec 2011. Tester spent six hours trying to insert it into a pair of headphones. Tester has been reassigned.",
    "xrayLabel": "MATERIAL: FAUX LEATHER // PAGES DETECTED: 0 // COMPATIBILITY: NONE",
    "shape": "envelope",
    "wrappingVariant": 2
  },
  {
    "id": "unc-002",
    "lotNumber": "LOT #002",
    "status": "UNCLAIMED",
    "utilityScore": "0% (100% at noon)",
    "rhyme": "I'm dauntless when the day is fair\nAnd chase off gloom that isn't there;\nBut when the dark comes, cold and deep,\nI fold my arms and fall asleep.",
    "title": "A Solar-Powered Torch",
    "description": "A rugged aluminium torch with a high-efficiency solar panel and no battery whatsoever. Delivers a brilliant 300-lumen beam under direct sunlight, when you can already see perfectly well, and switches off at dusk to save power for the following noon.",
    "workshopNote": "Tested in the Polar Night Division, December through January. No reading obtained. Filed under 'Seasonal (wrong season)'.",
    "xrayLabel": "OUTPUT AT 00:00: 0 LM // OUTPUT AT 12:00: UNNECESSARY // CELL: ABSENT",
    "shape": "cylinder",
    "wrappingVariant": 4
  },
  {
    "id": "unc-003",
    "lotNumber": "LOT #003",
    "status": "UNCLAIMED",
    "utilityScore": "-2% (wastes hot water)",
    "rhyme": "They dip me in, then pause, then stare,\nAnd dip again with hopeful care.\nI'm sealed against the thing I'm for:\nI rise as dry as just before.",
    "title": "A Box of Twenty Waterproof Tea Bags",
    "description": "Premium Assam leaves, hermetically sealed inside a triple-laminated, fully waterproof pouch for guaranteed freshness. The leaves stay fresh indefinitely because no water can ever reach them. Each bag can be reused forever, as it is never actually used.",
    "workshopNote": "Steeped for 72 hours by Beverage Testing, Shelf 4B. Water remained water. Kettle has filed a complaint.",
    "xrayLabel": "MOISTURE INGRESS: 0.000% // INFUSION: REFUSED // SEAL: PERFECT",
    "shape": "box-square",
    "wrappingVariant": 1
  }
]
```

New packages continue the `unc-NNN` / `LOT #NNN` numbering. Each one must pass §6.2 before it is added.

---

## 7. Validation (`scripts/validate-packages.ts`)

Run it as `npm run validate` and also from `prebuild`. It uses the pure rules in `catalog/model/validatePackage.ts`. Fail the build if any of these is broken:

- `id`s are unique and match `^unc-\d{3}$`; `lotNumber` matches the id's number (`LOT #001`).
- `status === 'UNCLAIMED'`; `shape` is a valid `PackageShape` **and** is listed in `xray/shapes/supportedShapes.ts` (which `shapeRegistry.ts` is typed against); `wrappingVariant` is 1–5.
- No field is empty or whitespace-only.
- **Concealment check for `rattle`:** same rule as for the rhyme below.
- `rhyme` has exactly 4 non-empty lines.
- **Concealment check:** no word of 4+ letters from `title` (ignoring stop words such as *a, of, for, the, with*) appears in `rhyme`. Compare case-insensitively on whole words and simple stems (strip trailing *s / es / ed / ing*).
- Warn, without failing, if any rhyme line is outside 7–9 syllables (a simple vowel-group heuristic is enough).

---

## 8. Visual & X-Ray Design (`xray` feature)

### 8.1 Package Visuals

- One file per shape in `xray/shapes/`, each exporting a `Wrapped` and an `Xray` SVG component with the same `viewBox`.
- Wrapped layers read colours from CSS custom properties (`--paper`, `--paper-pattern`, `--ribbon`, `--ribbon-shadow`) set by a `data-variant="1..5"` attribute (`wrapping/wrappingVariants.css`).
- X-ray layers: a dark slate/blue-black background, cyan/emerald phosphor outlines, a faint grid, measurement ticks along the edges and a vague internal silhouette. The silhouette is generic per shape (e.g. a flat rectangle in the envelope, a tube in the cylinder), so the X-ray does not give away the specific item before the text reveal. A package may instead have its own drawing of the item (`xray/items/`, registered by package id in `itemRegistry.ts`, drawn inside its shape's frame), which replaces the generic silhouette for that package only: so far the inflatable dartboard (LOT #001), the waterproof tea bags (LOT #002), the snow globe with no snow (LOT #003), the ladder with no rungs (LOT #004), the paper fire blanket (LOT #005), the solar torch (LOT #006), the paper bookmark (LOT #007), the mesh umbrella (LOT #008), the roll of transparent wrapping paper (LOT #009), the wireless extension cord (LOT #010), the fireproof matches (LOT #011) and the glass hammer (LOT #013). `xrayLabel` is drawn as monospace phosphor text in the bottom-left corner.

### 8.2 The Sweep

- Stack the **wrapped layer** (`z-index: 1`) and the **X-ray layer** (`z-index: 2`) exactly on top of each other in a fixed-aspect container.
- Animate the X-ray layer from `clip-path: inset(0 100% 0 0)` to `inset(0 0% 0 0)` with `ease-in-out` over ~1.2 s.
- Move a bright vertical **ScannerBeam** (2–3 px core with a cyan `box-shadow` glow) across the same percentages, using the same keyframe timing, so the beam always sits exactly on the clip edge.
- Signal completion with `onAnimationEnd` on the X-ray layer. Do not use `setTimeout`.
- **Replay Scan** resets to the wrapped state and runs the sweep again (restart the animation by changing a `key`).

### 8.3 Palette (`shared/styles/tokens.css`)

Warm parchment, postal-stamp red, pine green, ink brown; X-ray mode uses near-black slate with phosphor cyan (`#5ff2ff`-ish) and emerald accents. Typography: a serif for the rhyme tag, a monospace for metadata, stamps and X-ray readouts.

---

## 9. Implementation Roadmap

1. **Scaffold:** Vite + React + TypeScript. Create the feature folder structure from §3 with empty `index.ts` barrels. Add the design tokens and global styles.
2. **Catalog:** Types, the 3-package seed JSON, `validatePackage.ts`, the validation script wired into `prebuild`.
3. **Randomizer:** `useUnclaimedRandomizer` with session-based non-repeating selection and an injectable random source. Unit-test the exhaustion/no-immediate-repeat behaviour with the 3 seed packages.
4. **X-ray:** `envelope`, `cylinder` and `box-square` shapes (wrapped + X-ray), wrapping variants, `XrayVisualizer` with sweep, beam, replay and the reduced-motion fallback.
5. **Inspection:** `useInspectionPhase`, `MetadataStrip`, `RhymeTag`, `RevealCard`, `InspectionDesk`. Assemble in `App.tsx` with the `Header`.
6. **Content expansion (later):** Add packages in small batches. Every rhyme must meet §6.2; review each batch for meter, true rhymes and concealment before merging. Add `box-tall` / `irregular` shapes when the first package needs them.
7. **Static build:** `npm run build`. Check that `dist/` works offline and when served from a static S3 bucket (relative `base` in `vite.config.ts`). `scripts/check-dist.ts` runs after every build and fails on absolute paths, remote resources or missing assets; `scripts/deploy-s3.sh` uploads with long-lived caching for hashed assets and `no-cache` for `index.html`.
8. **Link previews:** Open Graph + Twitter `summary_large_image` tags in `index.html` with absolute URLs from `VITE_SITE_URL`, and a 1200×630 JPEG (`public/og-image.jpg`, under ~300 KB) rendered from `scripts/og/og-image.html`. `check-dist.ts` verifies the URLs are absolute and the image ships.
