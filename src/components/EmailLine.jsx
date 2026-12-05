import { useEffect, useRef, useState } from 'react';
import { IconCopy } from '@tabler/icons-react';
import { design } from '../content/design';

export function EmailLine() {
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
    <div className="email-line">
      <a href={'mailto:' + design.email}>{design.email}</a>
      <button className="copy-button" title={copyLabel} aria-label={copyLabel} onClick={copy}>
        <IconCopy size={18} />
      </button>
      <span role="status">{copyLabel === 'Copy email' ? '' : copyLabel}</span>
    </div>
  );
}
