import { createContext, useContext, useEffect, useRef, useState } from 'react';
import { Check } from 'lucide-react';
import { speak } from '../audio/speech.js';
import { UI } from '../i18n/strings.js';

// ---------- Settings (dwell / audio / language) ----------
export const DWELL_MS = 1200;
const HOVER_SPEAK_DELAY = 280; // ms of hover before speaking, so sweeping across buttons stays quiet
export const SettingsContext = createContext({ dwell: false, audio: true, lang: 'ur' });
export const useSettings = () => useContext(SettingsContext);

/** Dwell-to-click (optional) + speak-on-hover. Returns pointer/focus handlers. */
export function useHoverActions(onActivate, phrase, disabled = false) {
  const { dwell } = useSettings();
  const [dwelling, setDwelling] = useState(false);
  const dwellTimer = useRef(null);
  const speakTimer = useRef(null);
  const cb = useRef(onActivate);
  cb.current = onActivate;
  const phraseRef = useRef(phrase);
  phraseRef.current = phrase;

  useEffect(() => () => {
    clearTimeout(dwellTimer.current);
    clearTimeout(speakTimer.current);
  }, []);

  const enter = () => {
    clearTimeout(speakTimer.current);
    if (phraseRef.current) speakTimer.current = setTimeout(() => speak(phraseRef.current), HOVER_SPEAK_DELAY);
    if (dwell && !disabled) {
      setDwelling(true);
      clearTimeout(dwellTimer.current);
      dwellTimer.current = setTimeout(() => {
        setDwelling(false);
        cb.current?.();
      }, DWELL_MS);
    }
  };
  const leave = () => {
    clearTimeout(speakTimer.current);
    clearTimeout(dwellTimer.current);
    setDwelling(false);
  };

  return {
    dwelling,
    handlers: {
      onPointerEnter: enter,
      onPointerLeave: leave,
      onPointerDown: () => {
        clearTimeout(dwellTimer.current);
        setDwelling(false);
      },
      onFocus: () => phraseRef.current && speak(phraseRef.current),
    },
  };
}

const VARIANTS = {
  card: 'bg-white border-line text-ink hover:border-brand/60 hover:shadow-md shadow-sm',
  primary: 'bg-brand-dark border-brand-dark text-white hover:bg-brand shadow-md shadow-brand/20',
  ghost: 'bg-transparent border-transparent text-ink hover:bg-slate-200/60',
  dark: 'bg-navy-2 border-white/10 text-white hover:border-white/30',
};

/**
 * Large accessible button (>= 80px): click / keyboard / switch / dwell, and speaks `speak` on hover.
 * `speak` is a bilingual phrase { en, ur }.
 */
export function Tap({
  onClick, label, speak: phrase, variant = 'card', selected = false, disabled = false,
  className = '', children, ...rest
}) {
  const { dwelling, handlers } = useHoverActions(onClick, phrase ?? (label ? { en: label } : null), disabled);
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label ?? phrase?.en}
      aria-pressed={selected || undefined}
      title={label ?? phrase?.en}
      className={`relative overflow-hidden min-h-[80px] min-w-[80px] rounded-2xl border-2 transition-all duration-150
        select-none cursor-pointer disabled:opacity-35 disabled:cursor-not-allowed disabled:shadow-none
        ${VARIANTS[variant]} ${selected ? 'ring-4 ring-brand/30 border-brand!' : ''}
        ${dwelling ? 'dwelling' : ''} ${className}`}
      style={{ '--dwell-ms': `${DWELL_MS}ms` }}
      {...handlers}
      {...rest}
    >
      {children}
      <span className="dwell-fill" aria-hidden="true" />
    </button>
  );
}

/** Urdu text in Nastaliq. */
export function Ur({ children, className = '' }) {
  return (
    <span lang="ur" className={`urdu ${className}`}>
      {children}
    </span>
  );
}

/** Bilingual label: English line + Urdu line. */
export function Bi({ phrase, en, ur, className = '', enClass = 'font-semibold', urClass = 'text-muted text-base' }) {
  return (
    <span className={`flex flex-col items-center leading-tight ${className}`}>
      <span className={enClass}>{en ?? phrase?.en}</span>
      <Ur className={urClass}>{ur ?? phrase?.ur}</Ur>
    </span>
  );
}

export function ConfirmButton({ onClick, disabled, className = '' }) {
  return (
    <Tap
      onClick={onClick}
      disabled={disabled}
      variant="primary"
      speak={UI.confirm}
      className={`h-24 w-full flex items-center justify-center gap-4 px-8 ${className}`}
    >
      <span className="grid place-items-center h-12 w-12 rounded-full bg-white/20">
        <Check size={30} strokeWidth={3} aria-hidden="true" />
      </span>
      <span className="flex flex-col items-start leading-tight">
        <span className="text-2xl font-bold">Confirm</span>
        <Ur className="text-lg text-white/85">{UI.confirm.ur}</Ur>
      </span>
    </Tap>
  );
}

export function Card({ className = '', children, ...rest }) {
  return (
    <section className={`print-plain rounded-3xl bg-white border border-line shadow-sm ${className}`} {...rest}>
      {children}
    </section>
  );
}
