import '../design.css';
import { Projects } from '../features/Projects';
import { design } from '../content/design';

export function DesignPage() {
  return (
    <>
      <Projects />
      <section className="section wrap services">
        <header>
          <h2>
            <span className="painted-ink">
              Design <em>practice</em>
            </span>
          </h2>
          <p>
            {design.statement} {design.availability}
          </p>
        </header>
        <div>
          {design.services.map((service) => (
            <article key={service.title}>
              <h3>
                <span className="painted-ink">{service.title}</span>
              </h3>
              <p>{service.body}</p>
            </article>
          ))}
        </div>
      </section>
    </>
  );
}
