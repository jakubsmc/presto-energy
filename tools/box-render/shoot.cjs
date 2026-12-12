const { chromium } = require('playwright');
const [,, out, query = ''] = process.argv;
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await b.newPage();
  const w = /w=(\d+)/.exec(query)?.[1] || 1200, h = /h=(\d+)/.exec(query)?.[1] || 1600;
  await p.setViewportSize({ width: +w, height: +h });
  p.on('console', (m) => console.log('console:', m.text()));
  p.on('pageerror', (e) => console.log('err:', e.message));
  await p.goto('http://localhost:8765/render.html?' + query);
  await p.waitForFunction(() => window.__done === true, null, { timeout: 60000 });
  await p.locator('canvas').screenshot({ path: out, omitBackground: true });
  await b.close();
})();
