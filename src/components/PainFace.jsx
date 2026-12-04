// Pictorial pain face, level 1 (calm) to 10 (worst possible).
// Placeholder illustrations — UI/UX can swap in final artwork with the same API.

export const LEVEL_WORDS = {
  1: 'No pain',
  2: 'Barely',
  3: 'Mild',
  4: 'Uncomfortable',
  5: 'Moderate',
  6: 'Distracting',
  7: 'Strong',
  8: 'Intense',
  9: 'Severe',
  10: 'Worst possible',
};

export function levelColor(level) {
  const t = (level - 1) / 9;
  const hue = Math.round(160 - 160 * t); // teal -> red
  return `hsl(${hue} 62% ${t > 0.6 ? 52 : 56}%)`;
}

export default function PainFace({ level, size = 72 }) {
  const t = (level - 1) / 9;
  const mouthCtrl = 70 + 14 * (1 - 2 * t); // smile -> frown
  const squeeze = level >= 7;
  const brow = level >= 4;
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" aria-hidden="true">
      <circle cx="50" cy="50" r="46" fill={levelColor(level)} stroke="#1f2a37" strokeOpacity="0.25" strokeWidth="3" />
      {/* eyes */}
      {level === 1 ? (
        <g stroke="#1f2a37" strokeWidth="4" fill="none" strokeLinecap="round">
          <path d="M28 42 Q35 48 42 42" />
          <path d="M58 42 Q65 48 72 42" />
        </g>
      ) : squeeze ? (
        <g stroke="#1f2a37" strokeWidth="4.5" fill="none" strokeLinecap="round" strokeLinejoin="round">
          <path d="M28 36 L40 42 L28 48" />
          <path d="M72 36 L60 42 L72 48" />
        </g>
      ) : (
        <g fill="#1f2a37">
          <circle cx="35" cy="42" r="5" />
          <circle cx="65" cy="42" r="5" />
        </g>
      )}
      {/* brows */}
      {brow && (
        <g stroke="#1f2a37" strokeWidth="4" strokeLinecap="round">
          <line x1="26" y1={28 - 6 * t} x2="42" y2={28 + 4 * t} />
          <line x1="74" y1={28 - 6 * t} x2="58" y2={28 + 4 * t} />
        </g>
      )}
      {/* mouth */}
      {level >= 9 ? (
        <ellipse cx="50" cy="72" rx="14" ry={level === 10 ? 11 : 8} fill="#1f2a37" />
      ) : (
        <path d={`M32 70 Q50 ${mouthCtrl} 68 70`} stroke="#1f2a37" strokeWidth="4.5" fill="none" strokeLinecap="round" />
      )}
      {/* tears */}
      {level >= 8 && <path d="M30 54 Q26 62 30 66 Q34 62 30 54 Z" fill="#3b82f6" />}
      {level === 10 && <path d="M70 54 Q66 62 70 66 Q74 62 70 54 Z" fill="#3b82f6" />}
    </svg>
  );
}
