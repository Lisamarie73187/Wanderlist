import type { PlaceImageProps } from './types';
import { usePlaceImage } from '../../hooks/usePlaceImage';

/**
 * Renders a place photo, re-resolving from googlePlaceId when the stored URL is
 * missing or has expired. Renders nothing when no photo can be resolved. Callers
 * that need conditional rendering should gate on `place` before mounting this,
 * since it calls a hook unconditionally.
 */
export function PlaceImage({ place, style }: PlaceImageProps) {
  const { src, handleError } = usePlaceImage(place);

  if (!src) return null;

  return <img src={src} alt={place.name} style={style} onError={handleError} />;
}
