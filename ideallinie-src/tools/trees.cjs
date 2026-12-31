const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
(async () => {
  require(path.resolve(__dirname, '../node_modules/esbuild')).buildSync({ entryPoints: [__dirname + '/trees-page.js'], bundle: true, outfile: '/tmp/work/tree/p.js', loader: { '.png': 'dataurl', '.jpg': 'dataurl' } });
  fs.writeFileSync('/tmp/work/tree/i.html', '<script src=p.js></script>');
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--allow-file-access-from-files'] }), p = await b.newPage(); p.on('pageerror', e => console.log('ERR', e.message));
  await p.goto('file:///tmp/work/tree/i.html'); await p.waitForFunction('window.ready');
  const o = await p.evaluate('go()'); await b.close();
  for (const [k, v] of Object.entries(o)) { fs.writeFileSync(`/tmp/work/tree/${k}.png`, Buffer.from(v.img.split(',')[1], 'base64')); delete v.img; fs.writeFileSync(`/tmp/work/tree/${k}.json`, JSON.stringify(v)); console.log(k, v.tris, v.H.toFixed(1), v.w.toFixed(1), v.tint); }
})();
