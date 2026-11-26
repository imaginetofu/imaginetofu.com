import { resolve } from "node:path";
import { defineConfig } from "vite";

// MPA: the one-pager plus standalone case-study pages under /work/.
// Add one input per new case study.
// The home page's entry (src/boot.js) paints the hero first and only then imports the page script. Vite does not
// list a dynamic import's chunks in the <head>, so they would start downloading at that moment; this adds them as
// modulepreload links, so they download alongside the CSS from the first byte, exactly as a static entry would.
const preloadDynamicImports = () => ({
  name: "it-preload-dynamic-imports",
  transformIndexHtml: {
    order: "post",
    handler(html, ctx) {
      if (!ctx.bundle || !ctx.chunk) return html;
      const seen = new Set([ctx.chunk.fileName]);
      const files = [];
      const walk = (file) => {
        if (seen.has(file)) return;
        seen.add(file);
        const chunk = ctx.bundle[file];
        if (!chunk || chunk.type !== "chunk") return;
        if (!html.includes("/" + file)) files.push(file); // (already listed by Vite when the entry imports it too)
        chunk.imports.forEach(walk);
      };
      ctx.chunk.dynamicImports.forEach(walk);
      return files.map((file) => ({
        tag: "link",
        attrs: { rel: "modulepreload", crossorigin: true, href: "/" + file },
        injectTo: "head",
      }));
    },
  },
});

export default defineConfig({
  plugins: [preloadDynamicImports()],
  build: {
    rollupOptions: {
      input: {
        main: resolve(__dirname, "index.html"),
        book: resolve(__dirname, "book/index.html"),
        lioncard: resolve(__dirname, "work/lioncard.html"),
        nationalentity: resolve(__dirname, "work/nationalentity.html"),
        lemonadmedia: resolve(__dirname, "work/lemonadmedia.html"),
        tramokyo: resolve(__dirname, "work/tramokyo.html"),
        visionquest: resolve(__dirname, "work/visionquest.html"),
        omegagti: resolve(__dirname, "work/omegagti.html"),
        mariposa: resolve(__dirname, "work/mariposa.html"),
      },
    },
  },
});
