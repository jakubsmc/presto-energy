/**
 * Lightweight scroll motion (no libraries).
 *
 *  [data-reveal]  – fades/slides in once it enters the viewport.
 *  [data-scrub]   – tall container with a sticky child; gets CSS var --p (0→1)
 *                   as the user scrolls through it. CSS decides what --p does.
 *  [data-words]   – text whose words light up one by one while scrolling.
 *
 * Everything degrades gracefully: without JS or with reduced motion the page is
 * fully readable and static.
 */

const root = document.documentElement;
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// ---------- words: split text into spans ----------
const wordBlocks = Array.from(document.querySelectorAll<HTMLElement>('[data-words]'));
for (const el of wordBlocks) {
  const words = (el.textContent ?? '').trim().split(/\s+/);
  el.setAttribute('aria-label', words.join(' '));
  el.textContent = '';
  words.forEach((w, i) => {
    const span = document.createElement('span');
    span.className = 'word';
    span.setAttribute('aria-hidden', 'true');
    span.textContent = w;
    el.append(span);
    if (i < words.length - 1) el.append(' ');
  });
}

if (reduceMotion) {
  wordBlocks.forEach((el) => el.querySelectorAll('.word').forEach((w) => w.classList.add('on')));
} else {
  root.classList.add('js');

  // ---------- reveal ----------
  const io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (e.isIntersecting) {
          e.target.classList.add('is-visible');
          io.unobserve(e.target);
        }
      }
    },
    { rootMargin: '0px 0px -10% 0px', threshold: 0.15 },
  );
  document.querySelectorAll('[data-reveal]').forEach((el) => io.observe(el));

  // ---------- count-up numbers ----------
  const nf = new Intl.NumberFormat(root.lang || 'cs');
  const countIo = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        countIo.unobserve(e.target);
        const el = e.target as HTMLElement;
        const target = Number(el.dataset.count);
        if (!Number.isFinite(target)) continue;
        const duration = 1400;
        const start = performance.now();
        const step = (now: number) => {
          const t = Math.min(1, (now - start) / duration);
          const eased = 1 - Math.pow(1 - t, 3);
          el.textContent = nf.format(Math.round(target * eased));
          if (t < 1) requestAnimationFrame(step);
        };
        el.textContent = nf.format(0);
        requestAnimationFrame(step);
      }
    },
    { threshold: 0.6 },
  );
  document.querySelectorAll('[data-count]').forEach((el) => countIo.observe(el));

  // ---------- scrub + words ----------
  const scrubs = Array.from(document.querySelectorAll<HTMLElement>('[data-scrub]'));
  const clamp = (v: number) => Math.min(1, Math.max(0, v));

  let ticking = false;
  const update = () => {
    ticking = false;
    const vh = window.innerHeight;

    for (const el of scrubs) {
      const r = el.getBoundingClientRect();
      const range = r.height - vh;
      const p = range > 0 ? clamp(-r.top / range) : clamp((vh - r.top) / (vh + r.height));
      el.style.setProperty('--p', p.toFixed(4));
    }

    for (const el of wordBlocks) {
      const r = el.getBoundingClientRect();
      // fully lit when the block's centre reaches ~40 % of viewport height
      const p = clamp((vh * 0.9 - r.top) / (vh * 0.9 - vh * 0.4 + r.height * 0.5));
      const words = el.querySelectorAll('.word');
      const lit = Math.round(p * words.length);
      words.forEach((w, i) => w.classList.toggle('on', i < lit));
    }
  };

  const onScroll = () => {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(update);
    }
  };

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll, { passive: true });
  update();
}
