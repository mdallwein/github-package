(() => {
  const welcomeContainer = document.getElementById('welcome-container');
  const sponsorContainer = document.getElementById('sponsor-container');

  async function fetchText(url) {
    const response = await fetch(url, { credentials: 'omit' });
    if (!response.ok) throw new Error(`Unable to load ${url}: ${response.status}`);
    return response.text();
  }

  async function loadWelcome() {
    if (!welcomeContainer) return;
    const url = welcomeContainer.dataset.welcomeUrl;
    if (!url) throw new Error('welcome-container is missing data-welcome-url');
    welcomeContainer.innerHTML = await fetchText(url);
    document.dispatchEvent(new CustomEvent('welcome-rendered'));
  }

  function resolveAsset(manifestUrl, path) {
    return new URL(path, manifestUrl).href;
  }

  function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, (character) => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    })[character]);
  }

  function safeUrl(value) {
    try {
      const url = new URL(value);
      return ['http:', 'https:'].includes(url.protocol) ? url.href : '';
    } catch {
      return '';
    }
  }

  function sponsorMarkup(sponsor, index, manifestUrl) {
    const graphic = resolveAsset(manifestUrl, sponsor.graphic);
    const destination = safeUrl(sponsor.url);
    const label = escapeHtml(sponsor.alt || sponsor.name);
    const name = escapeHtml(sponsor.name);
    return `<div class="ad-placeholder" aria-label="${label}">
      <button type="button" class="ad-preview-button" data-preview-src="${escapeHtml(graphic)}" data-preview-alt="${label}" aria-label="View ${label} full size">
        <img src="${escapeHtml(graphic)}" alt="${label}" loading="lazy" width="1100" height="1700">
        <span class="ad-name">${name}</span>
      </button>
      ${destination ? `<a class="ad-sponsor-link" href="${escapeHtml(destination)}">Visit sponsor</a>` : ''}
    </div>`;
  }

  async function loadSponsors() {
    if (!sponsorContainer) return;
    const manifestUrl = sponsorContainer.dataset.adManifestUrl;
    if (!manifestUrl) throw new Error('sponsor-container is missing data-ad-manifest-url');
    const response = await fetch(manifestUrl, { credentials: 'omit' });
    if (!response.ok) throw new Error(`Unable to load ${manifestUrl}: ${response.status}`);
    const manifest = await response.json();
    if (!Array.isArray(manifest.sponsors)) throw new Error('Sponsor manifest must contain a sponsors array');

    const slides = manifest.sponsors.map((sponsor, index) =>
      sponsorMarkup(sponsor, index, manifestUrl)
    ).join('');
    const list = manifest.sponsors.map((sponsor) => {
      const logo = resolveAsset(manifestUrl, sponsor.logo);
      const destination = safeUrl(sponsor.url);
      const label = escapeHtml(sponsor.alt || sponsor.name);
      const name = escapeHtml(sponsor.name);
      return `<li>
        <button type="button" class="all-sponsor-preview" data-preview-src="${escapeHtml(resolveAsset(manifestUrl, sponsor.graphic))}" data-preview-alt="${label}" aria-label="View ${label} full size">
          <img src="${escapeHtml(logo)}" alt="${label}" loading="lazy" width="240" height="90"><span>${name}</span>
        </button>
        ${destination ? `<a class="ad-sponsor-link" href="${escapeHtml(destination)}">Visit sponsor</a>` : ''}
      </li>`;
    }).join('');

    sponsorContainer.innerHTML = `
      <div class="ad-carousel" role="region" aria-label="Sponsor carousel" aria-roledescription="carousel">
        <div class="ad-grid" id="ad-grid" tabindex="0" aria-label="Sponsor carousel slides">${slides}</div>
        <div class="carousel-controls">
          <button class="carousel-button" id="ad-rotation" type="button" aria-label="Pause sponsor rotation" aria-pressed="false" title="Pause rotation">&#10074;&#10074;</button>
          <button class="carousel-button" id="ad-prev" type="button" aria-label="Previous sponsor">&lsaquo;</button>
          <span class="carousel-status" id="ad-status" aria-live="off">Sponsor 1 of ${manifest.sponsors.length}</span>
          <button class="carousel-button" id="ad-next" type="button" aria-label="Next sponsor">&rsaquo;</button>
        </div>
        <section id="all-sponsors" aria-labelledby="all-sponsors-title">
          <h3 id="all-sponsors-title">All Sponsors</h3>
          <ul class="all-sponsors">${list}</ul>
        </section>
        <dialog id="ad-preview-dialog" class="ad-preview-dialog" aria-label="Full-size advertisement preview">
          <button type="button" class="ad-preview-close" aria-label="Close full-size preview">&times;</button>
          <img id="ad-preview-image" src="" alt="">
        </dialog>
      </div>`;
    document.dispatchEvent(new CustomEvent('sponsors-rendered'));
  }

  Promise.all([loadWelcome(), loadSponsors()]).catch((error) => {
    const message = document.createElement('p');
    message.className = 'static-content-error';
    message.textContent = error.message;
    (sponsorContainer || welcomeContainer || document.body).prepend(message);
  });

  document.addEventListener('click', (event) => {
    const previewButton = event.target.closest('.ad-preview-button, .all-sponsor-preview');
    if (!previewButton) return;

    const dialog = document.getElementById('ad-preview-dialog');
    const image = document.getElementById('ad-preview-image');
    if (!dialog || !image) return;

    image.src = previewButton.dataset.previewSrc;
    image.alt = previewButton.dataset.previewAlt || '';
    dialog.showModal();
  });

  document.addEventListener('click', (event) => {
    const closeButton = event.target.closest('.ad-preview-close');
    if (!closeButton) return;
    const dialog = document.getElementById('ad-preview-dialog');
    if (dialog) dialog.close();
  });

  document.addEventListener('click', (event) => {
    const dialog = event.target.closest('#ad-preview-dialog');
    if (dialog && event.target === dialog) dialog.close();
  });
})();
