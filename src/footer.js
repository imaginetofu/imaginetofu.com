/* Footer (Dec 2026): the studio-hours status line, and the ledge tofus' eyes.
   Studio hours are weekdays 10 to 5 Pacific (the TidyCal "Studio hours" schedule). Outside them the footer carries
   data-studio="closed" and base.css puts every ledge tofu to sleep. The eyes follow the pointer only while the
   footer is near the screen, on fine pointers, one write per frame; nothing here runs before that. */

export function initFooter({ reduced = false, touch = false } = {}) {
  const footer = document.querySelector(".it-footer");
  if (!footer) return;

  const statusEl = footer.querySelector(".it-studio-status");
  const fmt = new Intl.DateTimeFormat("en-US", {
    weekday: "short", hour: "numeric", hourCycle: "h23", timeZone: "America/Los_Angeles",
  });
  const setStatus = () => {
    const p = {};
    for (const part of fmt.formatToParts(new Date())) p[part.type] = part.value;
    const hour = Number(p.hour) % 24;
    const open = !/Sat|Sun/.test(p.weekday) && hour >= 10 && hour < 17;
    const state = open ? "open" : "closed";
    if (footer.dataset.studio === state) return;
    footer.dataset.studio = state;
    if (statusEl) {
      statusEl.textContent = open ? "The tofus are up" : "The tofus are asleep";
      statusEl.hidden = false;
    }
  };
  setStatus();
  setInterval(setStatus, 60_000);

  if (reduced || touch || !("IntersectionObserver" in window)) return;

  const tofus = [...footer.querySelectorAll(".it-ft-tofu")];
  if (!tofus.length) return;
  let centres = [];
  let mx = 0, my = 0, raf = 0, live = false;
  const measure = () => {
    centres = tofus.map((t) => {
      const r = (t.closest(".it-ft-peek") || t).getBoundingClientRect();
      return [r.left + r.width / 2 + scrollX, r.top + r.height * 0.45 + scrollY];
    });
  };
  const look = () => {
    raf = 0;
    for (let i = 0; i < tofus.length; i++) {
      const dx = mx - centres[i][0], dy = my - centres[i][1];
      const d = Math.hypot(dx, dy) || 1;
      const k = Math.min(1, d / 140);
      tofus[i].style.setProperty("--lx", ((dx / d) * 3 * k).toFixed(2) + "px");
      tofus[i].style.setProperty("--ly", ((dy / d) * 2 * k).toFixed(2) + "px");
    }
  };
  const onMove = (e) => {
    mx = e.pageX; my = e.pageY;
    if (!raf) raf = requestAnimationFrame(look);
  };
  const onResize = () => live && measure();
  new IntersectionObserver(([entry]) => {
    if (entry.isIntersecting === live) return;
    live = entry.isIntersecting;
    if (live) {
      measure();
      addEventListener("pointermove", onMove, { passive: true });
      addEventListener("resize", onResize, { passive: true });
    } else {
      removeEventListener("pointermove", onMove);
      removeEventListener("resize", onResize);
    }
  }, { rootMargin: "240px 0px" }).observe(footer);
}
