const image = document.querySelector('[data-reel-image]');
const caption = document.querySelector('[data-reel-caption]');
const full = document.querySelector('[data-reel-full]');
const entries = [...document.querySelectorAll('[data-reel-post]')];
function select(link) {
  const thumb = link.querySelector('img');
  image.src = thumb.src;
  image.alt = thumb.alt;
  image.width = thumb.width;
  image.height = thumb.height;
  full.href = link.href;
  caption.textContent = `Post ${link.dataset.reelPost} of ${entries.length}`;
  for (const item of entries) {
    if (item === link) item.setAttribute('aria-current', 'true');
    else item.removeAttribute('aria-current');
  }
}
for (const link of entries) link.addEventListener('click', (event) => {
  if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  select(link);
});
function selectFromHash() {
  const match = entries.find((item) => '#' + item.closest('li').id === location.hash);
  if (match) select(match);
}
window.addEventListener('hashchange', selectFromHash);
selectFromHash();
