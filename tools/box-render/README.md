# Box render (3D mockup from the flat front artwork)

Renders `public/images/box-3d-*.{webp,png}` with three.js in headless Chromium.

1. `cd tools/box-render && npm i three@0.170.0 && cp ../../public/images/box-front.png .`
2. `python3 -m http.server 8765` (in this folder)
3. `node shoot.cjs out.png "rx=6&ry=-28&r=0.01&roomc=10526880&env=1&exp=0.95&sb1=6&cc=1&key=1.6&stw=0.6&sti=2&w=1500&h=2000&ga=0.22&gr=30&go=-200"`
   (`ry=26&go=-120` = left angle, `ry=-12&rx=3` = front angle)
4. Trim transparent edges, resize to 1200 px height, save as WebP (q 88) + PNG.

When the final box artwork changes, replace box-front.png and re-render.
