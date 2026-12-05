import { IconChevronLeft, IconChevronRight } from '@tabler/icons-react';
import { experiences } from '../content/experiences';

export function Work({ selected, setSelected }) {
  const job = experiences[selected];
  const move = (step) => setSelected((selected + step + experiences.length) % experiences.length);
  return (
    <section className="record" id="work" aria-labelledby="work-title">
      <div className="record-copy">
        <h2 id="work-title">Experience</h2>
        <div className="role-note" key={job.company} aria-live="polite">
          <h3>
            <a href={job.href} target="_blank" rel="noreferrer">
              {job.company}
            </a>
          </h3>
          <p>{job.titles.join(' · ')}</p>
          <span className="micro">{job.dateSpan}</span>
          <details className="role-details">
            <summary>Role notes</summary>
            <p>{job.description}</p>
            <span>{[...job.skills, ...job.technologies].join(' · ')}</span>
          </details>
        </div>
        <div className="role-pager" aria-label="Browse experience">
          <button type="button" aria-label="Previous role" onClick={() => move(-1)}>
            <IconChevronLeft size={17} />
          </button>
          <span className="micro">
            {String(selected + 1).padStart(2, '0')} / {String(experiences.length).padStart(2, '0')}
          </span>
          <button type="button" aria-label="Next role" onClick={() => move(1)}>
            <IconChevronRight size={17} />
          </button>
        </div>
      </div>
    </section>
  );
}
