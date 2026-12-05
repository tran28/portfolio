import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Arrow } from './ui/Arrow';
import { BrushClose } from './BrushClose';
import { ShoreImpression } from './ShoreImpression';

export function useShoreMotion() {
  const [paused, setPaused] = useState(
    () => window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)');
    const change = () => setPaused(query.matches);
    query.addEventListener('change', change);
    return () => query.removeEventListener('change', change);
  }, []);
  return [paused, () => setPaused((current) => !current)];
}
export function ShoreMast({ archive = false, paused, onPause, onHome }) {
  const [full, setFull] = useState(false);
  useEffect(() => {
    const change = () => setFull(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', change);
    return () => document.removeEventListener('fullscreenchange', change);
  }, []);
  const fullscreen = async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await document.documentElement.requestFullscreen();
    } catch {
      setFull(Boolean(document.fullscreenElement));
    }
  };
  return (
    <header className="shore-mast">
      <Link
        to="/"
        onClick={
          onHome
            ? (e) => {
                e.preventDefault();
                onHome();
              }
            : undefined
        }
        className="signature"
        aria-label="Matthew Tran, home"
      >
        <i className="personal-mark" aria-hidden="true" />
        {archive && <span>Matthew Tran</span>}
      </Link>
      <div className="mast-actions">
        {archive && (
          <Link to="/" className="back-home">
            Portfolio
          </Link>
        )}
        <button
          onClick={onPause}
          aria-label={paused ? 'Play landscape motion' : 'Pause landscape motion'}
          title={paused ? 'Play motion' : 'Pause motion'}
        >
          {paused ? (
            <svg viewBox="0 0 20 20">
              <path d="m6 4 10 6-10 6z" fill="currentColor" stroke="none" />
            </svg>
          ) : (
            <svg viewBox="0 0 20 20">
              <path d="M7 4v12m6-12v12" />
            </svg>
          )}
        </button>
        {document.fullscreenEnabled && (
          <button
            onClick={fullscreen}
            aria-label={full ? 'Exit fullscreen' : 'Enter fullscreen'}
            title={full ? 'Exit fullscreen' : 'Enter fullscreen'}
          >
            <svg viewBox="0 0 20 20">
              <path
                d={
                  full
                    ? 'M2 7h5V2m11 5h-5V2M2 13h5v5m11-5h-5v5'
                    : 'M2 7V2h5m6 0h5v5M2 13v5h5m6 0h5v-5'
                }
              />
            </svg>
          </button>
        )}
      </div>
    </header>
  );
}
export function ShoreNav({ items, index, select, nextLabel, onNext, kind = 'Chapters' }) {
  const dialog = useRef(null);
  const number = (i) => String(i + 1).padStart(2, '0');
  function openChapters() {
    const current = dialog.current.querySelector('[aria-current="step"]');
    current.autofocus = true;
    dialog.current.showModal();
    current.autofocus = false;
  }
  function choose(i) {
    dialog.current.close();
    select(i);
  }
  return (
    <nav className="shore-nav" aria-label={kind}>
      <button
        className="index-trigger"
        onClick={openChapters}
        aria-haspopup="dialog"
        aria-label={kind + ', current chapter ' + items[index].label}
      >
        <span className="index-dots" aria-hidden="true">
          {items.map((item, i) => (
            <i key={item.id} data-current={i === index} />
          ))}
        </span>
        {kind}
      </button>
      <button className="next-stop" onClick={onNext}>
        <span>{nextLabel}</span>
        <Arrow dir={index === items.length - 1 ? 'n' : 's'} size={21} />
      </button>
      <dialog
        ref={dialog}
        className="shore-index"
        aria-label={kind}
        onClick={(e) => {
          if (e.target === dialog.current) dialog.current.close();
        }}
      >
        <div className="index-sheet">
          <header>
            <h2>
              <span className="painted-ink">{kind}</span>
            </h2>
            <button
              className="index-close"
              onClick={() => dialog.current.close()}
              aria-label={'Close ' + kind.toLowerCase()}
              title={'Close ' + kind.toLowerCase()}
            >
              <BrushClose />
            </button>
          </header>
          <div className="chapter-panorama">
            <ShoreImpression />
          </div>
          <div className="index-stops">
            {items.map((item, i) => (
              <button
                key={item.id}
                className="ink-focus"
                aria-current={i === index ? 'step' : undefined}
                onClick={() => choose(i)}
              >
                <small aria-hidden="true">{number(i)}</small>
                <span>{item.label}</span>
              </button>
            ))}
          </div>
        </div>
      </dialog>
    </nav>
  );
}
