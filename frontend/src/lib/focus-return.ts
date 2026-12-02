/**
 * Remembers the control that opened an overlay so focus can go back to it when the overlay closes.
 *
 * Safari does not focus a button when it is clicked, so "the previously focused element" is just <body> and the
 * browser's own focus restoration fails there. Tracking the last pressed or focused control works in every engine.
 */
let lastPressed: HTMLElement | null = null;

const INTERACTIVE =
  'button, a[href], [role="menuitem"], [role="combobox"], [role="tab"], [role="switch"], input, select, textarea';

if (typeof document !== "undefined") {
  document.addEventListener(
    "pointerdown",
    (event) => {
      const target = event.target instanceof Element ? event.target.closest<HTMLElement>(INTERACTIVE) : null;
      if (target) lastPressed = target;
    },
    true,
  );
}

/**
 * The control that most likely opened the overlay now being shown. A focused interactive control wins (keyboard use,
 * Chrome, Firefox). Otherwise the control that was just pressed: Safari moves focus to the nearest focusable
 * ancestor of a clicked button (here <main tabindex="-1">) or to <body>, never to the button itself.
 */
export function triggerForOverlay(): HTMLElement | null {
  const active = document.activeElement;
  if (active instanceof HTMLElement && active.matches(INTERACTIVE)) return active;
  return lastPressed?.isConnected ? lastPressed : null;
}
