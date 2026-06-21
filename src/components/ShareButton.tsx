import { useState } from 'react';

export function ShareButton() {
  const [copied, setCopied] = useState(false);

  function handleCopy() {
    navigator.clipboard.writeText(window.location.href).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  }

  return (
    <button
      onClick={handleCopy}
      style={{
        padding: '8px 16px', borderRadius: '8px', border: '1px solid #e9d5ff',
        background: copied ? '#f0fdf4' : '#fdf4ff',
        color: copied ? '#166534' : '#7c3aed',
        fontSize: '13px', fontWeight: '600', cursor: 'pointer',
        transition: 'all 0.15s',
      }}
    >
      {copied ? '✓ Link copied!' : '🔗 Share'}
    </button>
  );
}
