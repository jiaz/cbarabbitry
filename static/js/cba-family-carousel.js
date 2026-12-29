(() => {
  const carousel = document.querySelector('[data-family-carousel]');
  if (!carousel) return;

  const track = carousel.querySelector('.cba-family-track');
  const controls = carousel.querySelector('.cba-family-controls');
  const previous = carousel.querySelector('[data-family-prev]');
  const next = carousel.querySelector('[data-family-next]');
  const count = carousel.querySelector('.cba-family-count');
  const total = track.children.length;
  let current = -1;

  function sync() {
    const width = track.clientWidth;
    if (!width) return;
    const index = Math.max(0, Math.min(total - 1, Math.round(track.scrollLeft / width)));
    if (index === current) return;
    current = index;
    previous.setAttribute('aria-disabled', String(index === 0));
    next.setAttribute('aria-disabled', String(index === total - 1));
    count.textContent = `Photo ${index + 1} of ${total}`;
  }

  function show(index) {
    if (index < 0 || index >= total) return;
    track.scrollLeft = index * track.clientWidth;
    sync();
  }

  previous.addEventListener('click', () => show(current - 1));
  next.addEventListener('click', () => show(current + 1));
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
    show(index);
  });

  sync();
  controls.hidden = false;
})();
