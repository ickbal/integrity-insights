const menu = document.getElementById('site-menu');

menu?.addEventListener('click', (event) => {
  if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  const link = event.target.closest('a');
  if (!link || !link.getAttribute('href').startsWith('#')) return;
  const section = document.getElementById(link.hash.slice(1));
  if (!section) return;
  menu.hidePopover();
  section.focus({ preventScroll: true });
});
