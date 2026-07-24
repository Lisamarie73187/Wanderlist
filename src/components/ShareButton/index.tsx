import { useState } from 'react';
import { Check, Link2 } from 'lucide-react';
import { Icon } from '../ui';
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
      {copied
        ? <><Icon icon={Check} size="sm" /> Link copied!</>
        : <><Icon icon={Link2} size="sm" /> Share</>}
    </button>
  );
}
