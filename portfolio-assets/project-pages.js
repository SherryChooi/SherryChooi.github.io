(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const elements = [...document.querySelectorAll('.project-next')];
  if (!reduce.matches && 'IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => entries.forEach(({target,isIntersecting}) => {
      if (isIntersecting) { target.classList.remove('reveal-pending'); observer.unobserve(target); }
    }), {rootMargin:'0px 0px -12px 0px',threshold:0});
    elements.forEach(el => {
      if (el.getBoundingClientRect().top >= innerHeight) {el.classList.add('reveal-pending');observer.observe(el);}
      el.addEventListener('focusin',()=>{el.classList.remove('reveal-pending');observer.unobserve(el);});
    });
    reduce.addEventListener('change', e => {if(e.matches){observer.disconnect();elements.forEach(el=>el.classList.remove('reveal-pending'));}});
  }
  const dialog = document.querySelector('.media-lightbox');
  if (!dialog || typeof dialog.showModal !== 'function') return;
  const image = dialog.querySelector('.lightbox-image');
  const caption = dialog.querySelector('#lightbox-caption');
  const original = dialog.querySelector('.lightbox-original');
  let source;
  // All project thumbnails use the same in-page lightbox. Resource buttons
  // continue to navigate to their poster/video; Welding's photo button enlarges.
  document.querySelectorAll('.gallery-image, .project-summary-media, [data-lightbox-image]').forEach(link =>
    link.addEventListener('click', event => {
      if(event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      source=link;
      const media=link.dataset.lightboxImage || link.href;
      const alt=link.querySelector('img')?.alt || link.dataset.lightboxCaption || 'Enlarged project photo';
      image.src=media;
      image.alt=alt;
      caption.textContent=link.closest('figure')?.querySelector('figcaption')?.textContent || alt;
      original.href=media;
      if(!dialog.open) dialog.showModal();
    })
  );
  dialog.querySelector('.lightbox-close').addEventListener('click',()=>dialog.close());
  dialog.addEventListener('click', e=>{if(e.target===dialog) dialog.close();});
  dialog.addEventListener('close',()=>{image.removeAttribute('src');source?.focus();});
})();
