import { useState } from 'react';
import { FRONT_ZONES, BACK_ZONES, ZONE_LABELS, ZONE_ICONS } from '../logic/bodyZones.js';
import { Tap, Caption, ConfirmButton, useDwell, DWELL_MS } from './ui.jsx';

function Zone({ zone, selected, hovered, onSelect, onHover }) {
  const { dwelling, handlers } = useDwell(() => onSelect(zone.id));
  const common = {
    role: 'button',
    tabIndex: 0,
    'aria-label': ZONE_LABELS[zone.id],
    'aria-pressed': selected,
    onClick: () => onSelect(zone.id),
    onKeyDown: (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        onSelect(zone.id);
      }
    },
    onPointerEnter: (e) => {
      onHover(zone.id);
      handlers.onPointerEnter?.(e);
    },
    onPointerLeave: (e) => {
      onHover(null);
      handlers.onPointerLeave?.(e);
    },
    onFocus: () => onHover(zone.id),
    onBlur: () => onHover(null),
    className: `cursor-pointer transition-colors outline-none ${dwelling ? 'zone-dwelling' : ''}`,
    style: { '--dwell-ms': `${DWELL_MS}ms` },
    fill: selected ? '#e0634f' : hovered ? '#f6b6a6' : '#e9e2d6',
    stroke: selected ? '#9f2f1f' : hovered ? '#c2410c' : '#b9ad9a',
    strokeWidth: selected || hovered ? 4 : 2,
  };
  if (zone.shape === 'ellipse') {
    return <ellipse cx={zone.cx} cy={zone.cy} rx={zone.rx} ry={zone.ry} {...common} />;
  }
  return <rect x={zone.x} y={zone.y} width={zone.w} height={zone.h} rx={zone.r} {...common} />;
}

export default function BodyScreen({ view, onView, onConfirm, initialZone }) {
  const [selected, setSelected] = useState(initialZone);
  const [hovered, setHovered] = useState(null);
  const zones = view === 'front' ? FRONT_ZONES : BACK_ZONES;
  // Keep selection only if it exists in the current view.
  const validSelected = zones.some((z) => z.id === selected) ? selected : null;
  const shown = hovered || validSelected;

  return (
    <div className="flex flex-col md:flex-row items-center justify-center gap-6 md:gap-12 w-full">
      <div className="relative">
        <svg viewBox="0 0 200 440" className="h-[62vh] min-h-[420px] max-h-[720px] w-auto drop-shadow-sm" aria-label="Body diagram">
          {/* Face hint on the front so the patient can tell front from back */}
          {zones.map((z) => (
            <Zone
              key={z.id}
              zone={z}
              selected={validSelected === z.id}
              hovered={hovered === z.id}
              onSelect={setSelected}
              onHover={setHovered}
            />
          ))}
          {view === 'front' ? (
            <g pointerEvents="none" fill="#7c6f5c">
              <circle cx="88" cy="36" r="3.5" />
              <circle cx="112" cy="36" r="3.5" />
              <path d="M88 52 Q100 60 112 52" stroke="#7c6f5c" strokeWidth="3" fill="none" strokeLinecap="round" />
            </g>
          ) : (
            <g pointerEvents="none" stroke="#b9ad9a" strokeWidth="3" fill="none" strokeLinecap="round">
              <path d="M76 22 Q100 8 124 22" />
              <path d="M100 98 L100 258" strokeDasharray="4 6" />
            </g>
          )}
        </svg>
      </div>

      <div className="flex flex-col items-center gap-5 w-full max-w-sm">
        <Tap
          onClick={() => onView(view === 'front' ? 'back' : 'front')}
          label={view === 'front' ? 'Show back of body' : 'Show front of body'}
          className="w-full h-28"
        >
          <span className="text-5xl leading-none" aria-hidden="true">🔄</span>
          <Caption>{view === 'front' ? 'Front → Back' : 'Back → Front'}</Caption>
        </Tap>

        <div className="w-full h-36 rounded-3xl bg-white/70 border-2 border-dashed border-ink/15 flex flex-col items-center justify-center gap-1" aria-live="polite">
          {shown ? (
            <>
              <span className="text-6xl leading-none" aria-hidden="true">{ZONE_ICONS[shown]}</span>
              <span className="text-lg font-semibold text-ink/80">{ZONE_LABELS[shown]}</span>
            </>
          ) : (
            <span className="text-6xl leading-none opacity-60" aria-hidden="true">👆</span>
          )}
        </div>

        <ConfirmButton disabled={!validSelected} onClick={() => onConfirm(validSelected)} />
      </div>
    </div>
  );
}
