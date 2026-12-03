import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import Lenis from 'lenis';
import 'lenis/dist/lenis.css';

gsap.registerPlugin(ScrollTrigger, SplitText);

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches;
const WIDE = '(min-width: 56.01rem)';
const NARROW = '(max-width: 56rem)';
const DOOR_SHUT = 'inset(0% 100% 0% 0%)';
const DOOR_OPEN = 'inset(0% 0% 0% 0%)';

let lenis = null;
let stage = null;
// True when the stage also draws the page's image frames (desktop only).
let stageFull = false;

/* Smooth momentum scrolling */
if (!reduce) {
  lenis = new Lenis({ lerp: 0.1 });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((time) => lenis.raf(time * 1000));
  gsap.ticker.lagSmoothing(0);
}

/* Header and menu */
function initHeader() {
  const header = $('[data-header]');
  if (!header) return;
  const overDark = header.hasAttribute('data-over-dark');
  const toggle = $('[data-menu-toggle]');
  const label = $('[data-menu-label]');
  let last = 0;

  const onScroll = () => {
    const y = window.scrollY;
    // Over the hero the bar stays clear only at the very top, so it never
    // sits on the headline as that scrolls up beneath it.
    const edge = overDark ? 140 : 24;
    header.classList.toggle('is-solid', y > edge);
    const max = document.documentElement.scrollHeight - window.innerHeight;
    header.style.setProperty('--progress', max > 0 ? (y / max).toFixed(4) : 0);
    last = y;
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // A block glides to the link under the pointer and rests on the current page.
  const links = $('[data-nav-links]');
  const glide = $('[data-nav-glide]');
  if (links && glide) {
    const anchors = $$('a', links);
    const current = anchors.find((a) => a.getAttribute('aria-current') === 'page') || null;
    const moveTo = (a) => {
      anchors.forEach((x) => x.classList.toggle('is-lit', x === a));
      if (!a) {
        glide.style.opacity = '0';
        return;
      }
      glide.style.opacity = '1';
      glide.style.width = `${a.offsetWidth}px`;
      glide.style.transform = `translateX(${a.offsetLeft}px)`;
    };
    anchors.forEach((a) => {
      a.addEventListener('pointerenter', () => moveTo(a));
      a.addEventListener('focus', () => moveTo(a));
    });
    links.addEventListener('pointerleave', () => moveTo(current));
    links.addEventListener('focusout', (e) => !links.contains(e.relatedTarget) && moveTo(current));
    const place = () => {
      glide.style.transition = 'none';
      moveTo(current);
      void glide.offsetWidth;
      glide.style.transition = '';
    };
    place();
    document.fonts.ready.then(place);
    window.addEventListener('resize', place);
  }

  const setMenu = (open) => {
    document.body.classList.toggle('menu-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    label.textContent = open ? 'Close' : 'Menu';
    if (lenis) open ? lenis.stop() : lenis.start();
  };
  toggle?.addEventListener('click', () => setMenu(!document.body.classList.contains('menu-open')));
  document.addEventListener('keydown', (e) => e.key === 'Escape' && setMenu(false));
  matchMedia(WIDE).addEventListener('change', () => setMenu(false));
}

/* WebGL stage. Image frames go through it on desktop pointers only, so touch
   scrolling never drifts; phones and tablets still get the hero's logo reveal. */
async function initStage() {
  return null;
  const canvas = $('canvas.gl');
  const targets = $$('img[data-gl]');
  const hero = $('[data-hero]');
  const full = false;
  if (reduce || !canvas || (full ? !targets.length && !hero : !hero)) return null;
  try {
    const { Stage } = await import('./gl.js');
    const s = new Stage(canvas);
    if (import.meta.env.DEV) window.__stage = s;
    stageFull = full;
    document.documentElement.classList.add(full ? 'gl-on' : 'gl-hero');
    let prev = performance.now();
    gsap.ticker.add(() => {
      const now = performance.now();
      s.update((now - prev) / 1000, lenis ? lenis.velocity : 0);
      prev = now;
    });
    return s;
  } catch (err) {
    console.warn('WebGL unavailable, using plain images.', err);
    return null;
  }
}

/* Swap the visible picture in a stack with a sliding door */
function makeStack(view) {
  const imgs = $$('img', view);
  let current = imgs.findIndex((i) => i.classList.contains('is-active'));
  return (to) => {
    if (to === current || !imgs[to]) return;
    const next = imgs[to];
    imgs.forEach((i) => i.classList.remove('was-active'));
    if (imgs[current]) {
      imgs[current].classList.remove('is-active');
      imgs[current].classList.add('was-active');
    }
    next.style.transition = 'none';
    next.classList.remove('is-active', 'was-active');
    void next.offsetWidth;
    next.style.transition = '';
    next.classList.add('is-active');
    current = to;
  };
}

/* Hero: the mark opens onto the photograph */
async function initHero() {
  const hero = $('[data-hero]');
  if (!hero) return;
  const media = $('.hero__media', hero);
  const imgs = $$('img', media);
  const scrim = $('.hero__scrim', hero);
  const h1 = $('h1', hero);
  const aside = $('.hero__aside', hero);
  const header = $('[data-header]');

  if (reduce) return;

  // Wait (briefly) for the first photo so the logo opens onto the picture.
  if (!imgs[0].complete) {
    await Promise.race([
      new Promise((r) => imgs[0].addEventListener('load', r, { once: true })),
      new Promise((r) => setTimeout(r, 1500)),
    ]);
  }
  const mark = makeMark(media);

  await document.fonts.ready;
  const split = new SplitText(h1, { type: 'lines', mask: 'lines' });
  gsap.set([scrim, aside, header], { autoAlpha: 0 });
  gsap.set(split.lines, { yPercent: 115 });
  document.body.classList.remove('is-loading');

  const tl = gsap.timeline();
  mark.draw();
  tl.to(mark, { rise: 1, duration: 1.5, ease: 'power3.out', onUpdate: mark.draw }, 0.15)
    .to(mark, { open: 1, duration: 2, ease: 'expo.inOut', onUpdate: mark.draw }, '-=0.45')
    .fromTo(imgs[0], { scale: 1.24 }, { scale: 1, duration: 3.6, ease: 'power2.inOut' }, 0.15)
    .add(() => {
      document.documentElement.classList.remove('intro');
      media.style.clipPath = '';
    }, 3.2);
  // Text is simply there the moment the logo has opened onto the photo.
  tl.to(scrim, { autoAlpha: 1, duration: 0.6, ease: 'power1.out' }, 2.1)
    .to(split.lines, { yPercent: 0, duration: 0.8, ease: 'power3.out', stagger: 0.06 }, 2.15)
    .to([aside, header], { autoAlpha: 1, duration: 0.7, ease: 'power1.out' }, 2.25)
    .add(() => {
      // Every 20 seconds the next photo slides in slowly from the side.
      const show = makeHeroSlide(imgs);
      setInterval(show, 20000);
    });

  gsap.to($('.hero__content', hero), {
    yPercent: -22,
    ease: 'none',
    scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true },
  });
  gsap.to(media, {
    yPercent: 14,
    ease: 'none',
    scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true },
  });
}

/* The logo's five bars, as a clip on the hero photo. rise grows the bars,
   open widens them until they cover the frame. */
function makeMark(media) {
  const bars = [
    [0.051, 0.545, 1],
    [0.23, 0.745, 1],
    [0.409, 0.945, 1],
    [0.588, 0.945, -1],
    [0.9485, 0.545, -1],
  ];
  const smooth = (a, b, x) => {
    const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
    return t * t * (3 - 2 * t);
  };
  const mix = (a, b, t) => a + (b - a) * t;
  const m = {
    rise: 0,
    open: 0,
    draw: () => {
      const r = media.getBoundingClientRect();
      const aspect = r.width / r.height || 1;
      const h0 = Math.min(0.5, (0.62 * aspect) / 1.113);
      const w0 = (h0 * 1.113) / aspect;
      const o = m.open;
      const sw = mix(w0, 1, o);
      const sh = mix(h0, 1, o);
      const ox = mix(0.5 - w0 / 2, 0, o);
      const oy = mix(0.48 - h0 / 2, 0, o);
      const hw = mix(0.051, 0.62, o);
      // One CSS polygon: each bar is traced up and back down, and the bars
      // are joined along their base line, which encloses no area.
      const pt = (x, y) => `${((ox + x * sw) * 100).toFixed(2)}% ${((1 - (oy + y * sh)) * 100).toFixed(2)}%`;
      const pts = [];
      bars.forEach(([c, h, dir], k) => {
        const rise = smooth(k * 0.1, k * 0.1 + 0.6, m.rise);
        const top = (x) => (h + Math.min(0.5, Math.max(-0.5, (x - c) / 0.102)) * 0.114 * dir) * rise + o * 2;
        const xs = [c - hw, c - 0.051, c + 0.051, c + hw];
        pts.push(pt(xs[0], 0));
        xs.forEach((x) => pts.push(pt(x, top(x))));
        pts.push(pt(xs[3], 0));
      });
      media.style.clipPath = `polygon(${pts.join(', ')})`;
    },
  };
  return m;
}

function makeHeroSlide(imgs) {
  let i = 0;
  let busy = false;
  return () => {
    if (busy || imgs.length < 2) return;
    busy = true;
    const cur = imgs[i];
    i = (i + 1) % imgs.length;
    const next = imgs[i];
    imgs.forEach((im) => (im.style.zIndex = im === cur ? 1 : 0));
    next.style.zIndex = 2;
    next.classList.add('is-active');
    gsap.fromTo(
      next,
      { clipPath: 'inset(0% 0% 0% 100%)', scale: 1.06 },
      {
        clipPath: 'inset(0% 0% 0% 0%)',
        scale: 1,
        duration: 5,
        ease: 'power2.inOut',
        onComplete: () => {
          cur.classList.remove('is-active');
          busy = false;
        },
      }
    );
    gsap.to(cur, { xPercent: -8, duration: 5, ease: 'power2.inOut', onComplete: () => gsap.set(cur, { xPercent: 0 }) });
  };
}

/* Frames: sliding-door reveal and parallax, in the shader where one exists */
function initFrames() {
  if (reduce) return;
  $$('.frame').forEach((frame) => {
    if (frame.closest('[data-stack], .hero, .close')) return;
    const img = $('img', frame);
    if (!img) return;
    const group = frame.closest('[data-reveal-group]');
    const trigger = group || frame;
    const delay = group ? $$('.frame', group).indexOf(frame) * 0.18 : 0;
    const start = group ? 'top 70%' : 'top 88%';

    if (stage && stageFull && img.hasAttribute('data-gl')) {
      const item = stage.addImage(img);
      ScrollTrigger.create({
        trigger,
        start,
        once: true,
        onEnter: () => gsap.to(item.u.uReveal, { value: 1, duration: 2.6, ease: 'power3.out', delay }),
      });
      return;
    }

    // Plain-image hover: the same slow, slight push-in the shader gives.
    if (finePointer) {
      const zone = frame.closest('a, figure') || frame;
      zone.addEventListener('pointerenter', () => gsap.to(img, { scale: 1.07, duration: 2.2, ease: 'power2.out' }));
      zone.addEventListener('pointerleave', () => gsap.to(img, { scale: 1.05, duration: 2.2, ease: 'power2.out' }));
    }

    gsap.fromTo(
      frame,
      // Starts half open, moves quickly, then eases gently to a stop.
      { clipPath: 'inset(0% 50% 0% 0%)' },
      { clipPath: DOOR_OPEN, duration: 2.6, ease: 'expo.out', delay, scrollTrigger: { trigger, start, once: true } }
    );
    gsap.fromTo(
      img,
      { scale: 1.1 },
      { scale: 1.05, duration: 3, ease: 'expo.out', delay, scrollTrigger: { trigger, start, once: true } }
    );
    if (!group) {
      gsap.fromTo(
        img,
        { yPercent: -1.5 },
        { yPercent: 1.5, ease: 'none', scrollTrigger: { trigger: frame, start: 'top bottom', end: 'bottom top', scrub: true } }
      );
    }
  });
}

/* Statement: the paragraph inks in as it is read */
function initStatement() {
  const text = $('[data-statement]');
  if (!text || reduce) return;
  document.fonts.ready.then(() => {
    const split = new SplitText(text, { type: 'words' });
    gsap.fromTo(
      split.words,
      { opacity: 0.16 },
      {
        opacity: 1,
        ease: 'none',
        stagger: 0.06,
        scrollTrigger: { trigger: text, start: 'top 82%', end: 'bottom 55%', scrub: true },
      }
    );
  });
}

/* Range: pinned, read sideways */
function initRange() {
  const section = $('[data-range]');
  if (!section || reduce) return;
  const track = $('.range__track', section);
  const mm = gsap.matchMedia();
  mm.add(WIDE, () => {
    const amount = () => Math.max(0, track.scrollWidth - document.documentElement.clientWidth);
    gsap.to(track, {
      x: () => -amount(),
      ease: 'none',
      scrollTrigger: {
        trigger: section,
        start: 'top top',
        end: () => `+=${amount() * 3}`,
        pin: true,
        scrub: 1.5,
        invalidateOnRefresh: true,
      },
    });
  });
}

/* What could you make room for: one line open at a time; the picture follows */
function initSpaces() {
  const items = $$('[data-space]');
  if (!items.length) return;
  const view = $('[data-stack="spaces"]');
  const show = view ? makeStack(view) : () => {};
  const setOpen = (item, open) => {
    item.classList.toggle('is-open', open);
    $('.spaces__toggle', item).setAttribute('aria-expanded', open ? 'true' : 'false');
    $('.spaces__panel', item).inert = !open;
  };
  items.forEach((item, i) => {
    $('.spaces__toggle', item).addEventListener('click', () => {
      const open = !item.classList.contains('is-open');
      items.forEach((other) => setOpen(other, other === item && open));
      if (open) show(i);
      setTimeout(() => ScrollTrigger.refresh(), 650);
    });
  });
}

/* Designed and engineered: chapters scroll past a held picture */
function initMade() {
  const view = $('[data-stack="made"]');
  if (!view) return;
  const show = makeStack(view);
  $$('[data-chapter]').forEach((chapter, i) => {
    ScrollTrigger.create({
      trigger: chapter,
      start: 'top 58%',
      end: 'bottom 58%',
      onToggle: (self) => self.isActive && show(i),
    });
  });
}

/* Steps: the line is drawn, the handle travels with it */
function initSteps() {
  const list = $('[data-steps]');
  if (!list || reduce) return;
  const line = $('.steps__line i', list);
  const handle = $('.steps__line b', list);
  const st = { trigger: list, start: 'top 82%', end: 'top 32%', scrub: true };
  gsap.fromTo(line, { scaleX: 0 }, { scaleX: 1, ease: 'none', scrollTrigger: st });
  gsap.fromTo(handle, { left: '0%', xPercent: 0 }, { left: '100%', xPercent: -100, ease: 'none', scrollTrigger: st });
}

/* Closing door: a doorway widens until the room fills the page */
function initClose() {
  const section = $('[data-close]');
  if (!section || reduce) return;
  const door = $('.close__door', section);
  const img = $('img', door);
  const mm = gsap.matchMedia();
  mm.add({ wide: WIDE, narrow: NARROW }, (ctx) => {
    const shut = ctx.conditions.wide ? 'inset(15% 9% 15% 63%)' : 'inset(60% 8% 6% 8%)';
    gsap
      .timeline({
        scrollTrigger: { trigger: section, start: 'top top', end: '+=120%', pin: true, scrub: true },
      })
      .fromTo(door, { clipPath: shut }, { clipPath: DOOR_OPEN, ease: 'power2.inOut', duration: 1 })
      .fromTo(img, { scale: 1.3 }, { scale: 1, ease: 'power2.inOut', duration: 1 }, 0);
  });
}

/* Guides: each opens in place, and a #slug link opens that guide */
function initGuides() {
  const guides = $$('[data-guide]');
  if (!guides.length) return;

  const setOpen = (guide, open) => {
    guide.classList.toggle('is-open', open);
    $('.guide__toggle', guide).setAttribute('aria-expanded', String(open));
    const label = $('[data-guide-state]', guide);
    if (label) label.textContent = open ? 'Close' : 'Read';
    // Pinned and scroll-linked sections below need the new page height.
    setTimeout(() => ScrollTrigger.refresh(), 850);
  };

  guides.forEach((guide) => {
    $('.guide__toggle', guide).addEventListener('click', () => setOpen(guide, !guide.classList.contains('is-open')));
  });

  const openFromHash = (smooth) => {
    const guide = location.hash && guides.find((g) => `#${g.id}` === location.hash);
    if (!guide) return;
    setOpen(guide, true);
    setTimeout(() => {
      if (lenis && smooth) lenis.scrollTo(guide, { offset: -90, duration: 1.2 });
      else guide.scrollIntoView({ block: 'start' });
    }, smooth ? 0 : 50);
  };
  openFromHash(false);
  window.addEventListener('hashchange', () => openFromHash(true));
}

/* In-page links glide with the same momentum */
function initAnchors() {
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href*="#"]');
    if (!a || !lenis) return;
    const url = new URL(a.href, location.href);
    if (url.pathname !== location.pathname || !url.hash) return;
    const target = document.getElementById(url.hash.slice(1));
    if (!target) return;
    e.preventDefault();
    lenis.scrollTo(target, { offset: -70, duration: 1.4 });
    history.replaceState(null, '', url.hash);
  });
}

async function init() {
  initHeader();
  stage = await initStage();
  initHero();
  initStatement();
  initRange();
  initFrames();
  initSpaces();
  initMade();
  initSteps();
  initClose();
  initGuides();
  initAnchors();

  if ($('[data-config]') || $('[data-enquiry]')) {
    const { initForms } = await import('./forms.js');
    initForms({ lenis, ScrollTrigger });
  }

  ScrollTrigger.sort();
  ScrollTrigger.refresh();
  document.fonts.ready.then(() => ScrollTrigger.refresh());
  window.addEventListener('load', () => ScrollTrigger.refresh());
}

init();
