/* Imagine TOFU v3: startup pacing (Nov 26 2026).

   The home page used to build everything (every scroll scene, the service mosaics, the dream scene) in one
   synchronous stretch of the entry module: ~0.2s on a desktop, ~0.7s on a mid phone, during which nothing could
   paint. If that stretch happened to start before the first frame, the hero picture itself arrived late.

   Now, while the preloader curtain is up, the page paints first and the same work runs in short slices with the
   main thread handed back in between. Same order, same result, no long block.

   pace(false) switches all of it off: every helper returns at once and the boot runs straight through in one
   go, exactly as before. That is the path for reduced motion and for arriving through a page transition, where
   there is no curtain and a half-built hero would be visible. */

let paced = true;
let last = performance.now();
export const pace = (on) => { paced = on; };
export const isPaced = () => paced;

// a fresh task, without the 4ms clamp nested timeouts get (Safari / Firefox, and Chrome before scheduler.yield)
const queue = [];
let port = null;
if (typeof MessageChannel === "function") {
  const ch = new MessageChannel();
  ch.port1.onmessage = () => queue.shift()?.();
  port = ch.port2;
}
const nextTask = () =>
  globalThis.scheduler?.yield
    ? globalThis.scheduler.yield()
    : new Promise((res) => { if (port) { queue.push(res); port.postMessage(0); } else setTimeout(res, 0); });

/** End the current slice here (between two build steps). */
export async function slice() {
  if (!paced) return;
  await nextTask();
  last = performance.now();
}

/** Inside a loop: end the slice only once it has run for `budget` ms. */
export async function breathe(budget = 5) {
  if (!paced || performance.now() - last < budget) return;
  await nextTask();
  last = performance.now();
}

/** Resolves once the hero's own pictures are decoded and a frame with them has reached the screen (so the largest
    paint of the page is never queued behind the build), or after `cap` ms on a slow connection or in a background
    tab, whichever is first. */
export function heroPainted(cap = 900) {
  if (!paced) return Promise.resolve();
  return new Promise((resolve) => {
    let done = false;
    const finish = () => { if (done) return; done = true; last = performance.now(); resolve(); };
    setTimeout(finish, cap);
    if (document.hidden) return finish();   // nothing paints in a background tab
    // phones: the cosmos still is the largest picture; wide screens: the cube (the cosmos covers the whole viewport there)
    const sel = matchMedia("(max-width: 899px)").matches ? ".it-hero-cosmos img" : '.it-hero img[fetchpriority="high"]';
    const imgs = [...document.querySelectorAll(sel)];
    const decoded = Promise.all(imgs.map((im) => (im.decode ? im.decode().catch(() => {}) : null)));
    // then the next frame carries them (the timeout lands after that frame is drawn). If nothing has painted yet
    // that first frame can still be empty, because the page fades up from opacity 0 (boot release in base.css), so
    // it is the one after.
    decoded.then(() => {
      const drawn = () => setTimeout(finish, 0);
      const painted = performance.getEntriesByName?.("first-contentful-paint").length > 0;
      requestAnimationFrame(painted ? drawn : () => requestAnimationFrame(drawn));
    });
  });
}

/** Run `fn` in a quiet moment (falls back to a plain task where requestIdleCallback is missing: Safari). */
export const whenIdle = (fn, timeout = 600) =>
  "requestIdleCallback" in window ? requestIdleCallback(() => fn(), { timeout }) : setTimeout(fn, 1);
