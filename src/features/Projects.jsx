import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { design } from '../content/design';
import { Arrow } from '../components/ui/Arrow';
import { PooledInk } from '../components/PooledInk';
import { archivePainting } from '../content/inkPaintings';
import { BrushClose } from '../components/BrushClose';
import { ShoreImpression } from '../components/ShoreImpression';

const destinations = {
  cove: 'Open the film',
  'nice-hair-salon': 'Visit the salon',
  notif: 'Open in Figma',
};

function Study({ study }) {
  const viewer = useRef(null),
    enlargedVideo = useRef(null),
    video = useRef(null),
    manuallyPaused = useRef(false),
    pausedOffscreen = useRef(false),
    visible = useRef(false);
  const [density, setDensity] = useState(() => window.devicePixelRatio || 1);
  const [requestedOriginal, setRequestedOriginal] = useState(false);
  useEffect(() => {
    const resize = () => setDensity(window.devicePixelRatio || 1);
    window.addEventListener('resize', resize);
    return () => {
      window.removeEventListener('resize', resize);
    };
  }, []);
  useEffect(() => {
    const player = video.current;
    if (!player) return;
    function sync() {
      if (document.hidden || !visible.current || viewer.current?.open) {
        if (!player.paused) {
          pausedOffscreen.current = true;
          player.pause();
        }
      } else if (player.paused && !manuallyPaused.current) {
        player.play().catch(() => {});
      }
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        visible.current = entry.isIntersecting && entry.intersectionRatio >= 0.12;
        sync();
      },
      { threshold: 0.12 }
    );
    observer.observe(player);
    document.addEventListener('visibilitychange', sync);
    return () => {
      observer.disconnect();
      document.removeEventListener('visibilitychange', sync);
      player.pause();
    };
  }, []);
  function enlarge() {
    const player = video.current;
    const playInViewer = !manuallyPaused.current;
    if (!player) setRequestedOriginal(true);
    // Enter the modal at its boundary so the first Tab reaches the close control.
    viewer.current.showModal();
    viewer.current.focus({ preventScroll: true });
    if (!player) return;
    if (!player.paused) {
      pausedOffscreen.current = true;
      player.pause();
    }
    const large = enlargedVideo.current;
    large.currentTime = player.currentTime;
    if (playInViewer) large.play().catch(() => {});
  }
  function closeViewer() {
    const player = video.current;
    if (!player) return;
    const large = enlargedVideo.current;
    const wasPlaying = !large.paused;
    large.pause();
    player.currentTime = large.currentTime;
    manuallyPaused.current = !wasPlaying;
    if (wasPlaying && visible.current && !document.hidden) player.play().catch(() => {});
  }
  return (
    <article className="archive-study" id={study.slug} aria-labelledby={'title-' + study.slug}>
      <header className="study-title">
        <p>
          {study.year}
          <span aria-hidden="true"> / </span>
          {study.role}
        </p>
        <h2 id={'title-' + study.slug}>
          <span className="painted-ink">{study.title}</span>
        </h2>
      </header>
      <figure className="study-print" style={{ '--native-limit': study.width / density + 'px' }}>
        {study.video ? (
          <video
            ref={video}
            autoPlay
            muted
            loop
            playsInline
            controls
            preload="metadata"
            poster={study.image}
            src={study.video}
            aria-label={study.title + ' motion study'}
            width={study.width}
            height={study.height}
            onPlay={() => {
              manuallyPaused.current = false;
            }}
            onPause={() => {
              if (!pausedOffscreen.current && visible.current && !document.hidden) {
                manuallyPaused.current = true;
              }
              pausedOffscreen.current = false;
            }}
          />
        ) : (
          <img
            src={study.image}
            srcSet={study.previews}
            sizes="auto, (max-width: 719px) 89vw, min(60vw, 630px)"
            alt={study.alt}
            loading="lazy"
            decoding="async"
            width={study.width}
            height={study.height}
          />
        )}
        <figcaption>
          <span>{study.video ? 'Motion study' : 'Interface study'}</span>
          <button
            className="ink-focus"
            onClick={enlarge}
            aria-label={'View fullscreen for ' + study.title}
          >
            <span>View fullscreen</span>
            <svg
              width="14"
              height="14"
              viewBox="0 0 20 20"
              aria-hidden="true"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.4"
            >
              <path d="M2 7V2h5m6 0h5v5M2 13v5h5m6 0h5v-5" />
            </svg>
          </button>
        </figcaption>
        <dialog
          ref={viewer}
          className="study-viewer"
          aria-label={study.title + ' fullscreen view'}
          onClose={closeViewer}
        >
          <div
            className="viewer-sheet"
            style={{
              '--media-aspect': study.width / study.height,
              '--source-width': study.width + 'px',
            }}
          >
            <header className="viewer-caption">
              <h2>
                <span className="painted-ink">{study.title}</span>
              </h2>
              <button
                aria-label="Close fullscreen"
                title="Close fullscreen"
                onClick={() => viewer.current.close()}
              >
                <BrushClose size={40} />
              </button>
            </header>
            {study.video ? (
              <video
                ref={enlargedVideo}
                muted
                loop
                playsInline
                controls
                preload="none"
                poster={study.image}
                src={study.video}
                aria-label={study.title + ' motion study'}
              />
            ) : requestedOriginal ? (
              <img src={study.image} alt={study.alt} width={study.width} height={study.height} />
            ) : null}
          </div>
        </dialog>
      </figure>
      <div className="study-note">
        <p>{study.summary}</p>
        <p className="study-credit">
          {study.client} · {study.tags.join(' · ')}
        </p>
        <a href={study.href} target="_blank" rel="noreferrer">
          {destinations[study.slug]}&nbsp;
          <Arrow size="1em" />
        </a>
      </div>
    </article>
  );
}
export function Projects() {
  return (
    <div className="design-folio">
      <header className="folio-mast">
        <Link to="/" className="folio-return">
          <i className="personal-mark" aria-hidden="true" />
          Portfolio
        </Link>
        <h1>
          <PooledInk painting={archivePainting} />
        </h1>
        <div className="folio-impression">
          <ShoreImpression />
        </div>
      </header>
      {design.studies.map((study) => (
        <Study key={study.slug} study={study} />
      ))}
    </div>
  );
}
