(() => {
  const toggle = document.querySelector('.menu-toggle');
  const nav = document.querySelector('#main-nav');
  const narrow = matchMedia('(max-width: 1050px)');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let closeTimer;
  nav.classList.add('js-menu');

  function sync() {
    clearTimeout(closeTimer);
    const mobile = narrow.matches;
    toggle.hidden = !mobile;
    toggle.setAttribute('aria-expanded', 'false');
    nav.classList.toggle('is-open', !mobile);
    nav.hidden = mobile;
    nav.inert = mobile;
  }
  function setMenu(open) {
    clearTimeout(closeTimer);
    toggle.setAttribute('aria-expanded', String(open));
    nav.inert = !open;
    if (open) {
      nav.hidden = false;
      // Let the collapsed layout render before expanding.
      void nav.offsetHeight;
      nav.classList.add('is-open');
    } else {
      nav.classList.remove('is-open');
      if (reduced.matches) nav.hidden = true;
      else closeTimer = setTimeout(() => {
        if (narrow.matches && toggle.getAttribute('aria-expanded') === 'false') nav.hidden = true;
      }, 300);
    }
  }
  sync();
  narrow.addEventListener('change', sync);
  toggle.addEventListener('click', () => setMenu(toggle.getAttribute('aria-expanded') !== 'true'));
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && narrow.matches && toggle.getAttribute('aria-expanded') === 'true') {
      setMenu(false); toggle.focus();
    }
  });

  // Only below-the-fold content is queued. Without JS or with reduced motion, all content is visible.
  const revealItems = [...document.querySelectorAll('.philosophy, .featured h2, .bio')];
  let observer;
  function clearReveal() {
    observer?.disconnect();
    revealItems.forEach(el => el.classList.remove('reveal-pending'));
  }
  if (!reduced.matches && 'IntersectionObserver' in window) {
    observer = new IntersectionObserver(entries => {
      entries.forEach(({target, isIntersecting}) => {
        if (isIntersecting) {
          target.classList.remove('reveal-pending');
          observer.unobserve(target);
        }
      });
    }, {threshold: 0, rootMargin: '0px 0px -24px 0px'});
    revealItems.forEach(el => {
      if (el.getBoundingClientRect().top >= innerHeight) {
        el.classList.add('reveal-pending');
        observer.observe(el);
      }
      el.addEventListener('focusin', () => {
        el.classList.remove('reveal-pending');
        observer.unobserve(el);
      });
    });
  }
  reduced.addEventListener('change', e => { if (e.matches) clearReveal(); });

  // Every new footer contact hover replays one gentle wiggle, even when
  // moving directly from one contact link to another.
  const hoverPointer = matchMedia('(hover: hover) and (pointer: fine)');
  document.querySelectorAll('.site-footer').forEach(footer => {
    const flower = footer.querySelector('.footer-flower');
    if (!flower) return;
    const drawing = flower.querySelector('img');
    function wiggle(event) {
      if (reduced.matches || !hoverPointer.matches || event.pointerType === 'touch') return;
      flower.classList.remove('is-wiggling');
      void drawing.offsetWidth;
      flower.classList.add('is-wiggling');
    }
    [flower, ...footer.querySelectorAll('.contact-links a')].forEach(target => {
      target.addEventListener('pointerenter', wiggle);
    });
    drawing.addEventListener('animationend', event => {
      if (event.animationName === 'flower-wiggle') flower.classList.remove('is-wiggling');
    });
    reduced.addEventListener('change', () => flower.classList.remove('is-wiggling'));
  });

  // A short press response before normal same-tab navigation; keyboard, modified
  // clicks, and the browser's new-tab/context-menu behaviors remain native.
  let navigating = false;
  document.querySelectorAll('.project-link').forEach(link => {
    link.addEventListener('click', e => {
      if (reduced.matches || e.defaultPrevented || e.detail === 0 || e.button !== 0 ||
          e.metaKey || e.ctrlKey || e.shiftKey || e.altKey ||
          (link.target && link.target !== '_self')) return;
      e.preventDefault();
      if (navigating) return;
      navigating = true;
      link.classList.add('is-pressed');
      setTimeout(() => location.assign(link.href), 145);
    });
  });
  window.addEventListener('pageshow', () => {
    navigating = false;
    document.querySelectorAll('.is-pressed').forEach(el => el.classList.remove('is-pressed'));
  });
})();
