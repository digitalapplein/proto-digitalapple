import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { defineConfig } from 'vite';

// Same port the project already used for its local preview.
const PORT = 8780;
const ROOT = import.meta.dirname;
const PARTIALS = resolve(ROOT, 'partials');

// Shared page parts. A page marks where a part goes:
//   <!-- include: header.html -->  ...copy of partials/header.html...  <!-- /include: header.html -->
// The copy between the markers is written into the page file itself, so every page also works
// when it is opened straight from the folder (double-click), without this server.
// The server refreshes those copies on start and whenever a partial is edited.
const INCLUDE = /<!--\s*include:\s*([\w.-]+)\s*-->(?:[\s\S]*?<!--\s*\/include:\s*\1\s*-->)?/g;
const fillIncludes = html =>
  html.replace(INCLUDE, (_, file) =>
    `<!-- include: ${file} -->\n${readFileSync(resolve(PARTIALS, file), 'utf8').trim()}\n<!-- /include: ${file} -->`);

function syncPages() {
  for (const name of readdirSync(ROOT).filter(f => f.endsWith('.html'))) {
    const path = resolve(ROOT, name);
    const before = readFileSync(path, 'utf8');
    const after = fillIncludes(before);
    if (after !== before) writeFileSync(path, after);
  }
}

function htmlPartials() {
  return {
    name: 'html-partials',
    buildStart: syncPages,
    transformIndexHtml: {
      order: 'pre', // before Vite resolves the images and links inside them
      handler: fillIncludes,
    },
    configureServer(server) {
      syncPages();
      server.watcher.add(PARTIALS);
      server.watcher.on('change', file => {
        if (file.startsWith(PARTIALS)) { syncPages(); server.ws.send({ type: 'full-reload' }); }
      });
    },
  };
}

export default defineConfig({
  plugins: [htmlPartials()],
  server: {
    port: PORT,
    strictPort: true, // fail loudly instead of silently switching ports
    open: '/insights.html',
  },
  preview: {
    port: PORT,
    strictPort: true,
    open: '/insights.html',
  },
  build: {
    rollupOptions: {
      // The pages aren't called index.html, so tell Vite which HTML to build.
      input: {
        insights: resolve(ROOT, 'insights.html'),
        blog: resolve(ROOT, 'blog.html'),
        home: resolve(ROOT, 'home.html'),
      },
    },
  },
});
