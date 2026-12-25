'use client';

import { useEffect } from 'react';

// Observe individual cards so tall mobile sections never have to fit on screen.
const targets = [
  '.band .frame > .eyebrow', '.band .frame > h2', '.work > .project',
  '.bio > div:first-child > *', '.profile-tools > .console', '.numbers > div',
  '.record > *', '#skills .frame > .choices', '.logos > li', '#skills .frame > h3',
  '#skills .tags > span', '#github .frame > .flex', '#github .calendar',
  '#github .frame > h3', '.repos > a', '.contact-info > *', '.contact-panel',
  '.footer-links > div', '.footer-links + div',
].join(',');

export function SectionReveal() {
  useEffect(() => {
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    if (!window.IntersectionObserver || !Element.prototype.animate) return;

    const seen = new WeakSet<Element>();
    const active = new Map<Element, Animation>();
    const observer = new IntersectionObserver(entries => {
      let index = 0;
      const count = entries.filter(entry => entry.isIntersecting).length;
      const interval = Math.min(85, 440 / Math.max(1, count - 1));
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        const element = entry.target;
        observer.unobserve(element);
        if (motion.matches || element.matches(':focus-within') || entry.boundingClientRect.bottom < 0) continue;

        // Stagger simultaneous arrivals, with a short cap for navigation jumps.
        const delay = index++ * interval;
        const animation = element.animate([
          { opacity: 0, translate: '0 22px' },
          { opacity: 1, translate: '0 0' }
        ], { duration: 620, delay, easing: 'cubic-bezier(.2,.72,.25,1)', fill: 'backwards' });
        active.set(element, animation);
        animation.onfinish = animation.oncancel = () => active.delete(element);
      }
    });

    function register(root: Element) {
      if (seen.has(root)) return;
      seen.add(root);
      observer.observe(root);
    }
    document.querySelectorAll(targets).forEach(register);

    // GitHub data arrives asynchronously and skill filters replace their cards.
    const changes = new MutationObserver(records => {
      for (const record of records) record.addedNodes.forEach(node => {
        if (!(node instanceof Element)) return;
        if (node.matches(targets)) register(node);
        node.querySelectorAll(targets).forEach(register);
      });
    });
    document.querySelectorAll('#github .frame, #skills .logos').forEach(root =>
      changes.observe(root, { childList: true, subtree: true }));

    function cancelAll() {
      active.forEach(animation => animation.cancel());
      active.clear();
    }
    function revealFocus(event: FocusEvent) {
      if (!(event.target instanceof Element)) return;
      const target = event.target.closest(targets);
      if (target) {
        observer.unobserve(target);
        active.get(target)?.cancel();
      }
    }
    document.addEventListener('focusin', revealFocus);
    motion.addEventListener('change', cancelAll);
    return () => {
      observer.disconnect();
      changes.disconnect();
      document.removeEventListener('focusin', revealFocus);
      motion.removeEventListener('change', cancelAll);
      cancelAll();
    };
  }, []);

  return null;
}
