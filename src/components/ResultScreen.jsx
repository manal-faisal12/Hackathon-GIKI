import { triage } from '../logic/triage.js';
import { ZONE_LABELS, ZONE_ICONS } from '../logic/bodyZones.js';
import { qualityById } from './QualityScreen.jsx';
import PainFace, { LEVEL_WORDS } from './PainFace.jsx';
import TimelineChart from './TimelineChart.jsx';
import { Tap, Caption, BigIcon } from './ui.jsx';

const CARD = {
  green: 'bg-emerald-100 border-emerald-500 text-emerald-950',
  yellow: 'bg-amber-100 border-amber-500 text-amber-950',
  red: 'bg-red-100 border-red-600 text-red-950',
};
const LIGHT = { green: 'bg-emerald-500', yellow: 'bg-amber-400', red: 'bg-red-600' };

function TrafficLight({ level }) {
  return (
    <div className="flex flex-col gap-2 bg-ink rounded-2xl p-2" aria-hidden="true">
      {['red', 'yellow', 'green'].map((k) => (
        <span key={k} className={`h-8 w-8 rounded-full ${k === level ? LIGHT[k] + ' ring-4 ring-white/70' : 'bg-white/15'}`} />
      ))}
    </div>
  );
}

export default function ResultScreen({ session, onRecheck, onRestart }) {
  const result = triage(session);
  const { zone, timeline, answers } = session;
  const latest = timeline[timeline.length - 1].level;
  const quality = qualityById(session.quality);
  const concerns = answers.filter((a) => a.concern && !a.redFlag).map((a) => a.concern);

  return (
    <div className="flex flex-col items-center gap-6 w-full max-w-5xl">
      {/* Urgency card */}
      <section
        className={`w-full rounded-[2rem] border-8 ${CARD[result.level]} flex items-center gap-6 px-6 md:px-10 py-6 shadow-lg`}
        aria-live="assertive"
        aria-label={result.title}
      >
        <TrafficLight level={result.level} />
        <BigIcon size="text-8xl md:text-9xl">{result.icon}</BigIcon>
        <div className="flex flex-col">
          <span className="text-3xl md:text-5xl font-extrabold leading-tight">{result.title}</span>
          {result.redFlags.length > 0 && <span className="text-lg md:text-xl mt-1 font-semibold">⚠️ {result.redFlags[0]}</span>}
        </div>
      </section>

      <div className="grid md:grid-cols-2 gap-6 w-full">
        {/* Timeline */}
        <section className="rounded-3xl bg-white shadow p-5 flex flex-col gap-3">
          <div className="flex items-center gap-3">
            <span className="text-3xl" aria-hidden="true">📈</span>
            <h2 className="text-lg font-bold text-ink/80">Pain this session</h2>
          </div>
          <TimelineChart timeline={timeline} />
          <Tap onClick={onRecheck} label="Check pain again" className="no-print w-full h-24 flex-row! gap-4!">
            <span className="text-5xl" aria-hidden="true">🔁</span>
            <PainFace level={latest} size={56} />
            <Caption>Check again</Caption>
          </Tap>
        </section>

        {/* Provider summary */}
        <section className="rounded-3xl bg-white shadow p-5 flex flex-col gap-3 text-base" aria-label="Summary for healthcare provider">
          <div className="flex items-center gap-3">
            <span className="text-3xl" aria-hidden="true">🩺</span>
            <h2 className="text-lg font-bold text-ink/80">For the healthcare provider</h2>
          </div>
          <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2">
            <dt className="text-ink/55">Location</dt>
            <dd className="font-semibold">{ZONE_ICONS[zone]} {ZONE_LABELS[zone]}</dd>
            <dt className="text-ink/55">Pain now</dt>
            <dd className="font-semibold">{latest}/10 — {LEVEL_WORDS[latest]}</dd>
            <dt className="text-ink/55">Type</dt>
            <dd className="font-semibold">{quality ? `${quality.icon} ${quality.label}` : '—'}</dd>
            <dt className="text-ink/55">Trend</dt>
            <dd className="font-semibold">{timeline.map((e) => e.level).join(' → ')}</dd>
            <dt className="text-ink/55">Urgency</dt>
            <dd className="font-semibold">{result.dot} {result.title} <span className="text-ink/50 font-normal">(score {result.score})</span></dd>
          </dl>

          {(result.redFlags.length > 0 || concerns.length > 0) && (
            <div className="rounded-2xl bg-paper p-3">
              <p className="font-bold mb-1">Flags</p>
              <ul className="list-none space-y-1">
                {result.redFlags.map((f) => <li key={f}>🔴 {f}</li>)}
                {concerns.map((c) => <li key={c}>🟡 {c}</li>)}
              </ul>
            </div>
          )}

          <details className="rounded-2xl bg-paper p-3" open>
            <summary className="font-bold cursor-pointer">Answers ({answers.length})</summary>
            <ul className="mt-2 space-y-1">
              {answers.map((a) => (
                <li key={a.nodeId} className="flex gap-2">
                  <span aria-hidden="true">{a.icon}</span>
                  <span className="text-ink/70">{a.prompt}</span>
                  <span className="font-semibold ml-auto whitespace-nowrap">{a.answerLabel}</span>
                </li>
              ))}
            </ul>
          </details>
          <p className="text-xs text-ink/50 mt-auto">
            PainBridge is a communication aid, not a diagnostic tool. Clinical judgement always applies.
          </p>
        </section>
      </div>

      <div className="no-print grid grid-cols-2 gap-5 w-full max-w-xl">
        <Tap onClick={() => window.print()} label="Print summary" className="h-24">
          <BigIcon>🖨️</BigIcon>
          <Caption>Print</Caption>
        </Tap>
        <Tap onClick={onRestart} label="New patient" className="h-24">
          <BigIcon>🆕</BigIcon>
          <Caption>New</Caption>
        </Tap>
      </div>
    </div>
  );
}
