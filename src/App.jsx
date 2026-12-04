import { useReducer, useState } from 'react';
import { reducer, initialState } from './logic/session.js';
import { initFromUrl } from './logic/demo.js';
import { DwellContext, Tap, Caption, BigIcon } from './components/ui.jsx';
import BodyScreen from './components/BodyScreen.jsx';
import ScaleScreen from './components/ScaleScreen.jsx';
import QualityScreen from './components/QualityScreen.jsx';
import QuestionScreen from './components/QuestionScreen.jsx';
import ResultScreen from './components/ResultScreen.jsx';

const STEPS = ['body', 'scale', 'quality', 'questions', 'result'];
// Pictorial step headers — the icon is the instruction; caption is for caregivers.
const STEP_HEAD = {
  body: { icon: '📍', text: 'Where does it hurt?' },
  scale: { icon: '📏', text: 'How much does it hurt?' },
  quality: { icon: '❓', text: 'What does it feel like?' },
  questions: { icon: '🩺', text: 'A few more questions' },
  result: { icon: '📋', text: 'Result' },
};

function Welcome({ onStart }) {
  return (
    <div className="flex flex-col items-center gap-10 text-center">
      <div className="flex items-center gap-6 text-8xl md:text-9xl" aria-hidden="true">
        <span>🤕</span>
        <span className="text-calm">→</span>
        <span>🩺</span>
      </div>
      <Tap onClick={onStart} label="Start" className="w-72 h-40 md:w-96 md:h-48 bg-calm! border-calm! text-white shadow-xl">
        <span className="text-8xl leading-none" aria-hidden="true">▶</span>
      </Tap>
      <p className="text-ink/50 text-lg max-w-md">Communicate pain without words.</p>
    </div>
  );
}

export default function App() {
  const [state, dispatch] = useReducer(reducer, initialState, initFromUrl);
  const [dwell, setDwell] = useState(false);
  const { step } = state;
  const head = STEP_HEAD[step];
  const stepIndex = STEPS.indexOf(step);

  return (
    <DwellContext.Provider value={dwell}>
      <div className="min-h-full flex flex-col">
        <header className="no-print flex items-center gap-3 md:gap-5 px-4 md:px-8 py-3 bg-white/70 backdrop-blur border-b border-ink/10">
          <Tap onClick={() => dispatch({ type: 'BACK' })} disabled={!state.history.length} label="Back" className="w-24">
            <BigIcon size="text-4xl">⬅️</BigIcon>
          </Tap>
          <Tap onClick={() => dispatch({ type: 'RESET' })} disabled={step === 'welcome'} label="Start over" className="w-24">
            <BigIcon size="text-4xl">🏠</BigIcon>
          </Tap>

          <div className="flex-1 flex flex-col items-center gap-2">
            <div className="flex items-center gap-2 text-xl md:text-2xl font-extrabold tracking-tight text-calm">
              <span aria-hidden="true">🌉</span> PainBridge
            </div>
            {stepIndex >= 0 && (
              <div className="flex gap-2" aria-label={`Step ${stepIndex + 1} of ${STEPS.length}`}>
                {STEPS.map((s, i) => (
                  <span key={s} className={`h-2.5 w-10 rounded-full ${i <= stepIndex ? 'bg-calm' : 'bg-ink/15'}`} />
                ))}
              </div>
            )}
          </div>

          <Tap onClick={() => setDwell((d) => !d)} selected={dwell} label={dwell ? 'Hover-to-select is ON' : 'Hover-to-select is OFF'} className="w-24">
            <BigIcon size="text-4xl">👁️</BigIcon>
            <Caption className="text-xs!">{dwell ? 'Dwell ON' : 'Dwell'}</Caption>
          </Tap>
        </header>

        <main className="flex-1 flex flex-col items-center justify-center gap-6 px-4 md:px-8 py-6">
          {head && (
            <h1 className="no-print flex items-center gap-4">
              <span className="text-5xl md:text-6xl" aria-hidden="true">{head.icon}</span>
              <span className="text-xl md:text-2xl font-semibold text-ink/60">{head.text}</span>
            </h1>
          )}

          {step === 'welcome' && <Welcome onStart={() => dispatch({ type: 'START' })} />}
          {step === 'body' && (
            <BodyScreen
              view={state.view}
              initialZone={state.zone}
              onView={(view) => dispatch({ type: 'SET_VIEW', view })}
              onConfirm={(zone) => dispatch({ type: 'CONFIRM_ZONE', zone })}
            />
          )}
          {step === 'scale' && (
            <ScaleScreen
              key={state.timeline.length}
              recheck={state.recheck}
              onConfirm={(level) => dispatch({ type: 'CONFIRM_SEVERITY', level })}
            />
          )}
          {step === 'quality' && <QualityScreen onSelect={(quality) => dispatch({ type: 'SELECT_QUALITY', quality })} />}
          {step === 'questions' && (
            <QuestionScreen
              zone={state.zone}
              nodeId={state.nodeId}
              answeredCount={state.answers.length}
              onAnswer={(answer) => dispatch({ type: 'ANSWER', answer })}
            />
          )}
          {step === 'result' && (
            <ResultScreen
              session={state}
              onRecheck={() => dispatch({ type: 'RECHECK' })}
              onRestart={() => dispatch({ type: 'RESET' })}
            />
          )}
        </main>
      </div>
    </DwellContext.Provider>
  );
}
