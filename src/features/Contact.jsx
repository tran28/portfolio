import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Arrow } from '../components/ui/Arrow';
import { IconCopy } from '@tabler/icons-react';
import { design } from '../content/design';

export function Contact() {
  const [copyLabel, setCopyLabel] = useState('Copy email');
  const timer = useRef(null);
  useEffect(() => () => clearTimeout(timer.current), []);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(design.email);
      setCopyLabel('Copied');
    } catch {
      setCopyLabel('Select the email to copy');
    }
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setCopyLabel('Copy email'), 2500);
  };
  return (
    <footer className="contact" id="contact">
      <div className="wrap">
        <h2>Contact</h2>
        <div className="email-line">
          <a href={'mailto:' + design.email}>{design.email}</a>
          <button className="copy-button" title={copyLabel} aria-label={copyLabel} onClick={copy}>
            <IconCopy size={18} />
          </button>
          <span role="status">{copyLabel === 'Copy email' ? '' : copyLabel}</span>
        </div>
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
