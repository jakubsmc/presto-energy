# Box render (3D mockup from the flat front artwork)

Renders `public/images/box-3d-*.{webp,png}` with three.js in headless Chromium.

1. `cd tools/box-render && npm i three@0.170.0 && cp ../../public/images/box-front.png .`
2. `python3 -m http.server 8765` (in this folder)
3. `node shoot.cjs out.png "rx=6&r=0.004&roomc=10526880&stw=0.6&sti=0&w=1500&h=2000&gloss=0&cc=0.35&ccr=0.3&rough=0.65&bump=1.4&fov=8&cz=11.5&tm=none&env=0.8&exp=1&sb1=2&key=1.4&ry=-28"`
   (`ry=26` = left angle, `ry=-12&rx=3` = front angle)
4. Render with `&bump=3&gs=0.8&grep=2&ry=-20&fill=0.8`, then `python3 grade.py in.png g.png 1.2 0.96 1.12`, `python3 texture.py g.png t.png 0.063` (paper grain), `python3 shadow.py` (soft drop shadow) -> public/images/box-hero.{png,webp}

When the final box artwork changes, replace box-front.png and re-render.
