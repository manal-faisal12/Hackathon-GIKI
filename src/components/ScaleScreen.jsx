import { useState } from 'react';
import PainFace, { LEVEL_WORDS } from './PainFace.jsx';
import { Tap, Caption, ConfirmButton } from './ui.jsx';

export default function ScaleScreen({ onConfirm, recheck }) {
  const [level, setLevel] = useState(null);
  return (
    <div className="flex flex-col items-center gap-6 w-full max-w-5xl">
      {recheck && (
        <div className="flex items-center gap-3 text-4xl" aria-label="Pain check again">
          <span aria-hidden="true">🔁</span>
          <Caption>Check again</Caption>
        </div>
      )}
      <div className="grid grid-cols-5 gap-3 md:gap-4 w-full" role="radiogroup" aria-label="Pain level 1 to 10">
        {Array.from({ length: 10 }, (_, i) => i + 1).map((n) => (
          <Tap
            key={n}
            role="radio"
            aria-checked={level === n}
            selected={level === n}
            onClick={() => setLevel(n)}
            label={`${n} — ${LEVEL_WORDS[n]}`}
            className="py-3 aspect-square md:aspect-auto md:h-40"
          >
            <PainFace level={n} size={76} />
            <span className="text-2xl font-bold">{n}</span>
          </Tap>
        ))}
      </div>
      {/* Visual "how much" bar */}
      <div className="w-full h-4 rounded-full bg-gradient-to-r from-teal-500 via-amber-400 to-red-600 opacity-70" aria-hidden="true" />
      <ConfirmButton disabled={!level} onClick={() => onConfirm(level)} />
    </div>
  );
}
