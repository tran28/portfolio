import { about } from '../content/about';
import { intro } from '../content/intro';

export function About() {
  return (
    <section className="biography" id="about" aria-labelledby="about-title">
      <div className="bio-copy">
        <h2 id="about-title">About</h2>
        <p className="bio-intro">
          {intro.tagline.line1} <em>{intro.tagline.line2}</em>
        </p>

        <details className="role-details bio-more">
          <summary>More about me</summary>
          {about.paragraphs.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
          <dl>
            <dt>Based in</dt>
            <dd>{intro.location}</dd>
            <dt>Focus</dt>
            <dd>Product engineering</dd>
            <dt>Currently</dt>
            <dd>Postilize</dd>
          </dl>
          <blockquote>
            Some people say, <em>give the customers what they want.</em> But that&apos;s not my
            approach. Our job is to figure out what they&apos;re going to want before they do.
            <cite>Steve Jobs</cite>
          </blockquote>
        </details>
      </div>
    </section>
  );
}
