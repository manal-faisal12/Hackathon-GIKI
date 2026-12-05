// Starts Eviacam (Enable Viacam) through the `eviacam://` link registered by scripts/setup-eviacam.ps1
// (run once per computer: `npm run setup:eviacam`). Works the same on localhost and on the deployed site.
// If the link isn't registered on this computer, Chrome/Edge simply ignore it.

const AUTO_KEY = 'pb-eviacam-launched';
const GESTURE_KEY = 'pb-eviacam-gesture';

export function launchEviacam() {
  try {
    // Top-level navigation to an external protocol hands off to Windows and does not leave the page.
    window.location.href = 'eviacam://start';
  } catch {
    /* not supported here */
  }
}

/**
 * 1. Try on page load (once per tab session).
 * 2. Try again on the first click/key press. Browsers sometimes block app links that aren't triggered by
 *    the user, but always allow them from a click. The launcher never starts a second copy of Eviacam.
 */
export function autoLaunchEviacamOnce() {
  if (typeof window === 'undefined') return;
  if (new URLSearchParams(window.location.search).has('demo')) return; // screenshots / rehearsal links

  if (!sessionStorage.getItem(AUTO_KEY)) {
    sessionStorage.setItem(AUTO_KEY, '1');
    launchEviacam();
  }

  if (!sessionStorage.getItem(GESTURE_KEY)) {
    const onFirstGesture = () => {
      window.removeEventListener('pointerdown', onFirstGesture, true);
      window.removeEventListener('keydown', onFirstGesture, true);
      sessionStorage.setItem(GESTURE_KEY, '1');
      launchEviacam();
    };
    window.addEventListener('pointerdown', onFirstGesture, true);
    window.addEventListener('keydown', onFirstGesture, true);
  }
}
