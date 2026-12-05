import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Arrow } from '../components/ui/Arrow';
import { PooledInk } from '../components/PooledInk';
import { namePainting, contactPainting } from '../content/inkPaintings';
import { intro } from '../content/intro';
import { about } from '../content/about';
import { experiences } from '../content/experiences';
import { projects } from '../content/projects';
import { accolades } from '../content/accolades';
import { design } from '../content/design';

export const chapters = [
  { id: 'top', label: 'Arrival' },
  { id: 'about', label: 'About' },
  { id: 'work', label: 'Experience' },
  { id: 'projects', label: 'Projects' },
  { id: 'accolades', label: 'Recognition' },
  { id: 'contact', label: 'Contact' },
];
function External({ href, children }) {
  return (
    <a href={href} target="_blank" rel="noreferrer">
      {children}
    </a>
  );
}
const records = {
  work: experiences.map((e) => ({
    ...e,
    title: e.company,
    sub: e.titles.join(' · '),
    meta: e.dateSpan,
    destination: e.destination || 'Visit ' + e.company,
  })),
  projects: projects.map((p) => ({
    ...p,
    meta: p.status,
    destination: p.destination || 'View project',
  })),
};
function entryHash(id, item, index) {
  return index
    ? id +
        '-' +
        item.title
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/-$/, '')
    : id;
}
const layers = [
  ['Languages', ['JavaScript', 'Python', 'TypeScript', 'Java']],
  ['Interface', ['Figma', 'React', 'Next.js', 'Tailwind', 'JavaFX', 'UML']],
  ['Services', ['Express', 'API Gateway', 'Lambda', 'SNS', 'OpenAI', 'GCP Natural Language']],
  ['Data', ['MongoDB', 'DynamoDB', 'MySQL', 'SQL']],
  ['Workflow', ['Git', 'Jest', 'Selenium', 'JUnit', 'Gradle']],
];
function Toolkit({ item }) {
  const remaining = new Set(item.technologies);
  const groups = [['Practice', item.skills || []]];
  for (const [label, tools] of layers) {
    groups.push([label, tools.filter((tool) => remaining.delete(tool))]);
  }
  groups.push(['Platforms', [...remaining]]);
  return (
    <aside className="tool-legend" aria-label="Skills and tools">
      <h4>Skills &amp; tools</h4>
      <dl>
        {groups
          .filter(([, tools]) => tools.length)
          .map(([label, tools]) => (
            <div key={label} className={'stratum stratum-' + label.toLowerCase()}>
              <dt>
                <i aria-hidden="true" />
                {label}
              </dt>
              <dd>{tools.join(', ')}</dd>
            </div>
          ))}
      </dl>
    </aside>
  );
}
function RecordLedger({ chapter, onEntryChange }) {
  const items = records[chapter.id];
  const selectedFromUrl = () =>
    Math.max(
      0,
      items.findIndex((item, i) => entryHash(chapter.id, item, i) === window.location.hash.slice(1))
    );
  const [selected, setSelected] = useState(selectedFromUrl);
  const [travel, setTravel] = useState(0);
  useEffect(() => {
    function restore() {
      const hash = window.location.hash.slice(1);
      const index = items.findIndex((item, i) => entryHash(chapter.id, item, i) === hash);
      if (index >= 0) {
        setTravel(0);
        setSelected(index);
        onEntryChange(chapter.id, index / Math.max(1, items.length - 1), false);
      }
    }
    restore();
    window.addEventListener('hashchange', restore);
    window.addEventListener('popstate', restore);
    return () => {
      window.removeEventListener('hashchange', restore);
      window.removeEventListener('popstate', restore);
    };
  }, [items, chapter.id, onEntryChange]);
  function choose(i) {
    if (i === selected) return;
    setTravel(Math.sign(i - selected));
    setSelected(i);
    onEntryChange(chapter.id, i / Math.max(1, items.length - 1), true);
    window.history.replaceState(window.history.state, '', '#' + entryHash(chapter.id, items[i], i));
  }
  function navigate(event) {
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    const next = {
      ArrowUp: (selected + items.length - 1) % items.length,
      ArrowDown: (selected + 1) % items.length,
      Home: 0,
      End: items.length - 1,
    }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    choose(next);
    event.currentTarget.querySelectorAll('[role="tab"]')[next].focus({ preventScroll: true });
  }
  return (
    <article className="chapter-reading">
      <h2 className="chapter-title">
        <span className="painted-ink">{chapter.label}</span>
      </h2>
      <div className="chapter-ledger">
        <div
          className="ledger-index"
          data-animate={travel !== 0}
          role="tablist"
          aria-label={chapter.label}
          aria-orientation="vertical"
          onKeyDown={navigate}
          style={{ '--entry': selected, '--count': items.length, '--travel': travel }}
        >
          <span className="ledger-current" aria-hidden="true">
            <span className="ink-turn" key={selected}>
              <i />
            </span>
          </span>
          {items.map((item, i) => {
            const id = chapter.id + '-entry-' + i;
            return (
              <button
                key={item.title}
                role="tab"
                className="ink-focus"
                tabIndex={selected === i ? 0 : -1}
                id={id + '-label'}
                aria-selected={selected === i}
                aria-controls={id}
                onClick={() => choose(i)}
              >
                <span>{item.title}</span>
                <small>{item.meta}</small>
              </button>
            );
          })}
        </div>
        <div>
          {items.map((item, i) => {
            const id = chapter.id + '-entry-' + i;
            return (
              <div
                key={id}
                id={id}
                role="tabpanel"
                tabIndex={0}
                aria-labelledby={id + '-label'}
                className="ledger-note"
                hidden={i !== selected}
              >
                {item.sub && <p className="landmark-meta">{item.sub}</p>}
                <p className="landmark-description">{item.description}</p>
                {item.technologies && <Toolkit item={item} />}
                <div className="shore-links">
                  <External href={item.href}>{item.destination}</External>
                  {Object.entries(item.links || {}).map(([name, url]) => (
                    <External key={name} href={url}>
                      {name}
                    </External>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </article>
  );
}
export function ChapterContent({ chapter, onEntryChange, paused }) {
  const id = chapter.id;
  if (id === 'top')
    return (
      <div className="shore-identity">
        <h1>
          <PooledInk paused={paused} painting={namePainting} />
        </h1>
        <p>{intro.role}</p>
      </div>
    );
  if (id === 'accolades')
    return (
      <article className="chapter-reading">
        <h2 className="chapter-title">
          <span className="painted-ink">{chapter.label}</span>
        </h2>
        <ul className="honors-list">
          {accolades.map((a) => (
            <li key={a.title}>
              <h3>
                <External href={a.href}>
                  {a.title}&nbsp;
                  <Arrow size="0.7em" className="award-arrow" />
                </External>
              </h3>
              <p>{a.description}</p>
            </li>
          ))}
        </ul>
      </article>
    );
  if (records[id]) return <RecordLedger chapter={chapter} onEntryChange={onEntryChange} />;
  if (id === 'contact')
    return (
      <article className="shore-reading shore-end">
        <h2 className="landmark-name">
          <PooledInk paused={paused} painting={contactPainting} />
        </h2>
        <a className="email-ink" href={'mailto:' + design.email}>
          {design.email}
        </a>
        <div className="shore-links">
          <External href="https://github.com/tran28">GitHub</External>
          <External href="https://www.linkedin.com/in/matthewtran-eng/">LinkedIn</External>
          <Link to="/design">Design archive</Link>
        </div>
      </article>
    );
  return (
    <article className="shore-reading bio-reading" aria-label="About">
      <h2 className="small-title">About</h2>
      <p className="bio-heading">{about.intro}</p>
      {about.paragraphs.map((p) => (
        <p className="landmark-description" key={p}>
          {p}
        </p>
      ))}
    </article>
  );
}
