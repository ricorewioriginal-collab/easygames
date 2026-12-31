// node tools/build.mjs [--dev] -> ../sendemast-sumo/wuchtkrone.js
import { build } from 'esbuild'; import { statSync } from 'fs'; const d = new URL('..', import.meta.url).pathname, dev = process.argv.includes('--dev'), v = process.argv.includes('--schau');
const o = v ? '/tmp/w/schau.js' : d + '../sendemast-sumo/wuchtkrone.js';
await build({ absWorkingDir: d, entryPoints: [v ? 'dev/schau.js' : 'src/main.js'], bundle: true, format: 'iife', target: ['es2022', 'chrome100', 'safari15'], outfile: o, minify: !dev && !v, legalComments: 'none', banner: { js: '/*! WUCHTKRONE – Quellen: sendemast-sumo-src/ · enthaelt three.js und meshoptimizer (MIT) */' } }); console.log(o, Math.round(statSync(o).size / 1024) + ' KB');
