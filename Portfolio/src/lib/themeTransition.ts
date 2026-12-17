type ViewTransitionHandle = {
  ready: Promise<unknown>;
  finished: Promise<unknown>;
  updateCallbackDone?: Promise<unknown>;
};
type ViewTransitionDocument = Document & {
  startViewTransition?: (update: () => void) => ViewTransitionHandle;
};

const DURATION_MS = 560;
// A press older than this did not cause the theme change that is happening now.
const ORIGIN_MAX_AGE_MS = 1500;
let latest = 0;

// Where the last pointer press happened, so the new theme can grow from the
// control that was used. Keyboard use clears it and falls back to the focused element.
let origin: { x: number; y: number; at: number } | null = null;
if (typeof window !== "undefined") {
  window.addEventListener(
    "pointerdown",
    (event) => {
      origin = { x: event.clientX, y: event.clientY, at: Date.now() };
    },
    { capture: true, passive: true },
  );
  // A click lands when the press is released: refresh the age so a slow press
  // still counts. Keyboard "clicks" have no position and are ignored.
  window.addEventListener(
    "click",
    (event) => {
      if (event.detail > 0)
        origin = { x: event.clientX, y: event.clientY, at: Date.now() };
    },
    { capture: true, passive: true },
  );
  window.addEventListener(
    "keydown",
    () => {
      origin = null;
    },
    { capture: true, passive: true },
  );
}

function revealOrigin(): { x: number; y: number } {
  const press = origin;
  origin = null;
  if (press && Date.now() - press.at <= ORIGIN_MAX_AGE_MS)
    return { x: press.x, y: press.y };
  const active = document.activeElement;
  if (active instanceof HTMLElement && active !== document.body) {
    const box = active.getBoundingClientRect();
    if (box.width > 0 && box.height > 0)
      return { x: box.left + box.width / 2, y: box.top + box.height / 2 };
  }
  return { x: window.innerWidth - 40, y: 32 };
}

function wantsCalm(): boolean {
  return (
    document.documentElement.hasAttribute("data-reduce-motion") ||
    !!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
  );
}

/**
 * Runs a theme change. Where the browser supports view transitions and the
 * visitor has not asked for less motion, the new theme spreads outwards as a
 * circle. Everywhere else the change is applied immediately, as before.
 * `update` must change the page synchronously and may run a frame later.
 */
export function runThemeChange(update: () => void): void {
  if (typeof document === "undefined") {
    update();
    return;
  }
  const doc = document as ViewTransitionDocument;
  if (typeof doc.startViewTransition !== "function" || wantsCalm()) {
    update();
    return;
  }
  const { x, y } = revealOrigin();
  const radius = Math.hypot(
    Math.max(x, window.innerWidth - x),
    Math.max(y, window.innerHeight - y),
  );
  const root = document.documentElement;
  const mine = ++latest;
  root.setAttribute("data-theme-switching", "true");
  let transition: ViewTransitionHandle;
  try {
    transition = doc.startViewTransition(update);
  } catch {
    if (mine === latest) root.removeAttribute("data-theme-switching");
    update();
    return;
  }
  transition.ready
    .then(() => {
      root.animate(
        {
          clipPath: [
            `circle(0px at ${x}px ${y}px)`,
            `circle(${radius}px at ${x}px ${y}px)`,
          ],
        },
        {
          duration: DURATION_MS,
          easing: "cubic-bezier(.2,.8,.25,1)",
          pseudoElement: "::view-transition-new(root)",
        },
      );
    })
    .catch(() => {});
  // A newer change replaces this transition; only the newest one clears the marker.
  const done = () => {
    if (mine === latest) root.removeAttribute("data-theme-switching");
  };
  transition.finished.then(done, done);
  // An error thrown by the update is the page's own bug: report it, do not hide it.
  transition.updateCallbackDone?.catch((error: unknown) => {
    if (typeof reportError === "function") reportError(error);
  });
}
