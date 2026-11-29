/**
 * Motion language: a hero entrance and restrained scroll reveals.
 *
 * Markup hooks
 *   [data-hero]            hero container; its [data-hero-item] children enter staggered,
 *                          its [data-hero-image] photo settles from scale 1.025
 *   [data-reveal]          text block fading up once it enters the viewport
 *   [data-reveal-group]    container whose children reveal with a short stagger
 *   [data-reveal="image"]  photo box whose image fades in and settles from scale 1.025
 *
 * Without JavaScript, with reduced motion or if this script fails, nothing is
 * hidden: the inline head script only adds `html.motion` (which hides the
 * targets) when motion is allowed and removes it again after a timeout unless
 * this module reports `data-motion="ready"`.
 * Hover effects stay CSS transitions and are not touched here.
 */
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const TEXT = { y: 20, duration: 0.8, ease: 'power3.out' } as const;
const IMAGE = { scale: 1.025, duration: 1, ease: 'power2.out' } as const;
const STAGGER = 0.08;

const root = document.documentElement;

function revealText(targets: Element[]) {
  return gsap.fromTo(
    targets,
    { autoAlpha: 0, y: TEXT.y },
    {
      autoAlpha: 1,
      y: 0,
      duration: TEXT.duration,
      ease: TEXT.ease,
      stagger: STAGGER,
      overwrite: true,
      clearProps: 'transform',
    },
  );
}

function revealImages(boxes: Element[]) {
  const images = boxes.map((box) => box.querySelector('img')).filter((img) => img !== null);
  return gsap.fromTo(
    images,
    { autoAlpha: 0, scale: IMAGE.scale },
    {
      autoAlpha: 1,
      scale: 1,
      duration: IMAGE.duration,
      ease: IMAGE.ease,
      stagger: STAGGER,
      overwrite: true,
      clearProps: 'transform',
    },
  );
}

function heroEntrance() {
  const hero = document.querySelector('[data-hero]');
  if (!hero) return;
  const items = [...hero.querySelectorAll('[data-hero-item]')];
  const image = hero.querySelector('[data-hero-image] img');
  const timeline = gsap.timeline({ defaults: { ease: TEXT.ease } });
  // The hero photo stays visible (largest contentful paint) and only settles in scale.
  if (image) {
    timeline.fromTo(
      image,
      { scale: IMAGE.scale },
      { scale: 1, duration: 1, ease: IMAGE.ease, clearProps: 'transform' },
      0,
    );
  }
  timeline.fromTo(
    items,
    { autoAlpha: 0, y: TEXT.y },
    { autoAlpha: 1, y: 0, duration: 0.7, stagger: STAGGER, clearProps: 'transform' },
    0.1,
  );
}

/** Reveal line: an element counts as entered once its top passes 88% of the viewport height. */
const REVEAL_LINE = 0.88;

type Position = 'above' | 'visible' | 'below';

/** Where an element sits relative to the viewport when the page starts. */
function position(element: Element): Position {
  const box = element.getBoundingClientRect();
  if (box.bottom <= 0) return 'above';
  return box.top < window.innerHeight * REVEAL_LINE ? 'visible' : 'below';
}

/**
 * Elements above the viewport (page restored mid-scroll) are shown at once, elements in
 * view animate immediately, the rest reveal when scrolled into view. This keeps content
 * from staying hidden after reloads, anchor jumps and fast scrolling.
 */
function scrollReveals() {
  const start = `top ${REVEAL_LINE * 100}%`;
  const show = (targets: Element[]) => gsap.set(targets, { autoAlpha: 1 });

  const texts = [...document.querySelectorAll('[data-reveal]:not([data-reveal="image"])')];
  const images = [...document.querySelectorAll('[data-reveal="image"]')];
  const groups = [...document.querySelectorAll('[data-reveal-group]')];

  show(texts.filter((element) => position(element) === 'above'));
  show(
    images
      .flatMap((box) => [...box.querySelectorAll('img')])
      .filter((img) => position(img) === 'above'),
  );
  revealText(texts.filter((element) => position(element) === 'visible'));
  revealImages(images.filter((element) => position(element) === 'visible'));

  const pendingTexts = texts.filter((element) => position(element) === 'below');
  const pendingImages = images.filter((element) => position(element) === 'below');
  if (pendingTexts.length) {
    ScrollTrigger.batch(pendingTexts, { start, once: true, onEnter: (batch) => revealText(batch) });
  }
  if (pendingImages.length) {
    ScrollTrigger.batch(pendingImages, {
      start,
      once: true,
      onEnter: (batch) => revealImages(batch),
    });
  }

  for (const group of groups) {
    const items = [...group.children];
    const where = position(group);
    if (where === 'above') show(items);
    else if (where === 'visible') revealText(items);
    else
      ScrollTrigger.create({ trigger: group, start, once: true, onEnter: () => revealText(items) });
  }
}

if (root.classList.contains('motion')) {
  const media = gsap.matchMedia();
  media.add('(prefers-reduced-motion: no-preference)', () => {
    heroEntrance();
    scrollReveals();
  });
  // If reduced motion is switched on later, everything is shown immediately.
  media.add('(prefers-reduced-motion: reduce)', () => {
    root.classList.remove('motion');
  });
  root.dataset['motion'] = 'ready';
}
