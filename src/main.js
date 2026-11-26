/* Imagine TOFU v3 — boot.
   Lenis + ScrollTrigger wiring, nav, menu, clock; hands
   everything motion-related to motion.js (reduced-motion gated). */

// (styles are imported by boot.js, the page entry, which loads this file once the hero has painted)

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";

import { initMotion } from "./motion.js";
import { initDreamGlass } from "./dream-glass.js";
import { initStudioMascot, initBuddy, initBuddyScrollTop } from "./mascot.js";
import { initCursor } from "./cursor.js";
import { initTileArt } from "./tile-art.js";
import { initWorkCards } from "./work-cards.js";
import { initGooeyCards } from "./gooey-cards.js";
import { initPageTransition } from "./page-transition.js";
import { TOUCH, initPerf, initFrameWatch, probeGpu } from "./perf.js";
import { isPaced, slice } from "./slice.js";

// (ScrollTrigger is registered at the top of the paced start below, not here: registering measures the page,
// which is a full layout, and at import time that sat in front of the first frame)
window.gsap = gsap; // console/debug handle (harmless in prod)

const doc = document.documentElement;
const reducedQuery = matchMedia("(prefers-reduced-motion: reduce)");
let reduced = reducedQuery.matches;

// keep the .reduced class live if the OS setting flips mid-session
reducedQuery.addEventListener("change", (e) => {
  doc.classList.toggle("reduced", e.matches);
});

/* ---------- smooth scroll ---------- */

let lenis = null;
if (!reduced && TOUCH) {
  // touch screens keep the browser's own compositor-driven scroll (Lenis would only add main-thread
  // work there); this stand-in keeps the stop/start/scrollTo calls the rest of the page makes
  history.scrollRestoration = "manual";
  scrollTo(0, 0);
  lenis = {
    stop() { doc.style.overflow = "hidden"; },
    start() { doc.style.overflow = ""; },
    scrollTo(target, { offset = 0 } = {}) {
      const y = typeof target === "number" ? target : target.getBoundingClientRect().top + scrollY + offset;
      scrollTo({ top: y, behavior: "smooth" });
    },
  };
} else if (!reduced) {
  // the preloader owns the first paint — always start at the top so
  // browser scroll-restoration can't desync Lenis while it's stopped
  history.scrollRestoration = "manual";
  scrollTo(0, 0);
  // continuous lerp smoothing (follows trackpad and wheel input fluidly) instead of a fixed-duration ease
  lenis = new Lenis({ lerp: 0.085, smoothWheel: true, wheelMultiplier: 1 });
  lenis.on("scroll", ScrollTrigger.update);
  // prioritized (third arg): Lenis moves the window BEFORE gsap renders this frame's tweens. The
  // ticker's default order ran the tween writes first, so window.scrollTo found dirty styles and
  // forced a synchronous style + layout of the whole page every scrolled frame, and the browser
  // then did it all again at the end of the frame (measured: 2 style/layout passes per frame).
  gsap.ticker.add((t) => lenis.raf(t * 1000), false, true);
  gsap.ticker.lagSmoothing(0);
  window.lenis = lenis; // debug/verification handle
}

/* ---------- nav: gliding highlight + current section (Nov 15 2026) ----------
   Desktop: a mint pill glides to the hovered link and rests on the section in view; phones: the menu marks it.
   One IntersectionObserver on a thin band across the middle of the screen; no scroll listeners. */
{
  const bar = document.querySelector(".it-nav-links");
  const glide = bar?.querySelector(".it-nav-glide");
  const ids = ["work", "services", "studio", "contact"];
  const navA = (id) => bar?.querySelector(`a[href="#${id}"]`);
  const menuA = (id) => document.querySelector(`.it-menu-links a[href="#${id}"]`);
  let current = null, hover = null;
  const place = (a) => {
    if (!bar || !glide) return;
    if (!a) { bar.classList.remove("has-glide"); return; }
    const fresh = !bar.classList.contains("has-glide");
    bar.classList.toggle("is-fresh", fresh);
    bar.style.setProperty("--gx", a.offsetLeft + "px");
    bar.style.setProperty("--gw", a.offsetWidth + "px");
    bar.classList.add("has-glide");
    if (fresh) requestAnimationFrame(() => bar.classList.remove("is-fresh"));
  };
  const setCurrent = (id) => {
    if (id === current) return;
    current = id;
    ids.forEach((k) => {
      const on = k === id;
      navA(k)?.classList.toggle("is-current", on);
      menuA(k)?.classList.toggle("is-current", on);
      if (on) { navA(k)?.setAttribute("aria-current", "location"); menuA(k)?.setAttribute("aria-current", "location"); }
      else { navA(k)?.removeAttribute("aria-current"); menuA(k)?.removeAttribute("aria-current"); }
    });
    if (!hover) place(id ? navA(id) : null);
  };
  bar?.querySelectorAll("a").forEach((a) => {
    a.addEventListener("pointerenter", () => { hover = a; place(a); });
    a.addEventListener("focus", () => { hover = a; place(a); });
    a.addEventListener("blur", () => { hover = null; place(current ? navA(current) : null); });
  });
  bar?.addEventListener("pointerleave", () => { hover = null; place(current ? navA(current) : null); });
  addEventListener("resize", () => place(hover || (current ? navA(current) : null)), { passive: true });
  if ("IntersectionObserver" in window) {
    const live = new Set();
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) e.isIntersecting ? live.add(e.target.id) : live.delete(e.target.id);
      setCurrent(ids.find((k) => live.has(k)) || null);
    }, { rootMargin: "-48% 0px -48% 0px" });
    ids.forEach((k) => { const el = document.getElementById(k); if (el) io.observe(el); });
  }
}

/* ---------- anchor links ---------- */

const menu = document.getElementById("it-menu");
const menuBtn = document.querySelector(".it-menu-btn");
const menuLabel = document.querySelector(".it-menu-label");

let menuTimer = 0;

function finishClose() {
  clearTimeout(menuTimer);
  if (!menu || menu.classList.contains("is-open")) return;
  menu.hidden = true;
}
function closeMenu({ restoreFocus = true } = {}) {
  if (!menu || menu.hidden || !menu.classList.contains("is-open")) return;
  menu.classList.remove("is-open");
  menuBtn?.setAttribute("aria-expanded", "false");
  if (menuLabel) menuLabel.textContent = "Menu";
  doc.classList.remove("menu-open");
  doc.style.overflow = "";
  lenis?.start();
  if (restoreFocus) menuBtn?.focus({ preventScroll: true });
  // hide once the curtain has lifted (fallback if transitionend is missed)
  menuTimer = setTimeout(finishClose, reduced ? 0 : 560);
}
function openMenu() {
  if (!menu) return;
  clearTimeout(menuTimer);
  menu.hidden = false;
  menu.getBoundingClientRect(); // commit the closed state so the transition runs
  menu.classList.add("is-open");
  menuBtn?.setAttribute("aria-expanded", "true");
  if (menuLabel) menuLabel.textContent = "Close";
  doc.classList.add("menu-open");   // the nav rides above the menu: logo + pill stay put
  doc.style.overflow = "hidden";
  lenis?.stop();
  menu.querySelector("a[href]")?.focus({ preventScroll: true });
}
menu?.addEventListener("transitionend", (e) => {
  if (e.target === menu && e.propertyName === "clip-path") finishClose();
});
menuBtn?.addEventListener("click", () =>
  menu?.classList.contains("is-open") ? closeMenu() : openMenu()
);
addEventListener("keydown", (e) => {
  if (!menu?.classList.contains("is-open")) return;
  if (e.key === "Escape") return closeMenu();
  if (e.key !== "Tab") return;
  // keep focus inside the open menu
  const items = [menuBtn, ...menu.querySelectorAll("a[href]")].filter(Boolean);   // the pill (now "Close") is part of the loop
  const first = items[0];
  const last = items[items.length - 1];
  if (e.shiftKey && document.activeElement === first) {
    e.preventDefault();
    last.focus();
  } else if (!e.shiftKey && document.activeElement === last) {
    e.preventDefault();
    first.focus();
  }
});
// leaving the mobile breakpoint with the menu open: reset cleanly
matchMedia("(min-width: 861px)").addEventListener("change", (e) => {
  if (e.matches) closeMenu({ restoreFocus: false });
});

document.querySelectorAll('a[href^="#"]').forEach((a) => {
  a.addEventListener("click", (e) => {
    const id = a.getAttribute("href");
    if (!id || id.length < 2) return;
    const target = document.querySelector(id);
    if (!target) return;
    e.preventDefault();
    closeMenu({ restoreFocus: false });
    if (lenis) lenis.scrollTo(target, { offset: -64 });
    else target.scrollIntoView({ behavior: reduced ? "auto" : "smooth" });
  });
});

/* ---------- nav scrolled state ---------- */

const nav = document.getElementById("it-nav");
const onScroll = () => nav?.classList.toggle("is-scrolled", scrollY > 24);
addEventListener("scroll", onScroll, { passive: true });
onScroll();

/* ---------- footer clock (San Leandro / Pacific) ---------- */

const timeEl = document.querySelector(".it-local-time");
if (timeEl) {
  const fmt = new Intl.DateTimeFormat("en-US", {
    hour: "numeric",
    minute: "2-digit",
    timeZone: "America/Los_Angeles",
  });
  const tick = () => (timeEl.textContent = fmt.format(new Date()));
  tick();
  setInterval(tick, 30_000);
}

/* ---------- mascots, cursor, motion ----------
   Paced start (Nov 26 2026, see boot.js and slice.js): with the preloader curtain up, the hero has painted before
   this file runs, and everything below is built in short slices behind the curtain, in the same order as before;
   the preloader starts once it is all in place. Without a curtain (reduced motion, or arriving through a page
   transition) nothing is paced and the whole start runs in one go, as it always did, so a half-built hero can
   never show. */

initPageTransition({ gsap, reduced }); // pixel cells between pages (first: an arriving page clears on its first frames)

if (isPaced()) lenis?.stop(); // the page stays put behind the curtain from the start (the preloader releases it)

(async () => {
  await slice(); // the imports above (GSAP, Lenis) were one piece of work; the build starts in its own
  gsap.registerPlugin(ScrollTrigger);
  // phones: the URL bar sliding away fires a resize every few frames; without this ScrollTrigger
  // re-measures every trigger and pin each time, which is the classic mid-scroll hitch on Android
  ScrollTrigger.config({ ignoreMobileResize: true });
  await slice();
  if (!reduced) probeGpu(); // desktop tier from the GPU, before any scene reads it

  initStudioMascot({ reduced });
  initBuddy({ reduced, gsap });
  initBuddyScrollTop({ lenis, reduced });
  initCursor({ reduced, gsap });
  await slice();
  initWorkCards({ reduced }); // work cards: poster + hover/in-view scroll loop
  initGooeyCards({ gsap, reduced }); // work cards: gooey blob reveals the loop (desktop, WebGL)
  initTileArt({ reduced }); // service windows: ascii/pixel canvas (static frame when reduced), drawn on approach
  await slice();

  if (!reduced) {
    initPerf({ gsap });
    initFrameWatch();
    const startShow = await initMotion({ gsap, ScrollTrigger, lenis }); // every scroll scene, in slices
    await slice();
    initDreamGlass({ gsap, ScrollTrigger });
    await slice();
    // One full measure now that every trigger exists: ScrollTrigger measures by itself on window load, but a paced
    // start can finish after that. And one more whenever web fonts land (they move the text, and with it every
    // trigger below): the old fonts.ready hook fired at once, and for good, if the font files had not started
    // downloading yet. refresh(true) waits for a pause in scrolling and folds a burst of font files into one pass.
    if (document.readyState === "complete") ScrollTrigger.refresh();
    document.fonts?.addEventListener?.("loadingdone", () => ScrollTrigger.refresh(true));
    await slice();
    startShow(); // the preloader, then the hero entrance
  } else {
    // static page: make sure nothing is left waiting on a reveal
    ScrollTrigger.refresh();
  }
})();
