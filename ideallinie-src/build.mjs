import { buildSync } from 'esbuild'; import path from 'path'; const d = import.meta.dirname, dev = process.argv.includes('--dev');
const o = { bundle: true, format: 'esm', target: 'es2021', minify: !dev, legalComments: 'none', absWorkingDir: d, logLevel: 'warning' };
buildSync({ ...o, entryPoints: ['src/main.js'], outfile: path.join(d, '../ideallinie/game.js') });
if (dev) buildSync({ ...o, entryPoints: ['test/show2.js'], outfile: '/tmp/work/dev/show.js' });
