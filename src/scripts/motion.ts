/**
 * Scroll motion.
 *
 * Modern browsers (Chrome/Edge 115+, Safari 26+): scroll-linked motion is pure
 * CSS (animation-timeline), runs in sync with scrolling on the compositor and
 * needs no JS per frame. This script then only:
 *   - splits [data-words] into word spans (once),
 *   - reveals [data-reveal] elements when they enter the viewport,
 *   - counts up [data-count] numbers.
 *
 * Older browsers: a rAF-throttled fallback sets --p on [data-scrub] and lights
 * words in [data-words]. It only writes one CSS variable / class per frame.
 */

const root = document.documentElement;
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const nativeScrollTimeline = CSS.supports('animation-timeline: view()');

// ---------- split words (once) ----------
const wordBlocks = Array.from(document.querySelectorAll<HTMLElement>('[data-words]'));
for (const el of wordBlocks) {
  const words = (el.textContent ?? '').trim().split(/\s+/);
  el.setAttribute('aria-label', words.join(' '));
  el.textContent = '';
  el.style.setProperty('--n', String(words.length));
  words.forEach((w, i) => {
    const span = document.createElement('span');
    span.className = 'word';
    span.setAttribute('aria-hidden', 'true');
    span.style.setProperty('--i', String(i));
    span.textContent = w;
    el.append(span);
    if (i < words.length - 1) el.append(' ');
  });
}

if (!reduceMotion) {
  root.classList.add('js');

  // ---------- reveal on enter ----------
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
          el.textContent = nf.format(Math.round(target * (1 - Math.pow(1 - t, 3))));
          if (t < 1) requestAnimationFrame(step);
        };
        el.textContent = nf.format(0);
        requestAnimationFrame(step);
      }
    },
    { threshold: 0.6 },
  );
  document.querySelectorAll('[data-count]').forEach((el) => countIo.observe(el));

  // ---------- fallback for browsers without scroll-driven animations ----------
  if (!nativeScrollTimeline) {
    const scrubs = Array.from(document.querySelectorAll<HTMLElement>('[data-scrub]'));
    const clamp = (v: number) => Math.min(1, Math.max(0, v));
    let ticking = false;

    const update = () => {
      ticking = false;
      const vh = window.innerHeight;
      for (const el of scrubs) {
        const r = el.getBoundingClientRect();
        if (r.bottom < 0 || r.top > vh) continue;
        const range = r.height - vh;
        el.style.setProperty('--p', (range > 0 ? clamp(-r.top / range) : 0).toFixed(4));
      }
      for (const el of wordBlocks) {
        const r = el.getBoundingClientRect();
        if (r.bottom < 0 || r.top > vh) continue;
        const p = clamp((vh * 0.9 - r.top) / (vh * 0.5 + r.height * 0.5));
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
}
