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
            Design <em>practice</em>
          </h2>
          <p>
            {design.statement} {design.availability}
          </p>
        </header>
        <div>
          {design.services.map((service) => (
            <article key={service.title}>
              <h3>{service.title}</h3>
              <p>{service.body}</p>
            </article>
          ))}
        </div>
      </section>
    </>
  );
}
