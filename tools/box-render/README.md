# Box render (3D mockup from the flat front artwork)

Renders `public/images/box-3d-*.{webp,png}` with three.js in headless Chromium.

1. `cd tools/box-render && npm i three@0.170.0 && cp ../../public/images/box-front.png .`
2. `python3 -m http.server 8765` (in this folder)
3. `node shoot.cjs out.png "rx=6&r=0.004&roomc=10526880&env=1&stw=0.6&sti=2&w=1500&h=2000&gr=30&sb1=3&key=1&cc=0.35&ccr=0.3&rough=0.65&ga=0.08&bump=1.4&exp=1&ry=-28&go=-200"`
   (`ry=26&go=-120` = left angle, `ry=-12&rx=3` = front angle)
4. Trim transparent edges, resize to 1200 px height, save as WebP (q 88) + PNG.

When the final box artwork changes, replace box-front.png and re-render.
