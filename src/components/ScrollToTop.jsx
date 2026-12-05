import { useLayoutEffect } from 'react';
import { useLocation } from 'react-router-dom';

export function ScrollToTop() {
  const { pathname, hash } = useLocation();
  useLayoutEffect(() => {
    const archive = pathname.replace(/\/$/, '') === '/design';
    window.history.scrollRestoration = archive ? 'auto' : 'manual';
    document.documentElement.toggleAttribute('data-archive', archive);
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute(
        'content',
        getComputedStyle(document.documentElement).getPropertyValue('--surface').trim()
      );
    document.title = archive ? 'Design archive | Matthew Tran' : 'Matthew Tran';
    if (!archive) return;
    const target = hash && document.getElementById(hash.slice(1));
    if (!target) {
      window.scrollTo({ top: 0, behavior: 'instant' });
      return;
    }
    const align = () => target.scrollIntoView({ block: 'start', behavior: 'instant' });
    align();
    // Correct a font-swap reflow only while the visitor is still at the anchor.
    const y = window.scrollY;
    let current = true;
    document.fonts.ready.then(() => {
      if (current && window.location.hash === hash && Math.abs(window.scrollY - y) < 2) align();
    });
    return () => {
      current = false;
    };
  }, [pathname, hash]);
  return null;
}
