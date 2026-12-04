import { Tap, Caption, BigIcon } from './ui.jsx';

export const QUALITIES = [
  { id: 'burning', icon: '🔥', label: 'Burning' },
  { id: 'stabbing', icon: '⚡', label: 'Stabbing / sharp' },
  { id: 'aching', icon: '💪', label: 'Aching / dull' },
  { id: 'throbbing', icon: '🌊', label: 'Throbbing / pulsing' },
];

export const qualityById = (id) => QUALITIES.find((q) => q.id === id);

export default function QualityScreen({ onSelect }) {
  return (
    <div className="grid grid-cols-2 gap-5 md:gap-6 w-full max-w-3xl">
      {QUALITIES.map((q) => (
        <Tap key={q.id} onClick={() => onSelect(q.id)} label={q.label} className="h-44 md:h-52">
          <BigIcon size="text-7xl md:text-8xl">{q.icon}</BigIcon>
          <Caption>{q.label}</Caption>
        </Tap>
      ))}
    </div>
  );
}
