(() => {
  // The page is fully visible if JavaScript or intersection observation is unavailable.
  if (!('IntersectionObserver' in window)) return;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  if(reduced.matches) return;
  // Animate image frames rather than the individual mascot poses.
  const selector='.hero-photo, .project-cover, .portrait-circle, .about-flower, .gallery-figure, .project-summary-media, .video-figure, .footer-flower';
  const frames=[...document.querySelectorAll(selector)];
  const gridSelector='.gallery-grid, .project-grid, .project-summary-grid';
  const stagger=90;
  const pending=frame=>frame.classList.contains('image-entrance-pending');
  const clean=frame=>{
    frame.classList.remove('image-entrance-pending','image-entrance-active','image-entrance-right','image-entrance-down');
    frame.style.removeProperty('--image-enter-delay');
  };
  const position=frame=>{
    // Layout offsets are unaffected by the initial translate of the animation.
    let x=0,y=0;
    for(let el=frame;el;el=el.offsetParent){x+=el.offsetLeft;y+=el.offsetTop;}
    return {x,y};
  };
  const configure=(frame,direction,delay)=>{
    if(!pending(frame)) return;
    frame.classList.remove('image-entrance-right','image-entrance-down');
    frame.classList.add(direction);
    frame.style.setProperty('--image-enter-delay',delay+'ms');
  };
  const configureRows=()=>{
    const grids=new Map();
    const rowFor=new Map();
    frames.forEach(frame=>{
      // Single images and images inside unopened disclosures default to top-to-bottom.
      configure(frame,'image-entrance-down',0);
      const grid=frame.closest(gridSelector);
      if(!grid || frame.closest('details:not([open])') || !frame.getClientRects().length) return;
      let item=frame;
      while(item.parentElement!==grid && item.parentElement) item=item.parentElement;
      if(item.parentElement!==grid) return;
      if(!grids.has(grid)) grids.set(grid,[]);
      grids.get(grid).push({frame,...position(item)});
    });
    grids.forEach(items=>{
      const rows=[];
      // Sort by actual responsive grid position, not document-wide image index.
      items.sort((a,b)=>a.y-b.y || a.x-b.x);
      items.forEach(item=>{
        let row=rows.find(candidate=>Math.abs(candidate.y-item.y)<=4);
        if(!row){row={y:item.y,items:[]};rows.push(row);}
        row.items.push(item);
      });
      rows.forEach(row=>{
        const members=row.items.sort((a,b)=>a.x-b.x).map(item=>item.frame);
        if(members.length<2) return;
        members.forEach((frame,index)=>{
          configure(frame,'image-entrance-right',index*stagger);
          rowFor.set(frame,members);
        });
      });
    });
    return rowFor;
  };
  let observer;
  const reveal=(frame,immediate=false)=>{
    if(!pending(frame)) return;
    observer?.unobserve(frame);
    frame.classList.remove('image-entrance-pending');
    if(immediate || reduced.matches){clean(frame);return;}
    frame.classList.add('image-entrance-active');
  };
  observer=new IntersectionObserver(entries=>{
    const rowFor=configureRows();
    entries.forEach(({target,isIntersecting})=>{
      // Figures inside closed technical disclosures stay queued until opened.
      // Reveal a visible row as one sequence, even if IO reports its images out of order.
      if(isIntersecting && pending(target) && !target.closest('details:not([open])')){
        (rowFor.get(target)||[target]).forEach(frame=>reveal(frame));
      }
    });
  },{threshold:0.01,rootMargin:'0px 0px -8px 0px'});
  frames.forEach(frame=>{
    frame.classList.add('image-entrance-pending');
    frame.addEventListener('focusin',()=>reveal(frame,true));
    frame.addEventListener('animationend',event=>{
      if(event.target===frame && event.animationName==='portfolio-image-enter') clean(frame);
    });
  });
  configureRows();
  frames.forEach(frame=>observer.observe(frame));
  let resizeRequest=0;
  const onResize=()=>{
    cancelAnimationFrame(resizeRequest);
    resizeRequest=requestAnimationFrame(configureRows);
  };
  window.addEventListener('resize',onResize,{passive:true});
  reduced.addEventListener('change',event=>{
    if(event.matches){
      observer.disconnect();
      window.removeEventListener('resize',onResize);
      cancelAnimationFrame(resizeRequest);
      frames.forEach(clean);
    }
  });
})();
