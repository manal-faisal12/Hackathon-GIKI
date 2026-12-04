# PainBridge — Progress Log

## Status: ✅ MVP built and running (Phase 1 complete) — waiting for go-ahead on next phase

_Last updated: 2026-12-05_

---

## How to run

```bash
npm install
npm run dev        # http://localhost:5173
npm test           # 17 logic tests (decision tree + triage + session)
npm run build      # production build -> dist/ (deploy to Vercel / GitHub Pages)
```

Requires Node.js (installed: v26 LTS via winget).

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

## What's done (MVP — all 7 PRD core features)

| # | PRD Feature | Status | Where |
| --- | --- | --- | --- |
| 1 | Body diagram — front/back SVG, clickable zones | ✅ | `src/components/BodyScreen.jsx`, `src/logic/bodyZones.js` |
| 2 | Visual pain scale 1–10 (pictorial faces) | ✅ | `src/components/ScaleScreen.jsx`, `PainFace.jsx` |
| 3 | Pain quality selector 🔥 ⚡ 💪 🌊 | ✅ | `src/components/QualityScreen.jsx` |
| 4 | Smart symptom decision tree | ✅ | `src/logic/decisionTree.js` |
| 5 | Session pain timeline + trend graph | ✅ | `src/components/TimelineChart.jsx` |
| 6 | Urgency triage 🟢 🟡 🔴 | ✅ | `src/logic/triage.js`, `ResultScreen.jsx` |
| 7 | Accessibility-first UI (≥80px targets, no drag) | ✅ | `src/components/ui.jsx` |

### Flow
Welcome ▶ → 📍 Body → 📏 Scale → ❓ Quality → 🩺 Questions → 📋 Result (🔁 re-check → Scale → Result)

### Logic layer (Manal — backend)
- **Decision tree** (`decisionTree.js`): hardcoded JSON-like trees for 11 zones:
  head, neck, chest, abdomen, pelvis, upper back, lower back, hips, left/right arm, left/right leg.
  - Chest → left arm → short of breath → sweating (cardiac)
  - Head → sudden onset → worst ever → fever → stiff neck → face droop → vision (bleed / meningitis / stroke)
  - Abdomen → *visual quadrant picker* → after eating (gallbladder) / worse walking (appendix) → fever → vomit → blood
  - Lower back → injury → saddle numbness → bladder control (cauda equina)
  - Left arm checks the cardiac pattern first; legs check for DVT signs
  - Node types: yes/no (👍 / 🤷 / 👎) and multiple choice. "Not sure" follows the "no" path and never scores.
- **Triage** (`triage.js`), deterministic and explainable:
  `score = zone base risk + severity (≥8:+2, ≥5:+1) + answer points + worsening (+1)`
  → 🔴 any red-flag answer or score ≥ 6 · 🟡 score ≥ 3 · 🟢 otherwise.
  Returns the reasons list and red flags that the provider summary shows.
- **Session** (`session.js`): pure reducer with a history stack (powers ⬅️ Back), timeline of
  `{level, time}` entries, re-check mode.

### UI (Minahil — UI/UX)
- Calm off-white/teal palette; icons carry meaning, and small grey captions are for caregivers/providers.
- Every interactive element is ≥80px; select + ✓ confirm on body and scale (prevents accidental head-gesture picks).
- Header: ⬅️ Back, 🏠 Start over, 5-step progress bar, 👁️ **Dwell toggle** (hover 1.2 s = click, with an amber
  progress bar). It is off by default because Eviacam has its own OS-level dwell click.
- Keyboard/switch access: all targets are focusable (including SVG zones) with a thick amber focus ring.
- Result screen: big colour-coded card + traffic light + icon (🏠 / 🩺 / 🚑), trend chart with hover tooltip,
  structured **provider summary** (location, level, type, trend, urgency, flags, all answers), 🖨️ Print (print CSS hides controls).
- `prefers-reduced-motion` respected.

### Testing (Fatima)
- `tests/logic.test.js` has 17 passing tests: every zone has a tree, every `next` link resolves, and the
  demo branch is 🔴. It also covers green/yellow/red cases for chest, head, abdomen, lower back, arm, leg, the timeline
  worsening logic, Back, and invalid input.
- Headless-Chrome screenshots of all six screens checked visually.

---

## Known gaps / placeholders (MVP shortcuts)
- **Pain-scale art**: faces are coded SVG placeholders. PRD asks for illustrations (resting → "hit by a car");
  Minahil can swap the artwork inside `PainFace.jsx` and keep the same `level` prop.
- **Question icons** are emoji. Custom illustrations would be clearer (e.g. "pain spreads to arm" diagram).
- **Neck zone** is the smallest target (~65×30 px on a laptop screen). It is still clickable, but should be enlarged or given a zoom.
- **Eviacam**: not yet tested with the real software (needs Windows + webcam).
- Progress dots on the question screen count all nodes in the tree, not the actual path length.
- Medical rules are plausible heuristics written for the demo. They have **not** been clinically validated (pitch: communication aid, not diagnosis).
- Nothing persists after a page reload (in-memory only, as specified).

## Possible next steps (awaiting go-ahead)
- [ ] Real Eviacam pass and target-size tuning
- [ ] Custom illustrations for pain scale + question icons
- [ ] Deploy to Vercel / GitHub Pages
- [ ] Demo script + fallback recording (Fatima)
- [ ] Stretch: audio prompts / multi-language captions
- [ ] Optional: QR / shareable summary for the provider

---

## Change log
- **2026-12-05** — Installed Node.js LTS. Scaffolded Vite + React 19 + Tailwind v4. Built all 7 MVP features,
  the logic test suite (17/17 passing), `?demo=` presets, and print view. Production build passes. Dev server running on :5173.
