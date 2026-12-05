import { intro } from '../content/intro';
import { IconPlayerPause, IconPlayerPlay } from '@tabler/icons-react';

export function Hero({ paused, setPaused }) {
  return (
    <section className="opening" aria-labelledby="intro-title">
      <div className="identity">
        <h1 id="intro-title">{intro.name}</h1>
        <p>
          {intro.role} <span className="hero-location">{intro.location}</span>
        </p>
      </div>
      <div className="opening-notes">
        <a className="scroll-cue" href="#work">
          <span className="scroll-line" aria-hidden="true" />
          Experience
        </a>
        <div className="art-caption">
          <span className="art-name">Slipstream</span>
          <span className="caption-dash" />
          <span className="touch-hint">Choose a wake</span>
          <button
            type="button"
            className="pause"
            onClick={() => setPaused((value) => !value)}
            aria-label={paused ? 'Play motion' : 'Pause motion'}
          >
            {paused ? <IconPlayerPlay size={13} /> : <IconPlayerPause size={13} />}
          </button>
        </div>
      </div>
    </section>
  );
}
