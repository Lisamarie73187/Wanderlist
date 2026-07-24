import { useState } from 'react';
import { getButtonStyle } from './styles';

export function ShareButton() {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(window.location.href).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  return (
    <button onClick={handleCopy} style={getButtonStyle(copied)}>
      {copied ? '✓ Link copied!' : '🔗 Share'}
    </button>
  );
}
