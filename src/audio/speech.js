// Audio guidance. Plays pre-generated neural-voice clips from /audio (works offline,
// same voice in every browser). Falls back to the browser's speechSynthesis if a clip is missing.
import { phraseId } from './phrases.js';

let settings = { enabled: true, lang: 'ur' };
let current = null; // { audio, done }

export function configure(next) {
  settings = { ...settings, ...next };
  if (!settings.enabled) stop();
}

export function stop() {
  if (current) {
    current.done = true;
    current.audio.pause();
    current = null;
  }
  if (typeof window !== 'undefined' && window.speechSynthesis) window.speechSynthesis.cancel();
}

function tts(text, lang) {
  const synth = window.speechSynthesis;
  if (!synth) return;
  const u = new SpeechSynthesisUtterance(text);
  u.lang = lang === 'ur' ? 'ur-PK' : 'en-US';
  const voice = synth.getVoices().find((v) => v.lang?.toLowerCase().startsWith(lang));
  if (voice) u.voice = voice;
  u.rate = 0.95;
  synth.speak(u);
}

/** Speak a bilingual phrase { en, ur } in the current language. */
export function speak(phrase) {
  if (!settings.enabled || !phrase || typeof window === 'undefined') return;
  const lang = settings.lang;
  const text = phrase[lang] || phrase.en;
  if (!text) return;
  stop();
  const audio = new Audio(`${import.meta.env.BASE_URL}audio/${phraseId(lang, text)}.mp3`);
  const entry = { audio, done: false };
  current = entry;
  const fallback = () => {
    if (entry.done || current !== entry) return;
    entry.done = true;
    tts(text, lang);
  };
  audio.addEventListener('error', fallback);
  audio.play().catch((err) => {
    // Autoplay blocked before first user click: stay silent rather than double-speaking.
    if (err?.name === 'NotAllowedError') return;
    fallback();
  });
}
