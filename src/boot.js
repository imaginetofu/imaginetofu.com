/* Imagine TOFU v3: home page entry (Nov 26 2026).

   The styles load from here (so Vite still writes them into the <head> as render-blocking sheets), the hero paints,
   and only then is the page script (main.js: GSAP, every scene) evaluated. As a plain module entry that script ran
   whenever it happened to arrive, sometimes in front of the first frame, and then the hero picture waited behind
   all of it. Its files still download in parallel from the first byte: vite.config.js adds them to the <head> as
   modulepreload links, because Vite does not list a dynamic import's chunks there by itself.

   No curtain (reduced motion, or arriving through a page transition): nothing to wait for, the script starts at once
   and builds in one go (see slice.js). */

import "./styles/tokens.css";
import "./styles/base.css";
import "./styles/sections.css";
import "./styles/dream-glass.css";
import "./styles/lite.css";

import { pace, heroPainted } from "./slice.js";

const html = document.documentElement.classList;
pace(!html.contains("reduced") && !html.contains("px-arrived") && !!document.querySelector(".it-preloader"));

heroPainted().then(() => import("./main.js"));
