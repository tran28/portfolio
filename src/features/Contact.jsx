import { Link } from 'react-router-dom';
import { Arrow } from '../components/ui/Arrow';
import { EmailLine } from '../components/EmailLine';

export function Contact() {
  return (
    <footer className="contact" id="contact">
      <div className="wrap">
        <h2>
          <span className="painted-ink">Contact</span>
        </h2>
        <EmailLine />
        <div className="footer-bottom">
          <span>© {new Date().getFullYear()} Matthew Tran</span>
          <div>
            <a href="https://github.com/tran28" target="_blank" rel="noreferrer">
              GitHub
            </a>
            <a href="https://www.linkedin.com/in/matthewtran-eng/" target="_blank" rel="noreferrer">
              LinkedIn
            </a>
            <Link to="/">
              Back to portfolio <Arrow dir="n" size={14} />
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
