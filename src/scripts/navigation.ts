/**
 * Progressive enhancement for the mobile menu.
 * The menu is a native <details> disclosure and works without JavaScript;
 * this adds closing via Escape (returning focus to the toggle), via a click
 * outside the header and when the viewport grows to the desktop layout.
 */
const DESKTOP_QUERY = '(min-width: 1024px)';

export function enhanceMobileMenu(): void {
  const menu = document.querySelector<HTMLDetailsElement>('details[data-menu]');
  const toggle = menu?.querySelector('summary');
  if (!menu || !toggle) return;

  const close = (returnFocus: boolean) => {
    if (!menu.open) return;
    menu.open = false;
    if (returnFocus) toggle.focus();
  };

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') close(menu.contains(document.activeElement));
  });

  document.addEventListener('click', (event) => {
    const header = menu.closest('header');
    if (event.target instanceof Node && header && !header.contains(event.target)) close(false);
  });

  window.matchMedia(DESKTOP_QUERY).addEventListener('change', (event) => {
    if (event.matches) close(false);
  });
}
