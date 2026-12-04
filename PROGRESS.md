# PainBridge — Progress Log

## Status: ✅ Phase 3 complete (every page fits on one screen, no scrolling). Waiting for go-ahead on the next phase.

_Last updated: 2026-12-05_

---

## How to run

```bash
npm install
npm run dev        # http://localhost:5173
npm test           # 17 logic tests (decision tree + triage + session)
npm run build      # production build -> dist/ (deploy to Vercel / GitHub Pages)
npm run audio      # (re)generate voice clips after changing any text, needs: pip install edge-tts
```

Requires Node.js (installed: v26 LTS via winget). `npm run audio` also needs Python plus `edge-tts`.

### Demo shortcuts (for rehearsal / fallback screenshots)
Open with `?demo=<step>` to jump into the scripted chest-pain demo:

| URL | Screen |
| --- | --- |
| `/?demo=body` | Body diagram |
| `/?demo=scale` | Pain scale (chest selected) |
| `/?demo=quality` | Pain quality picker |
| `/?demo=questions` | Chest follow-up questions |
| `/?demo=result` | 🔴 Result with timeline 8 → 6 → 9 |

---

## Phase 3: No-scroll, single-screen layout (done)

User feedback: "make the pages smaller, so a person doesn't have to scroll down to select something."

- **Target**: a laptop browser window of about **1366×650** of usable space (also covers 1280×720 projectors).
  Every page and every selectable control is visible without scrolling. Screenshots were checked for all six pages at that size.
- **Shell**: the app is now exactly one screen tall (`h-screen`). The content area takes the remaining height and only scrolls as a
  fallback on very small windows. The sidebar is narrower (260px), the step list is tighter, and the settings are a 2×2 grid
  (Audio | Dwell / اردو | EN). The top bar is shorter.
- **Body**: the figure scales to the available height. The side panel (Front/Back, Selected area, Confirm) fills the same height.
- **Scale / Quality / Questions**: smaller previews, tiles and icons, centred vertically. All buttons stay ≥80px (scale tiles 112px,
  answers 160px).
- **Result**: rebuilt as a compact banner (with a mini body figure) and **3 columns**: Pain report | Flags & responses | Trend chart +
  Check again + Print + New patient. Long lists scroll *inside* their card (for the provider), so the patient's action buttons are
  always on screen.
- **Welcome**: smaller hero, and the disclaimer moved into the badge, so everything fits above the fold.

---

## Phase 2: Professional UI + audio (done)

User feedback: "UI is very child-like; add audio that speaks each button on hover, and speaks each page's question in Urdu."

### Visual redesign
- **Clinical look**: navy sidebar plus a slate/white canvas with a teal accent, Inter font, and Noto Nastaliq Urdu for Urdu text.
  Emoji were replaced with `lucide-react` line icons in tinted tiles.
- **Welcome page**: a dark hero ("Communicate pain without words.") with the Urdu tagline, a large Start / شروع کریں button,
  four feature cards, and a preview of the body figure with floating result chips.
- **App shell**: the left sidebar has a stepper (Location → Intensity → Character → Follow-up → Result) that shows the captured
  values, plus accessibility settings. The sticky top bar holds Back, Restart, the current question
  (**Urdu large, English below**), and a **Repeat** button that replays the audio.
- **Body diagram**: rebuilt as one smooth human silhouette. Zones are clipped to the body, and the arms follow their real outline.
  It has an anterior/posterior label, RIGHT/LEFT markers in English and Urdu (patient's side), a Front/Back segmented toggle,
  a "Selected area" panel with the Urdu name, and a pulsing red highlight on the selected zone.
- **Pain scale**: a preview panel with a large face, a big number and the descriptor in English and Urdu. The 10 tiles have
  line-style faces and a severity colour strip (teal → amber → rose).
- **Quality**: four cards with icon tiles (Flame / Zap / Weight / Waves), the English label and description, and the Urdu label.
- **Questions**: an icon tile, a "Question N" label, the Urdu question (large) and the English question (for the provider). Yes / Not sure / No
  are large round icon buttons with Urdu labels.
- **Result**: a colour-graded urgency banner (Siren / Stethoscope / House) with English and Urdu titles and the red-flag line, then a
  **Pain report** card (location, intensity, character, trend, triage score, mini body figure, clinical flags,
  patient responses with Yes/No pills), the trend chart, Check again, Print, and New patient.
- Pages fade in, and `prefers-reduced-motion` is respected.

### Audio
- **Speak on hover**: hovering any button or body zone for about 0.3 s speaks what it means. Keyboard or switch focus speaks it too.
- **Page narration**: every new page speaks its question automatically (Urdu by default). This includes each follow-up question,
  the re-check prompt, and the triage result.
- **Settings** (sidebar on desktop, compact row on small screens and the welcome page), saved in localStorage:
  Audio on/off · language **اردو / EN** · Dwell select on/off.
- **Voices**: 184 pre-generated neural-voice mp3 clips in `public/audio/` (Urdu: `ur-PK-UzmaNeural`,
  English: `en-US-JennyNeural`). They work **offline** and sound the same in every browser. If a clip is missing, the app falls back
  to the browser's `speechSynthesis`.
- How it works: all text lives in `src/i18n/strings.js` and the decision tree (`ur` field). `src/audio/phrases.js`
  gives each phrase a stable hash id, `scripts/export-phrases.mjs` lists them all, and `scripts/gen_audio.py` generates the clips
  (it only generates new ones).
- Browser limitation: audio can't play until the user's **first click** (autoplay policy), so the welcome page is silent until
  Start (or a settings button) is pressed. Every page after that is narrated.

### New / changed files
- `src/i18n/strings.js`: bilingual catalogue (UI, page questions, zones, levels, qualities, triage)
- `src/audio/speech.js`, `src/audio/phrases.js`, `scripts/export-phrases.mjs`, `scripts/gen_audio.py`, `public/audio/*.mp3`
- `src/components/BodyFigure.jsx` (new silhouette), `Icon.jsx` (lucide map)
- All screens restyled. `decisionTree.js` gained Urdu prompts and icon names. `bodyZones.js` has the new geometry.

---

## Phase 1: MVP (done), all 7 PRD core features

| # | PRD Feature | Status | Where |
| --- | --- | --- | --- |
| 1 | Body diagram, front/back, clickable zones | ✅ | `BodyScreen.jsx`, `BodyFigure.jsx`, `logic/bodyZones.js` |
| 2 | Visual pain scale 1–10 | ✅ | `ScaleScreen.jsx`, `PainFace.jsx` |
| 3 | Pain quality selector (burning / stabbing / aching / throbbing) | ✅ | `QualityScreen.jsx` |
| 4 | Smart symptom decision tree | ✅ | `logic/decisionTree.js` |
| 5 | Session pain timeline + trend graph | ✅ | `TimelineChart.jsx` |
| 6 | Urgency triage 🟢 🟡 🔴 | ✅ | `logic/triage.js`, `ResultScreen.jsx` |
| 7 | Accessibility-first UI (≥80px targets, no drag) | ✅ | `components/ui.jsx` |

### Logic layer (Manal, backend)
- **Decision tree**: hardcoded trees for 11 zones (head, neck, chest, abdomen, pelvis, upper back, lower back,
  hips, left/right arm, left/right leg).
  - Chest → left arm → short of breath → sweating (cardiac)
  - Head → sudden onset → worst ever → fever → stiff neck → face droop → vision (bleed / meningitis / stroke)
  - Abdomen → visual quadrant picker → after eating (gallbladder) / worse walking (appendix) → fever → vomit → blood
  - Lower back → injury → saddle numbness → bladder control (cauda equina)
  - Left arm checks the cardiac pattern first; legs check for DVT signs
  - "Not sure" follows the "no" path and never scores.
- **Triage**: `score = zone base risk + severity (≥8:+2, ≥5:+1) + answer points + worsening (+1)`.
  🔴 any red flag or score ≥ 6 · 🟡 score ≥ 3 · 🟢 otherwise. Returns the reasons and red flags.
- **Session**: pure reducer with a history stack (Back), timeline `{level, time}`, re-check mode.

### Testing (Fatima)
- `tests/logic.test.js`: 17 passing (tree integrity, demo branch = red, green/yellow/red cases per region,
  worsening timeline, Back, invalid input).
- Headless-Chrome screenshots of all screens checked after each phase; no console errors.

---

## Known gaps
- Pain faces are coded SVG line art. Custom illustrations could still replace them (same `level` prop).
- The neck zone is the smallest target on the body figure.
- Not yet tested with real Eviacam (needs a webcam).
- The medical rules are demo heuristics and are **not clinically validated** (pitch: communication aid, not diagnosis).
- The Urdu translations were written by the developer. A native speaker should review them.
- Nothing persists after a reload apart from the audio/dwell settings.

## Possible next steps (awaiting go-ahead)
- [ ] Native-speaker review of the Urdu text, then `npm run audio`
- [ ] Real Eviacam pass and target-size tuning
- [ ] Deploy to Vercel / GitHub Pages
- [ ] Demo script + fallback recording (Fatima)
- [ ] Optional: QR / shareable summary for the provider

---

## Change log
- **2026-12-05 (Phase 3)**: Single-screen layout. No page scrolls at 1366×650. Result page uses 3 columns. Compact sidebar/settings. Tests 17/17, build passes.
- **2026-12-05 (Phase 2)**: Professional redesign (sidebar shell, new silhouette, lucide icons, Inter + Nastaliq).
  Bilingual Urdu/English UI text. Hover-to-speak on every control and auto-narration of each page's question in Urdu,
  using 184 pre-generated neural voice clips with a speechSynthesis fallback. Audio/language/dwell settings. Tests 17/17, build passes.
- **2026-12-05 (Phase 1)**: Installed Node.js LTS. Scaffolded Vite + React 19 + Tailwind v4. Built all 7 MVP features,
  the logic test suite, `?demo=` presets and the print view.
