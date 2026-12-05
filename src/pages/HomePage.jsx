import { useCallback, useLayoutEffect, useRef, useState } from 'react';
import { chapters, ChapterContent } from '../features/ShoreChapters';
import { ShoreMast, ShoreNav, useShoreMotion } from '../components/ShoreControls';
import { ShoreScene } from '../components/ShoreScene';
import './shoreline.css';

const last = chapters.length - 1;
const passageDuration = 900;
const nearest = (i) => Math.max(0, Math.min(last, i));
const fromUrl = () =>
  Math.max(
    0,
    chapters.findIndex(
      (c) =>
        window.location.hash === '#' + c.id || window.location.hash.startsWith('#' + c.id + '-')
    )
  );
const address = (i) =>
  i ? '#' + chapters[i].id : window.location.pathname + window.location.search;

export function HomePage() {
  const stage = useRef(null),
    track = useRef(null),
    position = useRef(0),
    chapterPosition = useRef(0),
    stops = useRef(chapters.map(() => 0)),
    passage = useRef(null),
    passageFrame = useRef(0),
    drag = useRef(null),
    current = useRef(fromUrl());
  const [active, setActive] = useState(fromUrl);
  const [paused, toggleMotion] = useShoreMotion();
  const motionPaused = useRef(paused);
  // A record occupies a small stretch of its chapter's shoreline. Interpolate
  // neighbouring stops as the page scrolls so the camera can always carry on.
  const paintShore = useCallback(() => {
    const place = chapterPosition.current;
    const left = Math.floor(place);
    const fraction = place - left;
    const a = stops.current[left];
    const b = stops.current[Math.min(last, left + 1)];
    position.current = (place + a + (b - a) * fraction) / last;
    stage.current?.style.setProperty('--journey', position.current);
  }, []);
  const selectEntry = useCallback(
    (id, fraction, animate) => {
      const index = chapters.findIndex((chapter) => chapter.id === id);
      const target = fraction * 0.45;
      if (passage.current && (animate || passage.current.index === index)) {
        const old = passage.current;
        if (old.index !== index) stops.current[old.index] = old.target;
        cancelAnimationFrame(passageFrame.current);
        passage.current = null;
      }
      if (!animate || motionPaused.current) {
        stops.current[index] = target;
        paintShore();
        return;
      }
      const from = stops.current[index];
      const start = performance.now();
      passage.current = { index, target };
      function advance(now) {
        const t = Math.min(1, (now - start) / passageDuration);
        stops.current[index] = from + (target - from) * (t * t * (3 - 2 * t));
        paintShore();
        if (t < 1) passageFrame.current = requestAnimationFrame(advance);
        else passage.current = null;
      }
      passageFrame.current = requestAnimationFrame(advance);
    },
    [paintShore]
  );

  useLayoutEffect(() => {
    motionPaused.current = paused;
    if (paused && passage.current) {
      const { index, target } = passage.current;
      stops.current[index] = target;
      passage.current = null;
      paintShore();
    }
    return () => cancelAnimationFrame(passageFrame.current);
  }, [paused, paintShore]);
  const goTo = useCallback((index, instant = false) => {
    const i = nearest(index);
    if (!instant && fromUrl() !== i) window.history.pushState(window.history.state, '', address(i));
    const section = track.current.children[i];
    if (!instant) section.focus({ preventScroll: true });
    section.scrollIntoView({
      block: 'start',
      behavior:
        instant || window.matchMedia('(prefers-reduced-motion: reduce)').matches
          ? 'instant'
          : 'smooth',
    });
  }, []);

  useLayoutEffect(() => {
    document.documentElement.classList.add('shore-route');
    const startup = new AbortController();
    let settleFrame = 0;
    const sections = [...track.current.children];
    let offsets = [],
      frame = 0,
      timer = 0;
    function paint() {
      frame = 0;
      const y = window.scrollY;
      let left = 0;
      while (left < last && offsets[left + 1] <= y) left++;
      const fraction =
        left === last
          ? 0
          : Math.max(0, Math.min(1, (y - offsets[left]) / (offsets[left + 1] - offsets[left])));
      const i = nearest(left + Math.round(fraction));
      current.current = i;
      setActive(i);
      chapterPosition.current = left + fraction;
      paintShore();
    }
    function measure() {
      offsets = sections.map((s) => s.getBoundingClientRect().top + window.scrollY);
      paint();
    }
    function scroll() {
      if (!frame) frame = requestAnimationFrame(paint);
      clearTimeout(timer);
      timer = setTimeout(() => {
        // A visit to the bare homepage should remain an Arrival link after scrolling.
        if (startup.signal.aborted && window.location.hash && fromUrl() !== current.current)
          window.history.replaceState(window.history.state, '', address(current.current));
      }, 180);
    }
    const restore = () => {
      clearTimeout(timer);
      goTo(fromUrl(), true);
      paint();
    };
    measure();
    restore();
    // Let the browser finish its initial history/fragment positioning before enabling snap.
    // A visitor who starts navigating during load always owns the scroll position.
    function enableSnap() {
      cancelAnimationFrame(settleFrame);
      startup.abort();
      document.documentElement.classList.add('shore-snap');
    }
    function settle() {
      settleFrame = requestAnimationFrame(() => {
        restore();
        enableSnap();
      });
    }
    for (const type of ['pointerdown', 'wheel', 'keydown', 'click', 'popstate']) {
      window.addEventListener(type, enableSnap, {
        capture: true,
        passive: true,
        signal: startup.signal,
      });
    }
    if (document.readyState === 'complete') settle();
    else window.addEventListener('pageshow', settle, { once: true, signal: startup.signal });
    const observer = new ResizeObserver(measure);
    sections.forEach((s) => observer.observe(s));
    window.addEventListener('scroll', scroll, { passive: true });
    window.addEventListener('popstate', restore);
    function key(e) {
      if (
        document.querySelector('dialog[open]') ||
        e.altKey ||
        e.ctrlKey ||
        e.metaKey ||
        e.shiftKey ||
        e.target.closest?.('input,textarea,select')
      )
        return;
      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
        e.preventDefault();
        goTo(current.current + (e.key === 'ArrowRight' ? 1 : -1));
      }
    }
    let wheelTotal = 0,
      horizontalLock = false,
      wheelTimer = 0;
    function sideWheel(e) {
      if (
        e.ctrlKey ||
        Math.abs(e.deltaX) <= Math.abs(e.deltaY) ||
        document.querySelector('dialog[open]')
      )
        return;
      e.preventDefault();
      clearTimeout(wheelTimer);
      wheelTimer = setTimeout(() => {
        horizontalLock = false;
        wheelTotal = 0;
      }, 160);
      if (horizontalLock) return;
      wheelTotal += e.deltaX * (e.deltaMode === 1 ? 16 : 1);
      if (Math.abs(wheelTotal) > 25) {
        horizontalLock = true;
        goTo(current.current + Math.sign(wheelTotal));
      }
    }
    window.addEventListener('keydown', key);
    window.addEventListener('wheel', sideWheel, { passive: false });
    return () => {
      startup.abort();
      cancelAnimationFrame(settleFrame);
      document.documentElement.classList.remove('shore-route', 'shore-snap');
      observer.disconnect();
      window.removeEventListener('scroll', scroll);
      window.removeEventListener('popstate', restore);
      window.removeEventListener('keydown', key);
      window.removeEventListener('wheel', sideWheel);
      clearTimeout(timer);
      clearTimeout(wheelTimer);
      cancelAnimationFrame(frame);
    };
  }, [goTo, paintShore]);
  const next = (active + 1) % chapters.length;
  return (
    <div className="crossing" data-paused={paused} data-stop={chapters[active].id}>
      <div className="shore-stage" ref={stage}>
        <ShoreScene position={position} paused={paused} />
      </div>
      <div className="shore-chrome">
        <ShoreMast paused={paused} onPause={toggleMotion} onHome={() => goTo(0)} />
        <ShoreNav
          items={chapters}
          index={active}
          select={(i) => goTo(i)}
          nextLabel={
            active === 0 ? 'Scroll to About' : next === 0 ? 'Back to start' : chapters[next].label
          }
          onNext={() => goTo(next)}
        />
      </div>
      <main
        className="shore-track"
        id="content"
        ref={track}
        tabIndex={-1}
        aria-label="Portfolio chapters"
        onPointerDown={(e) => {
          if (
            e.button !== 0 ||
            e.target.closest('a,button,summary,dialog') ||
            (e.pointerType === 'mouse' && e.target.closest('article'))
          )
            return;
          drag.current = [e.clientX, e.clientY, e.pointerId];
          e.currentTarget.setPointerCapture(e.pointerId);
        }}
        onPointerUp={(e) => {
          if (!drag.current || drag.current[2] !== e.pointerId) return;
          const dx = e.clientX - drag.current[0],
            dy = e.clientY - drag.current[1];
          drag.current = null;
          if (Math.abs(dx) > 42 && Math.abs(dx) > Math.abs(dy) * 1.3)
            goTo(current.current - Math.sign(dx));
        }}
        onPointerCancel={() => {
          drag.current = null;
        }}
      >
        {chapters.map((chapter) => (
          <section
            key={chapter.id}
            id={chapter.id}
            tabIndex={-1}
            className={'shore-spread spread-' + chapter.id}
            aria-label={chapter.label}
          >
            <ChapterContent chapter={chapter} onEntryChange={selectEntry} paused={paused} />
          </section>
        ))}
      </main>
    </div>
  );
}
