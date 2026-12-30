import { defineConfig } from 'vite';

// Das Build-Ergebnis wird in ../zotik geschrieben und eingecheckt,
// damit GitHub Pages (Auslieferung direkt aus dem Repo) das Spiel ohne CI unter der bisherigen Adresse ausliefert.
// Dateien aus public/ (Service Worker, Manifest, Minispiele, Vorschaubild) landen unverändert daneben.
import { fileURLToPath } from 'url';
import { ordnerPacken } from './glb-packen.mjs';
// Babylon-EXR-Lader (lädt fflate von unpkg) wird nicht gebraucht: durch leeren Baustein ersetzen, damit Zotik offline bündelbar bleibt
const stub = fileURLToPath(new URL('./src/stubs/empty.js', import.meta.url));
export default defineConfig({
  base: './',
  plugins: [{ name: 'ohne-exr', enforce: 'pre', resolveId: id => /exrTextureLoader(\.js)?$/.test(id) ? stub : null },
    { name: 'modelle-packen', apply: 'build', async closeBundle() { const g = await ordnerPacken(fileURLToPath(new URL('../zotik/models', import.meta.url))); console.log(`Modelle gepackt: ${(g / 1048576).toFixed(1)} MB gespart`); } }],
  build: {
    outDir: '../zotik',
    emptyOutDir: true,
    target: 'es2020',
    chunkSizeWarningLimit: 1200
  }
});
