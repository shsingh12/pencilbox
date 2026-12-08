import { defineConfig } from 'astro/config';

// Static site: one pre-rendered HTML page per tool, so each tool can rank in search
// and loads only its own code (important on low-end Android phones).
export default defineConfig({
  site: 'https://pencilbox.example',
  output: 'static',
  build: { format: 'file', inlineStylesheets: 'always', assets: 'assets' },
  trailingSlash: 'never',
});
