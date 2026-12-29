(() => {
  const textSize = document.getElementById('text-size');
  const printButton = document.getElementById('print-page');
  const feedbackForm = document.getElementById('feedback-form');
  const confirmation = document.getElementById('survey-confirmation');

  textSize.addEventListener('click', () => {
    const large = document.body.classList.toggle('large-text');
    document.documentElement.style.fontSize = large ? '112.5%' : '';
    textSize.setAttribute('aria-pressed', String(large));
    textSize.setAttribute('aria-label', large ? 'Decrease text size' : 'Increase text size');
    textSize.textContent = large ? 'Text size: A-' : 'Text size: A+';
  });
  printButton.addEventListener('click', () => window.print());
  feedbackForm.addEventListener('submit', (event) => {
    event.preventDefault();
    confirmation.textContent = 'Thank you. This preview form is not connected to a storage endpoint, so your response was not saved.';
    feedbackForm.reset();
  });
})();
