import { getNode, getTree } from '../logic/decisionTree.js';
import { Tap, Caption, BigIcon } from './ui.jsx';

// Mini belly diagram with the chosen region highlighted (front view: patient's right on viewer's left).
const QUAD = {
  UR: { x: 10, y: 10, w: 40, h: 40 },
  UL: { x: 50, y: 10, w: 40, h: 40 },
  LR: { x: 10, y: 50, w: 40, h: 40 },
  LL: { x: 50, y: 50, w: 40, h: 40 },
  C: { x: 32, y: 32, w: 36, h: 36, round: true },
};

function QuadrantIcon({ region }) {
  const q = QUAD[region];
  return (
    <svg width="96" height="96" viewBox="0 0 100 100" aria-hidden="true">
      <rect x="10" y="10" width="80" height="80" rx="18" fill="#e9e2d6" stroke="#b9ad9a" strokeWidth="3" />
      <line x1="50" y1="12" x2="50" y2="88" stroke="#b9ad9a" strokeWidth="2" strokeDasharray="4 4" />
      <line x1="12" y1="50" x2="88" y2="50" stroke="#b9ad9a" strokeWidth="2" strokeDasharray="4 4" />
      {q.round ? (
        <circle cx="50" cy="50" r="18" fill="#e0634f" />
      ) : (
        <rect x={q.x + 4} y={q.y + 4} width={q.w - 8} height={q.h - 8} rx="10" fill="#e0634f" />
      )}
      <circle cx="50" cy="50" r="3" fill="#7c6f5c" />
    </svg>
  );
}

function Progress({ zone, answered }) {
  const total = Object.keys(getTree(zone).nodes).length;
  return (
    <div className="flex gap-2" aria-hidden="true">
      {Array.from({ length: Math.max(total, answered + 1) }, (_, i) => (
        <span key={i} className={`h-3 w-3 rounded-full ${i < answered ? 'bg-calm' : i === answered ? 'bg-amber-400' : 'bg-ink/15'}`} />
      ))}
    </div>
  );
}

export default function QuestionScreen({ zone, nodeId, answeredCount, onAnswer }) {
  const node = getNode(zone, nodeId);

  return (
    <div className="flex flex-col items-center gap-6 w-full max-w-4xl" key={nodeId}>
      <Progress zone={zone} answered={answeredCount} />

      <div className="flex flex-col items-center gap-3 rounded-[2rem] bg-white shadow px-8 py-6 w-full">
        <BigIcon size="text-8xl md:text-9xl">{node.icon}</BigIcon>
        <p className="text-lg md:text-xl text-ink/70 text-center font-medium" id="question-prompt">
          {node.prompt}
        </p>
      </div>

      {node.type === 'choice' ? (
        <div className="grid grid-cols-3 md:grid-cols-5 gap-4 w-full" role="group" aria-labelledby="question-prompt">
          {node.options.map((o) => (
            <Tap key={o.id} onClick={() => onAnswer(o.id)} label={o.label} className="h-40">
              {o.visual ? <QuadrantIcon region={o.visual} /> : <BigIcon>{o.icon}</BigIcon>}
              <Caption>{o.label}</Caption>
            </Tap>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-3 gap-5 w-full" role="group" aria-labelledby="question-prompt">
          <Tap onClick={() => onAnswer('yes')} label="Yes" className="h-40 md:h-48 bg-emerald-50!">
            <BigIcon size="text-7xl">👍</BigIcon>
            <Caption>Yes</Caption>
          </Tap>
          <Tap onClick={() => onAnswer('unsure')} label="Not sure" className="h-40 md:h-48">
            <BigIcon size="text-7xl">🤷</BigIcon>
            <Caption>Not sure</Caption>
          </Tap>
          <Tap onClick={() => onAnswer('no')} label="No" className="h-40 md:h-48 bg-rose-50!">
            <BigIcon size="text-7xl">👎</BigIcon>
            <Caption>No</Caption>
          </Tap>
        </div>
      )}
    </div>
  );
}
