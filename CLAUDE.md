# Imagine TOFU v3 — portfolio site

## What this is
The Imagine TOFU studio portfolio one-pager ("imagination, in full bloom").
Vite + vanilla JS + GSAP 3 + ScrollTrigger + Lenis. Vercel-deployable as-is.
Run: `npm run dev` (port 5602).

## Rules that always apply
- Brand system: the global `imagine-tofu-design-system` skill governs this
  build. Unlike v2, the **locked decisions are IN FORCE here** — aura
  parameters, hero text bottom-left, no full 360° rotation of any element,
  eye color, corner mascot state.
- Only token colors (`src/styles/tokens.css`); derived tints via color-mix
  of tokens only.
- All non-essential motion is gated behind `prefers-reduced-motion`
  (CSS kills ambient loops; JS skips Lenis/GSAP choreography entirely).

## Locked-decision interpretations (chosen in this build)
The skill locks these decisions but doesn't record values; v3 uses the
following interpretations — keep them stable unless Dennis says otherwise:
- **Corner state position:** fixed bottom-right, `clamp(14px, 2.4vw, 30px)` inset.
- **Idle pool weighting:** blink 70% / glance 20% / squish 10%, every 3.6–6.4s.
- **Sleep threshold:** 45s without scroll/pointer/key input → lids close + zzz.
- **Z-index swap delay:** 150ms delay before the buddy dims to 30% over the footer.
- **Hero text position:** Dennis override (Jul 2026) — vertically centered
  middle-left (the skill's bottom-left lock is consciously superseded here).
- **Cube + particles anchor:** pinned via JS to the hero video's glow origin
  (`glowPoint()` cover-crop math in motion.js), not CSS percentages.

## Living-tofu kit (hero cube behaviors, Jul 8 2026 session)
- Float ±10px + jiggle (squash/elastic, 3.2–5.8s cadence, brightness surge).
- Drift: cube x follows the vortex tip sway — TIP_SWAY keyframes in
  motion.js, synced to video.currentTime.
- Blink: crossfade to `/brand/tofu-cube-blink.webp` (closed-eye frame,
  composited in Cowork from Dennis's Nano Banana gen — open frame fades
  OUT in lockstep). Calm cadence: 0.18s close / 0.6s hold (20% 1.3s) /
  0.32s open. Auto-disabled if the asset is missing.
- Marquee: JS-driven, hover eases to a crawl; separator dots are tiny
  tofu (eyes via pseudo-elements) with staggered squish.
- Sprouts: soybean-seedling line art (2 cotyledons + true-leaf pair +
  peach seed coat); classes/animations unchanged.
- Known quirk: mix-blend over the <video> can fail until a repaint —
  fixed via recomposite nudge after `playing` + isolation on .it-hero.

## Page flow (Oct 2026)
Hero → Marquee → (01) Hello → (02) Work (pinned horizontal gallery, 8 real
cards + teaser, each linking to a Vite MPA case page under /work/) → (03) What
we do → (04) After dark (glass meadow pin, `src/dream-glass.js`) → (05) Studio
→ (06) Say hello → Footer.

## (02) Work + case pages (Oct 21 2026)
- Cards 01–07: Lion Card, National Entity, Lemonad Media, Tramokyo, Vision
  Quest, Omega GTI, Mariposa, then the teaser (08). Elegant Tech was removed
  (Oct 21); add it back as a normal card if the site returns. The capture IS the art (`.it-art-shot`,
  16:10): poster `card.webp` + muted scroll loop `card.webm|mp4`, still by
  default, plays on hover (fine pointer) or in view (touch) via
  `src/work-cards.js`; sources attach lazily; never under reduced motion.
- Assets per site in `public/work/<slug>/`: hero-desktop/mobile.webp,
  full-desktop/mobile.webp, card.webp|webm|mp4, scroll.webm|mp4 (14s eased
  homepage scroll, 1280×800), hl-{hero,nav,cta,reveal}.webm|mp4 (4–8s
  interaction loops, 960×600), before/after.webp where a "before" exists
  (Lion Card, Mariposa).
- Case pages (v2, Oct 21 evening) share `src/case.js` + `src/styles/case.css`:
  hero (mono index, title, one line, cover capture with scroll parallax,
  hairline facts row) → story as CSS-sticky stacking cards that recede as
  the next lands (AnimMaster scroll-38, tamed: no flips, no elastic) → ONE
  pin: `.it-cs-scrub-pin` (+220%) seeks `scroll-scrub.mp4` (20fps, keyint 6)
  with scroll progress on fine pointers; coarse/reduced get the in-view
  `scroll.webm|mp4` instead → drift gallery: JS deals `.it-cs-item`s into
  per-column wrappers that lag the scroll by different amounts (AnimMaster
  grid-3 mechanics on Lenis, not ScrollSmoother; clamp ±140px) + magnetic
  tilt on hover (hover-19) → outcome → next case. Any `[data-src]` video
  host is lazy-attached (HEAD .webm → .mp4, else `.is-pending`).
- Per site also: `crop-1..3.webp` (16:10 windows picked by edge density
  from the full-page capture) and `scroll-scrub.mp4`.
- Captures were made headless (Playwright 1440×900 / 390×844@2x) with
  cookie bars and promo pop-ups removed; Omega GTI is captured from the
  wpdns.site preview, not omegagti.com. Story copy on every case page is a
  DRAFT marked `DENNIS:` in comments. Full status + decisions live in the Cowork project doc
`portfolio-v3-status.md`; this file is the short version.

## (03) What we do — code-drawn windows (Oct 21 2026)
Three `.it-tile` scene windows (Build / Move / Tend) + glass panels; no step
cards or process rail anymore (Dennis cut them — Hello already tells the
process). The pictures are DRAWN BY CODE: `src/tile-art.js` samples each
tile's hidden source (`public/dream/tiles/{build,motion,care}.webp` poster +
480×640 `.webm/.mp4` loop, never shown) on a coarse grid and redraws it every
frame as a pixel mosaic (`data-art="pixel"` on `.it-tiles`; `"ascii"` also
exists) in token mixes only. Rationale: After Dark stays the one place AI
video is the material; the services read as code. Reduced motion = one
static frame, videos display:none. Cursor light (`--mx/--my`), per-tile aura
at the locked params, scroll drift on the canvas, care tile links to
tofupress.host with the peeking tofu (joy + blink frames).

## Motion inventory (all within brand anti-cheese constraints)
- Preloader: the mold press (tofu edge-rolls a 3×3 mold, nine fuse, blink)
  then the VORTEX BLOOM (Oct 22 2026): `.it-hero-cosmos` starts as an 8%
  orb pinned to the pressed tofu (scaled around the glow point), grows to
  full frame over 2.4s (`itBloom` ease) behind a radial + edge-feather mask
  (`--bloom-r`, `--bloom-e`), the curtain ground thins via `--pre-bg`. The
  little tofu crossfades out in 0.35s and the HERO cube takes over on the
  spot: `.it-cube.is-blooming` drives individual translate/scale on the
  media + ::before glow from `--bloom-x/-y/-s/-glow` (needs !important,
  GSAP writes inline translate/scale: none), growing from tofu size to full
  as it rides the glow. heroIntro starts at 1.25s. `dissolve()` is the old
  fade, kept as fallback.
- Hero: sprout stroke-draw, masked line reveals (0.09s stagger token),
  blur-in sub, mascot float ±10px (never spins), aura 26s rotation +
  breathing 0.34–0.5, rotating word in sub line.
- Scroll: pinned horizontal work gallery (desktop), scrubbed word-reveal
  intro statement, code-drawn service windows, glass-meadow dream pin,
  magnetic CTA button, corner buddy behaviors.

## Assets
- Hero bg: `/public/dream/hero.webm|mp4` — AI-generated cosmic-swirl loop
  (Nano Banana still → Seedance/ArtCraft i2v, end-frame=start for native
  loop; stabilized, 2× upscaled in Cowork; prompts in
  `notes/hero-bg-prompts.md`). Re-encoded Oct 22 2026 from
  `notes/hero-cosmic-swirl-v2-source.mkv` (5K): white letterbox rows
  cropped, 0.7s crossfade baked at the loop seam (now 9.25s, 24fps),
  VP9 crf31 / x264 crf21. GLOW + TIP_SWAY + LOOP_DUR in motion.js were
  re-mapped to match; old files in `notes/backup-pre-vortex-bloom/`. Glow origin ≈72%/54% — cube's is-fixed rest
  pose (71%) rides it. Poster/reduced/mobile still: `/dream/cosmos.webp`
  (old galaxy kept as `cosmos-galaxy-old.webp`). Desktop-only via JS gate.
- `/public/brand/*` renders copied from `mockups/imagine-tofu-v2` (navy-ground
  PS2 renders, seated with a radial mask + slight saturate). No ffmpeg on this
  machine → GIF loop swapped in over the PNG poster, frozen off-screen via
  IntersectionObserver.
- Work-card "covers" are CSS gradient/SVG art (token colors only) — no stock.

## Startup: paint first, build in slices (Nov 26 2026)
PageSpeed had the home page at 71 mobile / 78 desktop (mobile LCP 6.7s, desktop TBT 480ms). The cause was the
start itself: the entry module built every scene in one synchronous stretch, and when that stretch began before
the first frame the hero picture waited behind all of it.
- `index.html` loads `src/boot.js` (styles + a wait for the hero pictures to be decoded and on screen, capped at
  0.9s), which then imports `src/main.js`. `vite.config.js` adds main's chunks to the `<head>` as modulepreload
  links (Vite does not do that for a dynamic import), so they still download from the first byte.
- `src/slice.js`: `slice()` / `breathe()` hand the main thread back between build steps. `main.js` runs the inits
  in the old order with slices between them; `initMotion` is async, slices at every section, and RETURNS the
  function that starts the preloader (main calls it after the dream scene is built). `pace(false)` (reduced
  motion, or arriving through a page transition: no curtain) turns every helper into a no-op, so that start
  still runs in one go and a half-built hero can never show. Keep new work inside this pattern: nothing heavy
  at module top level, no new scene before the curtain without a slice.
- ScrollTrigger is registered in the paced start (registering forces a full layout), the GPU probe is
  `probeGpu()` (perf.js) instead of import-time code, and triggers are re-measured on every web-font
  `loadingdone` (the old `fonts.ready` hook could fire before the fonts had started and leave every trigger
  below the intro about 27px off).
- Service windows (`tile-art.js`): the canvases are still created at start (motion.js parallaxes them) but the
  first layout + draw waits until the window is within two screens, one window per idle slot. That draw was the
  largest single piece of the start.
- The blink / joy cube frames are `fetchpriority="low"`. The cube's `::before` glow is hidden until `.is-fixed`
  (it used to paint at the default spot and jump: the page's one layout shift, CLS 0.05).
- GA (home page only) loads on the first scroll / tap / key, or in an idle slot 7.5s after load (after the
  preloader, bloom and hero entrance), 12s after parsing at the latest. A visit that ends before that is not
  counted. Case pages and /book/ keep the old timing.
- Measured locally (Lighthouse 13, same machine, old build vs new): mobile 69-77 to 92-96 (LCP 3.3s to 2.6s,
  TBT ~800ms to ~200ms), desktop 91-97 to 100 (TBT ~150ms to ~0, CLS 0.05 to 0). The preloader starts a few
  frames later than before (it waits for the hero picture); every ScrollTrigger is identical in order and position.
- Left alone on purpose: web fonts still come from Google (each arriving file re-lays out the page once;
  self-hosting + preload would fix that but puts ~200KB in front of the hero on slow connections), and media
  cache lifetime is still one day.

## /book/ booking page (Oct 22 2026)
`book/index.html` + `src/book.js` + `src/styles/book.css` (Vite input `book`).
Every "Book a call" CTA now points to `/book/` (same tab). Three tiles act as a
radio group (Project chat 30m · Deep press 60m · Care check-in 30m, all free);
picking one shows that type's TidyCal embed (`imaginetofu/<slug>`, all three
render in one embed.js pass, warmed on idle). `/book/#deep-press` etc. preselect.
TidyCal side: theme "Imagine TOFU" (dark, mint #9ED9BF on #0f1814, Crimson Pro /
Nunito Sans, the closest TidyCal fonts to Fraunces / Hanken) on the booking page
and each type; all three types use the "Studio hours" schedule (weekdays 10-5 PT);
per-type daily caps 2/1/1.

## Copy voice
Warm, plain-spoken, no-pressure. "Soft on the pitch, firm on the follow-through."
Real links: /book/ (TidyCal at book.imaginetofu.com) · dennis@imaginetofu.com. No fabricated
testimonials, stats, or social links.

## Type refresh (Oct 22 2026, Dennis override of the skill's Fraunces-display lock)
- Headings: **Bricolage Grotesque** (`--it-font-display`). Italic accent words
  in headings switch to **Fraunces italic** (`--it-font-accent`), since
  Bricolage has no true italic and the serif ties back to the wordmark.
- Eyebrows: Fraunces italic, lowercase, mint, led by the logo spark
  (`--it-spark-mask`). No "( 01 ) —" numbering anywhere. The hero's mono
  location eyebrow was removed (option C); "San Leandro" now lives in the
  hero sub line. Case pillar labels match; figcaption numbers removed;
  service pills read build / move / tend.
- Numbers kept only where they count: work card index, "Case study 04 / 07".
- Pre-change copies: `notes/backup-pre-bricolage/`.

## Mobile performance layer (Oct 23 2026)
Pixel 10 Pro report: choppy scroll. Fixed without changing the look; desktop untouched.
- `src/perf.js` — `LITE` (coarse pointer / hover:none / <900px; also set as `html.is-lite` in the
  inline `<head>` script so CSS applies before first paint), `TOUCH` (coarse pointer), `isOn(section)`,
  and `initPerf()` (LITE only): an IntersectionObserver governor that adds `.is-off` to sections more
  than 35% of a screen away (CSS animations pause via `lite.css`) and pauses every infinite GSAP tween
  inside them (hero sprouts, cube float, marquee…). The hero cube counts as alive while Hello is on
  screen; on wide layouts it is never paused (it rides the whole page there).
- `src/styles/lite.css` (imported last, also by case + book): kills the fixed `mix-blend-mode` film
  grain, swaps every `backdrop-filter` for a more opaque ground, feathers the big conic tile auras with a
  mask instead of a 72px blur, hides the creature halo (invisible under its own blur) + dispersion ghosts.
  Small aura blobs KEEP their blur on purpose — without it they glow brighter than the original.
- Touch devices scroll natively: no Lenis (main/case/book). `main.js` ships a stand-in with
  `stop/start/scrollTo` so the preloader lock, menu and back-to-top still work. `ScrollTrigger.config
  ({ ignoreMobileResize: true })` everywhere (URL-bar collapses were re-measuring every trigger).
- `tile-art.js`: phones draw ONE static mosaic frame (was 3 canvases × 20–30fps with pixel readback);
  resize only re-lays-out on width change.
- `dream-glass.js` (LITE): dpr 1 trail canvas, ring N 84 @ ≤1.5×, motes ≤36, resonance canvas at half
  res, no ghosts; per-frame transforms written straight to `style.transform` (no `gsap.set` tween per
  call); phone station loops are primed a scene ahead (as desktop already did).
- `work-cards.js` (touch): a card's loop starts only after the scroll rests 260ms on it, and stopping
  never seeks.
- `motion.js`: hero jiggle/blink/rotating-word idle loops skip while the hero is off-screen; the mobile
  tip-sway ticker uses `quickSetter` + a sub-pixel gate; dead `.it-dream-feature` mobile block removed.
- How it was measured (4× CPU throttle, 412×915@3×, real wheel input, headless Chrome): frame avg
  50.7 → ~30 ms, >50ms frames 33% → ~8%, long tasks in Services 1 s/swipe → 0. Harness scripts live in
  the session scratchpad only; rebuild one from `puppeteer-core` (already a devDependency) if needed.
- Phones get `public/dream/hero-m.webm|mp4` (1280x720 re-encode of hero.mp4, VP9 crf 34 / x264 crf 25,
  same 9.25s seam; served from the site origin, not Bunny). placeMobile sizes the element explicitly, so
  the framing is identical (checked: same box, same cube point).
- Canvas DPR caps on phones: tile-art 1.5, ring 1.25, hero motes 1.25, dream trail 1, reso half-res.
  tile-art's rAF loop sleeps on phones while no window is near the screen.
- Google Fonts load non-blocking (preload + onload swap, noscript fallback) on every page; request
  trimmed to what is rendered: Bricolage wght 400..700, Fraunces ITALIC only 400..700 (upright was never
  used), Hanken 400/500/600, Space Mono 400/700.
- The `?perf` / `?x=` on-device diagnostics and /perf-test.html were removed before launch (Oct 24).
- Firefox desktop (Oct 23): holding a dream transition used to decode all 61 frames (~225MB) at once and
  stalled Firefox ~10 frames at p 0.15-0.21 / 0.61-0.67. In Firefox only (`WINDOWED`), makeSeq keeps a
  +-8 frame window around the scrub position plus both hand-off frames; Chrome keeps hold-everything.
  Decoding also goes through an inline worker (`decodeBitmap`), falling back to main-thread decoding.
  Measured in real Firefox (wheel sweep through the pin): 26-29 slow frames to 15-20.
- Firefox on phones (`GECKO` in perf.js, html.is-gecko; Oct 24): Pixel traces showed Firefox's renderer
  redrawing every tile a script touches during a scroll. In that mode reveals (`[data-reveal]`,
  `[data-split]`, the Hello statement, mobile work cards) are CSS transitions driven by `.is-in`
  (`.gk-rv/.gk-split/.gk-stmt/.gk-card` in lite.css), tile parallax is off, the cube's Hello fade is timed,
  the marquee keeps its CSS loop, hero motes draw at half rate, and the After Dark card loops that can't
  run on the compositor (border drift, box-shadow pulse, --it-tr trail) hold still.
- Oct 24 (phones): case-page story pillars are plain text cards when static (fronts hidden, row loses
  role="img"; the desktop flip keeps its image fronts). Case frames fade in (`.is-fade`, 0.6s) instead of
  the pixel sweep. `.it-cs-hero` clips x (its aura made every case page 25px wider than the phone).
  Home: act 3 on phones is a scrubbed zig-zag (x +-24vw, a -18px hop per swing), fading from 55% of the way
  (desktop keeps its fade). Oct 25 (Dennis): phones acts 2+3 are ONE scrubbed timeline from the doodle's bottom at
  58% of the viewport to the first card at 70%: first 35% = the tofu fades in from the right edge and glides to
  centre below the soak/press/build doodle (it never sits in the Hello text any more), then the hops. Written
  procedurally from proxy values with quickSetters (xPercent/yPercent unitless, rotation deg, scaleX+scaleY): a
  scrubbed fromTo on the cube reverted to its mid-flight slide-out when flicked back above the start. `entered`
  guard ignores the initial refresh; GECKO keeps timed glides at the same trigger. After Dark's frame loop now runs
  until the stage has fully left the screen (it froze 0.4 screens after the pin let go).
- Oct 24 (later): case clips never played after the Cowork slow-connection pass (play() ran before the
  queued src assignment, which resets to paused with preload=none); `load()` now re-plays live clips.
  "Play clip" only shows on Save-Data / 2g-3g / downlink < 1.5 or after a stall, by design.
  Phone cube acts 1+2 are three poses (rest / off / hello) tweened on ScrollTrigger enter/leaveBack, so
  reverse scroll always lands (the old toggle tweens killed each other and parked the cube off-screen).
  Act 3 is one continuous sine wave on a scrubbed 0..1 value (`cube._zz` keeps the hero sway ticker off x
  while it settles). Work pages now carry the corner buddy (back to top), initBuddy in case.js.

## Phones: work gallery is a swipe row (Oct 26 2026, Dennis)
Under 900px `.it-work-track` is a native horizontal snap row (sections.css, bottom block): cards `min(78vw, 380px)`,
`scroll-snap-align: start`, gutter as scroll padding, scrollbar hidden, overscroll contained; the next card peeks in.
The desktop progress hairline shows on phones too and follows the track's own scroll (motion.js mobile block,
rAF-gated) and a "03 / 08" counter (`.it-work-count`, nearest snapped card) sits beside it. "Keep scrolling" hint is desktop-only; `.it-work-hint-m` ("Swipe") is phone-only. Touch cards stay
poster-only (work-cards.js). The act-3 hop still ends at `.it-card top 70%` (first card). Desktop pin untouched.

## Touch + iOS fixes (Oct 26 2026, iPhone 12 report)
- After Dark on touch screens (`TOUCH`, coarse pointer) is NOT a ScrollTrigger pin: iOS momentum scrolling runs
  outside the page's script, so a JS pin handing the stage to position:fixed landed late and tugged the page back
  ("keeps trying to scroll then scrolls back"). dream-glass.js sizes `.it-dream-scene.is-sticky` to stage height +
  5.4 screens (refreshInit) and the stage is `position: sticky; top: 0` (dream-glass.css); the ScrollTrigger keeps
  the same start/end without `pin`. Page height and every later section are unchanged. Desktop keeps the pin.
- `IOS` (perf.js: iPhone/iPad UA, or Mac UA with touch points): the phone hero takes hero-m.mp4 and the After Dark
  station loops put their mp4 <source> first. VP9 WebM plays on iOS but older iPhones decode it on the CPU.

## Nav + menu refresh, Mariposa first, videos on the CDN (Nov 16 2026)
- Work order is now Mariposa, Lemonad Media, National Entity, Tramokyo, Lion Card, Vision Quest, Omega GTI (home
  card indexes, "Case study NN / 07" and the Next-up chain all follow it).
- Desktop nav: links in a glass capsule (`.it-nav-links`, readable over the hero); `.it-nav-glide` mint pill glides
  to the hovered link and rests on the section in view (main.js: --gx/--gw, .has-glide, .is-current +
  aria-current="location" from one IntersectionObserver on a -48%/-48% band). No blur on lite/strained.
- Phones: `.it-menu-btn` = solid pill with a two-line icon that turns into an x ("Menu" -> "Close" in
  .it-menu-label); html.menu-open lifts the see-through nav above the opaque menu, so the logo and the pill stay put
  (no separate close button; the focus loop is pill + links). Menu = numbered links with italic hints, current
  section marked, Book a call button + email. Open-state rules use !important to beat the lite-tier bar/pill rules.
- Every self-hosted video now comes from the media CDN via media(): phone hero hero-m.*, Services mosaic sources
  /dream/tiles/* (crossorigin="anonymous": the mosaic reads their pixels; Bunny sends ACAO *), work-card loops
  (work-cards.js), case-page story tiles (case.js: no HEAD probe on the CDN, mp4 on iOS). Reason: Cloudflare static
  assets ignore Range and Safari will not play video without it. Upload with UPLOAD-VIDEOS-TO-CDN.bat (35 files);
  replacing a card/tile file later means a NEW name or a Bunny purge (the CDN caches).
  STATUS 2026-11-16: the 35-file upload reported success but the CDN answers 404 for all of them (existing files come
  from the LA storage servers, these misses from DE ones), so `VIDEO_ON_CDN` in src/media.js is OFF and the Services
  sources in index.html point at the site again. Flip it (and the sources) once every file answers 206 on the CDN.

## Mariposa case study refresh (Nov 15 2026)
Mariposa relaunched Nov 13 as a custom build (Vite + three.js + GSAP, Cloudflare, Stripe TKS seats, owner page), so
the case page was rewritten: facts (Custom build · Three.js · GSAP / Launched November 2026 / Design · Build · 3D ·
Ticketing), story tile 3, six NEW clips with fresh names (motion-drip, -pocket, -story, -menu, -supper, -flyers; the
old motion-hero/mobile/about/magic/events are gone, backups in notes/backup-mariposa-case-2026-11-15/), new card loop
+ poster, tile, hero-desktop and og/mariposa.jpg; home card tag "3D + ticketing".
- Clips were recorded FRAME BY FRAME from the live site (scratchpad vrec.mjs pattern): the page runs on a virtual
  clock (Date.now / performance.now / requestAnimationFrame stepped 1/30 s per screenshot, CSS animation playback rate
  matched to capture cost), scroll and pointer issued per frame. Live screencasting a WebGL page only caught ~12
  distinct fps. The Mariposa site sets scroll-behavior: smooth, so scripted scrolls need behavior: "instant".
- Encode from JPEG frames with out_range=tv,format=yuv420p + -color_range tv: the first VP9 card.webm (full-range
  input) failed to decode in Chrome (PIPELINE_ERROR_DECODE).
- Case clips (motion-*.mp4 + -s.mp4) live on Bunny only (gitignored; Cloudflare static assets ignore Range, Safari
  needs it): scripts/bunny-upload.mjs now takes --only <regex>; UPLOAD-MARIPOSA-CLIPS.bat (Dennis types the zone
  password) uploads the 12 new files.

## Load-speed pass (Oct 27 2026, speed tests)
Measured cold loads (Lighthouse throttling: phone slow-4G + 4x CPU, desktop 10Mbps). Phone home LCP 12.5s -> 2.7s,
load 17.6s -> 4.7s, first-6s bytes 3.5MB -> 1.4MB; booking CLS 0.40 -> 0.000.
- After Dark art was downloading at page load (fg-bloom 713KB, station posters incl. the DESKTOP ones on phones,
  creature faces), racing the hero. Now: station videos carry `data-poster` (setPosters picks the phone/desktop cut),
  the faces + bloom carry `data-src` (loadArt), both fired 1.5s after window load or 4 screens before the scene,
  whichever first (not loading="lazy": the bloom waits off-screen to the side). Faces resized 1024 -> 512 (drawn
  <= 500 device px anywhere; 110KB -> 36KB each); originals in notes/backup-dream-art-2026-10-27/.
- GA (gtag.js, 175KB) is injected on load, first scroll/tap/key, or 4s after DOMContentLoaded (all 9 pages);
  gtag() calls before that queue in dataLayer.
- Booking page font request lacked Bricolage (its title rendered in Segoe UI); added.
- tokens.css: metric-matched fallback faces ("Bricolage Fallback" / "Fraunces Fallback" / "Hanken Fallback": local
  Arial / Georgia Italic with size-adjust + ascent/descent overrides, unicode-range = Google's latin range) in the
  font stacks, so titles wrap the same before and after the web fonts swap in. Verified final layout unchanged on
  home and case pages (0 element boxes differ).
- Test gotcha: a Steam game (GoWEDay) was eating ~11 threads during the first scroll runs; check machine load
  (Get-Counter) before trusting throttled frame numbers.

## Still mode + phone camera moves (Oct 26 2026, Dennis)
- Video vs image sequence: time-based loops stay VIDEO (inter-frame compression + hardware decode; the same loop as
  WebP frames would be ~8x the bytes and hundreds of MB decoded). Sequences only where scroll drives the frame: the
  two After Dark camera moves.
- `stillMode()` (perf.js): strained desktop, or a phone with Save-Data / deviceMemory <= 2 / <= 4 cores, or a phone
  the frame watch catches (it now runs on LITE too, flipping only still mode). Then the hero loop is never attached
  (cosmos poster stays; decided at load only) and the After Dark station loops never play or preload (posters
  show); camera moves, creature, ring and particles keep moving. `html[data-still]` = phone | strained.
- Phones get the real camera moves: `public/dream/glass/seq-m/{ta,tb}/001-031.webp` (540x960, every 4th frame of
  trans-1-2 / trans-2-3, centre crop 405x720 at x=437; ~1.5MB total) served from the SITE origin (not Bunny), drawn
  through the same makeSeq (variant phone/desk, swapped on a 900px resize with a generation guard), decoded in a
  sliding window on phones and strained desktops. Phones conduct like desktop with CF 0.04; Save-Data phones keep
  the old dissolve and fetch no frames.
- prime() calls load() BEFORE setting preload="auto": the other order fetched the desktop station loop the page
  load had picked (~6MB wasted per phone visit, also on the live site before this fix).

## Desktop smoothness pass (Oct 25 2026, ultracode: 10 agents, verified pixel-level)
Friends reported a laggy hero / After Dark on some desktops. Measured CPU-bound (style recalc every frame + canvas
draw calls), not GPU-bound. Look identical (two verifiers: desktop + phone screenshots, geometry within 0.25px).
- Lenis raf is a PRIORITIZED gsap.ticker listener (main/case/book): scrollTo lands before the frame's tween writes.
- initPerf's `.is-off` governor runs on desktop too, CSS-only: off-screen sections pause their CSS animations
  (running animations at the hero 69 -> 22). GSAP loops are left alone on desktop. The hero itself is governed on
  desktop too (the cube is visibility:hidden past Hello); only tablet landscape (LITE + wide) keeps it alive, since
  the cube rides beside the content there. The care tile's peek img needs its own .is-off rule (its animation is
  set !important on a more specific selector).
- Hero sprouts: the single <svg class="it-sprouts"> became five HTML `.it-sway` wrappers, each a static seedling
  svg + a tofu svg; the CSS sway and the GSAP drift move HTML boxes (no SVG layout per frame; `--it-sp-*` vars).
  Nav/CTA logo mark = five stacked svg roots. Marquee `.it-tofu-dot` squish is a finite animation fired from
  motion.js every 3.4s (same keyframes/stagger). `it-stir` only on the em. `.it-cube-stack { will-change }`.
- Hero motes: trails drawn grouped by colour, then heads (strokeStyle sets 64 -> 3/frame), ImageBitmap sprites;
  canvas dpr 1.5 on the full tier, 1.25 on phones/strained. Hero video: `pickCodec()` asks
  mediaCapabilities.decodingInfo and takes hero.mp4 (H.264) when VP9 is not hardware-decoded; phones keep the
  canPlayType pick. Decision on `.it-hero-video[data-codec][data-codec-why]`.
- After Dark: ring/mote colours cached, alpha via globalAlpha (pixel-exact), ring + resonance canvases
  visibility:hidden while empty (no empty screen-blend passes), eyes visibility written on change only.
- Services tile-art pixel mode: ImageData -> cols x rows canvas -> one nearest-neighbour scaled drawImage + a
  static gap mask (destination-out): 3 draw calls per tile frame instead of ~2,500 fillRect (edges +-1/255).
- Desktop tier (perf.js + the inline head script on all 9 pages): html.is-strained before first paint only on
  hard evidence (Save-Data, 2 cores, software GPU, integrated GPU above 3e6 physical px, 4K-class screen on an
  unknown GPU); 3-4 cores / <8GB / 4K on a capable GPU are hints that let the frame watch (from 7s) strain after
  one bad window instead of two. Read `html[data-tier|data-strain|data-strain-hint|data-gpu]`.
- Numbers (1920x1080, headed, this machine): hero idle main 22.8% -> 14.5%, GPU 37% -> 24%; hero scroll at cpu
  x6 median 33-50ms -> 17ms; services x4 long frames 45 -> 12; After Dark x4 long frames 51 -> 33.
