(() => {
  const cover = document.querySelector('[data-zeus-cover]');
  const photo = cover?.querySelector('img');
  if (!photo) return;
  const start = () => cover.classList.add('lightning-ready');
  if (photo.complete && photo.naturalWidth) start();
  else photo.addEventListener('load', start, { once: true });
})();
