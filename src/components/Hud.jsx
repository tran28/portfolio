import { Link } from 'react-router-dom';

export function Hud() {
  return (
    <header className="mast">
      <Link className="initials" to="/" aria-label="Matthew Tran, home">
        m<span>/</span>t
      </Link>
      <nav aria-label="Main navigation">
        <Link to="/#work">Experience</Link>
        <Link to="/#about">About</Link>
        <a href="#contact">Contact</a>
      </nav>
    </header>
  );
}
