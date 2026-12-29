function initSponsorCarousel() {
  const grid = document.getElementById('ad-grid');
  const cards = Array.from(grid.querySelectorAll('.ad-placeholder'));
  const carousel = document.querySelector('.ad-carousel');
  const previous = document.getElementById('ad-prev');
  const next = document.getElementById('ad-next');
  const rotation = document.getElementById('ad-rotation');
  const status = document.getElementById('ad-status');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const intervalMilliseconds = 8000;
  let timer = null;
  let rotating = !reducedMotion.matches;
  let pausedByUser = false;
  let visible = false;

  function setRotationControl(isRotating) {
    rotating = isRotating;
    rotation.setAttribute('aria-pressed', String(!isRotating));
    rotation.setAttribute('aria-label', isRotating ? 'Pause sponsor rotation' : 'Start sponsor rotation');
    rotation.title = isRotating ? 'Pause rotation' : 'Start rotation';
    rotation.textContent = isRotating ? '\u2016' : '\u25B6';
  }

  function stopTimer() {
    if (timer !== null) {
      window.clearInterval(timer);
      timer = null;
    }
  }

  function startTimer() {
    stopTimer();
    if (!rotating || !visible || pausedByUser || reducedMotion.matches || document.hidden) return;
    timer = window.setInterval(() => {
      if (currentIndex() >= cards.length - 1) {
        stopTimer();
        setRotationControl(false);
        return;
      }
      move(1);
    }, intervalMilliseconds);
  }

  function currentIndex() {
    const gridLeft = grid.getBoundingClientRect().left;
    return cards.reduce((closest, card, index) => {
      const distance = Math.abs(card.getBoundingClientRect().left - gridLeft);
      return distance < closest.distance ? { index, distance } : closest;
    }, { index: 0, distance: Infinity }).index;
  }

  function updateStatus(announce = false) {
    status.setAttribute('aria-live', announce ? 'polite' : 'off');
    status.textContent = `Sponsor ${currentIndex() + 1} of ${cards.length}`;
    previous.disabled = currentIndex() === 0;
    next.disabled = currentIndex() >= cards.length - 1;
  }

  function move(direction, announce = false) {
    let index = currentIndex() + direction;
    index = Math.max(0, Math.min(cards.length - 1, index));
    cards[index].scrollIntoView({
      behavior: reducedMotion.matches ? 'auto' : 'smooth',
      block: 'nearest',
      inline: 'start'
    });
    window.setTimeout(() => updateStatus(announce), reducedMotion.matches ? 0 : 500);
  }

  function pauseForInteraction() {
    stopTimer();
  }

  previous.addEventListener('click', () => {
    pausedByUser = true;
    setRotationControl(false);
    pauseForInteraction();
    move(-1, true);
  });
  next.addEventListener('click', () => {
    pausedByUser = true;
    setRotationControl(false);
    pauseForInteraction();
    move(1, true);
  });
  rotation.addEventListener('click', () => {
    if (rotating) {
      pausedByUser = true;
      setRotationControl(false);
      pauseForInteraction();
    } else {
      pausedByUser = false;
      if (currentIndex() >= cards.length - 1) {
        cards[0].scrollIntoView({ behavior: reducedMotion.matches ? 'auto' : 'smooth', block: 'nearest', inline: 'start' });
      }
      setRotationControl(true);
      startTimer();
    }
  });
  grid.addEventListener('scroll', () => requestAnimationFrame(updateStatus), { passive: true });
  grid.addEventListener('pointerdown', () => {
    pausedByUser = true;
    setRotationControl(false);
    pauseForInteraction();
  });
  carousel.addEventListener('mouseenter', pauseForInteraction);
  carousel.addEventListener('mouseleave', startTimer);
  carousel.addEventListener('focusin', () => {
    pausedByUser = true;
    setRotationControl(false);
    pauseForInteraction();
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) pauseForInteraction();
    else startTimer();
  });
  grid.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowLeft') {
      event.preventDefault();
      pausedByUser = true;
      setRotationControl(false);
      move(-1, true);
    } else if (event.key === 'ArrowRight') {
      event.preventDefault();
      pausedByUser = true;
      setRotationControl(false);
      move(1, true);
    }
  });
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) startTimer();
      else pauseForInteraction();
    }, { threshold: 0.35 });
    observer.observe(carousel);
  } else {
    visible = true;
  }
  setRotationControl(rotating);
  startTimer();
  updateStatus();
}
document.addEventListener('sponsors-rendered', initSponsorCarousel);
if (document.getElementById('ad-grid')) initSponsorCarousel();
