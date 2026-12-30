(() => {
  const textSize = document.getElementById('text-size');
  const printButton = document.getElementById('print-page');
  const feedbackForm = document.getElementById('feedback-form');
  const confirmation = document.getElementById('survey-confirmation');

  if (textSize) {
    textSize.addEventListener('click', () => {
      const large = document.body.classList.toggle('large-text');
      document.documentElement.style.fontSize = large ? '112.5%' : '';
      textSize.setAttribute('aria-pressed', String(large));
      textSize.setAttribute('aria-label', large ? 'Decrease text size' : 'Increase text size');
      textSize.textContent = large ? 'Text size: A-' : 'Text size: A+';
    });
  }
  if (printButton) printButton.addEventListener('click', () => window.print());
  if (feedbackForm && confirmation) {
    feedbackForm.addEventListener('submit', (event) => {
      event.preventDefault();
      confirmation.textContent = 'Thank you. This preview form is not connected to a storage endpoint, so your response was not saved.';
      feedbackForm.reset();
    });
  }

  function scrollToFragment(anchor, id) {
    const root = anchor.getRootNode();
    const target = typeof root.getElementById === 'function'
      ? root.getElementById(id)
      : root.querySelector(`[id="${id}"]`);
    if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    return Boolean(target);
  }

  window.addEventListener('click', (event) => {
    const anchor = event.composedPath().find((node) =>
      node && node.tagName === 'A' && node.getAttribute('href')?.startsWith('#')
    ) || event.target?.closest?.('a[href^="#"]');
    if (!anchor) return;

    const href = anchor.getAttribute('href');
    const id = href.slice(1);
    if (!id) return;

    event.preventDefault();
    event.stopImmediatePropagation();
    if (scrollToFragment(anchor, id)) return;

    const dynamicEvent = id === 'welcome'
      ? 'welcome-rendered'
      : id === 'all-sponsors'
        ? 'sponsors-rendered'
        : null;
    if (dynamicEvent) {
      document.addEventListener(dynamicEvent, () => scrollToFragment(anchor, id), { once: true });
    }
  }, true);
})();
