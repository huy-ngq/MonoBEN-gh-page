(() => {
  const triggers = Array.from(document.querySelectorAll('[data-image-src]'));
  if (!triggers.length) return;

  const viewer = document.createElement('dialog');
  viewer.id = 'image-viewer';
  viewer.className = 'image-viewer';
  viewer.setAttribute('aria-label', 'Full-screen image viewer');
  viewer.innerHTML = `
    <div class="viewer-toolbar">
      <span class="viewer-count" aria-live="polite"></span>
      <button type="button" class="viewer-close" aria-label="Close image viewer" autofocus>&times;</button>
    </div>
    <div class="viewer-stage"><img class="viewer-image" alt=""></div>
    <div class="viewer-controls">
      <button type="button" class="viewer-previous" aria-label="Previous image">&#8249;</button>
      <p class="viewer-caption" aria-live="polite"></p>
      <button type="button" class="viewer-next" aria-label="Next image">&#8250;</button>
    </div>`;
  document.body.append(viewer);

  const picture = viewer.querySelector('.viewer-image');
  const caption = viewer.querySelector('.viewer-caption');
  const count = viewer.querySelector('.viewer-count');
  let current = 0;
  let opener;
  let previousOverflow = '';

  function show(index) {
    current = (index + triggers.length) % triggers.length;
    const trigger = triggers[current];
    picture.src = trigger.dataset.imageSrc;
    picture.alt = trigger.querySelector('img').alt;
    caption.textContent = trigger.dataset.imageCaption;
    count.textContent = `${current + 1} / ${triggers.length}`;
  }

  triggers.forEach((trigger, index) => {
    trigger.addEventListener('click', () => {
      opener = trigger;
      previousOverflow = document.body.style.overflow;
      show(index);
      viewer.showModal();
      document.body.style.overflow = 'hidden';
    });
  });

  viewer.querySelector('.viewer-close').addEventListener('click', () => viewer.close());
  viewer.querySelector('.viewer-previous').addEventListener('click', () => show(current - 1));
  viewer.querySelector('.viewer-next').addEventListener('click', () => show(current + 1));
  viewer.addEventListener('keydown', event => {
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      show(current + (event.key === 'ArrowRight' ? 1 : -1));
    }
  });
  viewer.addEventListener('click', event => {
    if (event.target === viewer || event.target.classList.contains('viewer-stage')) viewer.close();
  });
  viewer.addEventListener('close', () => {
    document.body.style.overflow = previousOverflow;
    picture.removeAttribute('src');
    if (opener?.isConnected) opener.focus({ preventScroll: true });
  });
})();
