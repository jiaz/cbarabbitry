(() => {
  const carousel = document.querySelector('[data-family-carousel]');
  if (!carousel) return;

  const track = carousel.querySelector('.cba-family-track');
  const stage = carousel.querySelector('.cba-family-stage');
  const arrows = carousel.querySelector('[data-family-arrows]');
  const dots = carousel.querySelectorAll('[data-family-dot]');
  const controls = carousel.querySelector('.cba-family-controls');
  const previous = carousel.querySelector('[data-family-prev]');
  const next = carousel.querySelector('[data-family-next]');
  const count = carousel.querySelector('.cba-family-count');
  const total = track.children.length;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const delay = 2000;
  let current = -1;
  let stopped = false;
  let inView = !('IntersectionObserver' in window);
  let hovering = carousel.matches(':hover');
  let focused = carousel.contains(document.activeElement);
  let pointer = null;
  let timer;
  // Observe only the visible slide so the other slides cannot set the track height.
  const observer = 'ResizeObserver' in window ? new ResizeObserver(resizeTrack) : null;

  function resizeTrack() {
    if (current < 0) return;
    const slide = track.children[current];
    const { height: slideHeight, width: slideWidth } = slide.getBoundingClientRect();
    const photoWidth = slide.firstElementChild.getBoundingClientRect().width;
    const scrollbarHeight = track.offsetHeight - track.clientHeight;
    track.style.height = `${Math.ceil(slideHeight + scrollbarHeight)}px`;
    stage.style.setProperty('--family-photo-inset', `${Math.max(0, (slideWidth - photoWidth) / 2)}px`);
  }

  function sync() {
    const width = track.clientWidth;
    if (!width) return;
    const index = Math.max(0, Math.min(total - 1, Math.round(track.scrollLeft / width)));
    if (index === current) return;
    if (current >= 0) {
      dots[current].classList.remove('active');
      dots[current].removeAttribute('aria-current');
    }
    current = index;
    dots[current].classList.add('active');
    dots[current].setAttribute('aria-current', 'true');
    if (observer) {
      observer.disconnect();
      observer.observe(track.children[current]);
    }
    resizeTrack();
    count.textContent = `Photo ${index + 1} of ${total}`;
  }

  function show(index, animate = false) {
    if (index < 0 || index >= total) return;
    track.scrollTo({ left: index * track.clientWidth, behavior: animate ? 'smooth' : 'instant' });
    if (!animate) sync();
  }

  function schedule() {
    window.clearTimeout(timer);
    const running = !stopped && !reducedMotion.matches && inView && !hovering && !focused && pointer === null && !document.hidden;
    count.setAttribute('aria-live', running ? 'off' : 'polite');
    if (!running) return;

    timer = window.setTimeout(() => {
      sync();
      const index = (current + 1) % total;
      show(index, index !== 0 && !reducedMotion.matches);
      schedule();
    }, delay);
  }

  function navigate(index) {
    show(index);
    schedule();
  }

  previous.addEventListener('click', () => navigate((current + total - 1) % total));
  next.addEventListener('click', () => navigate((current + 1) % total));
  dots.forEach((dot, index) => dot.addEventListener('click', () => navigate(index)));
  carousel.addEventListener('focusin', () => {
    focused = true;
    schedule();
  });
  carousel.addEventListener('focusout', (event) => {
    focused = carousel.contains(event.relatedTarget);
    schedule();
  });
  carousel.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape') return;
    stopped = true;
    schedule();
  });
  carousel.addEventListener('pointerenter', (event) => {
    if (event.pointerType !== 'mouse') return;
    hovering = true;
    schedule();
  });
  carousel.addEventListener('pointerleave', (event) => {
    if (event.pointerType !== 'mouse') return;
    hovering = false;
    schedule();
  });
  track.addEventListener('pointerdown', (event) => {
    if (!event.isPrimary) return;
    pointer = event.pointerId;
    schedule();
  });
  function releasePointer(event) {
    if (event.pointerId !== pointer) return;
    pointer = null;
    schedule();
  }
  window.addEventListener('pointerup', releasePointer);
  window.addEventListener('pointercancel', releasePointer);
  track.addEventListener('wheel', (event) => {
    if (event.deltaX || event.shiftKey) schedule();
  }, { passive: true });
  track.addEventListener('scroll', sync, { passive: true });
  track.addEventListener('keydown', (event) => {
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    const index = {
      ArrowLeft: current - 1,
      ArrowRight: current + 1,
      Home: 0,
      End: total - 1,
    }[event.key];
    if (typeof index !== 'number') return;
    event.preventDefault();
    navigate(index);
  });
  document.addEventListener('visibilitychange', schedule);
  reducedMotion.addEventListener('change', schedule);
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      schedule();
    }).observe(track);
  }
  if (!observer) window.addEventListener('resize', resizeTrack);

  sync();
  schedule();
  arrows.hidden = false;
  controls.hidden = false;
})();
