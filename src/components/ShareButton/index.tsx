import { useShareButton } from './useShareButton';
import { getButtonStyle } from './styles';

export function ShareButton() {
  const { copied, handleCopy } = useShareButton();

  return (
    <button onClick={handleCopy} style={getButtonStyle(copied)}>
      {copied ? '✓ Link copied!' : '🔗 Share'}
    </button>
  );
}
