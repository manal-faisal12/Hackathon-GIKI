import { createContext, useContext, useEffect, useRef, useState } from 'react';

// Dwell-to-click: when enabled, hovering a target for DWELL_MS activates it.
// Off by default because Eviacam has its own OS-level dwell click.
export const DWELL_MS = 1200;
export const DwellContext = createContext(false);

export function useDwell(onActivate, disabled = false) {
  const enabled = useContext(DwellContext);
  const [dwelling, setDwelling] = useState(false);
  const timer = useRef(null);
  const cb = useRef(onActivate);
  cb.current = onActivate;

  const stop = () => {
    clearTimeout(timer.current);
    setDwelling(false);
  };
  useEffect(() => () => clearTimeout(timer.current), []);

  if (!enabled || disabled) return { dwelling: false, handlers: {} };
  return {
    dwelling,
    handlers: {
      onPointerEnter: () => {
        setDwelling(true);
        clearTimeout(timer.current);
        timer.current = setTimeout(() => {
          setDwelling(false);
          cb.current?.();
        }, DWELL_MS);
      },
      onPointerLeave: stop,
      onPointerDown: stop,
    },
  };
}

/** Large accessible button (>= 80px), click / keyboard / switch / dwell. */
export function Tap({ onClick, label, className = '', selected = false, disabled = false, children, title, ...rest }) {
  const { dwelling, handlers } = useDwell(onClick, disabled);
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      aria-pressed={selected || undefined}
      title={title ?? label}
      className={`relative overflow-hidden min-h-[80px] min-w-[80px] rounded-3xl border-4 transition
        flex flex-col items-center justify-center gap-1 select-none cursor-pointer
        disabled:opacity-30 disabled:cursor-not-allowed
        ${selected ? 'border-calm bg-calm-soft shadow-lg scale-[1.02]' : 'border-transparent bg-white shadow hover:border-calm/50 hover:shadow-md'}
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

/** Small caption for caregivers/providers. Icons carry the meaning; text is secondary. */
export function Caption({ children, className = '' }) {
  return <span className={`text-sm md:text-base text-ink/60 font-medium leading-tight ${className}`}>{children}</span>;
}

export function BigIcon({ children, size = 'text-5xl' }) {
  return (
    <span className={`${size} leading-none`} aria-hidden="true">
      {children}
    </span>
  );
}

/** Confirm (✓) button used after a precise selection to avoid accidental head-gesture picks. */
export function ConfirmButton({ onClick, disabled }) {
  return (
    <Tap
      onClick={onClick}
      disabled={disabled}
      label="Confirm"
      className={`w-full max-w-md h-24 bg-calm! border-calm! text-white ${disabled ? '' : 'animate-[pulse_2s_ease-in-out_infinite]'}`}
    >
      <span className="text-5xl font-bold leading-none" aria-hidden="true">✓</span>
    </Tap>
  );
}
