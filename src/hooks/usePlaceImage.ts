import { useState, useEffect, useRef } from 'react';
import { resolvePhotoUrl } from '../lib/placesApi';
import type { Place } from '../types';

/**
 * Resolves the image to show for a place. Stored photoUrls from Google's Places
 * API expire, so when there's no stored URL — or the stored one fails to load —
 * we re-resolve a fresh URL from the stable googlePlaceId.
 */
export const usePlaceImage = (place: Place) => {
  const [src, setSrc] = useState<string | null>(place.photoUrl ?? null);
  // Which place id we've already kicked off a resolve for. A ref (not state) so
  // that React 18 StrictMode's mount → cleanup → remount cycle doesn't discard
  // an in-flight resolve or block the retry: the first run's result still lands.
  const resolvingFor = useRef<string | null>(null);

  // Reset when the place changes (e.g. drawer reused for a different place).
  useEffect(() => {
    setSrc(place.photoUrl ?? null);
    resolvingFor.current = null;
  }, [place.id, place.photoUrl]);

  // No stored URL but we have a place id — resolve fresh.
  useEffect(() => {
    if (src || !place.googlePlaceId) return;
    if (resolvingFor.current === place.googlePlaceId) return;
    resolvingFor.current = place.googlePlaceId;
    resolvePhotoUrl(place.googlePlaceId).then((url) => {
      if (url) setSrc(url);
      // A null result is transient (throttling, etc.) and isn't cached — clear the
      // guard so a later render can retry rather than staying blank forever.
      else resolvingFor.current = null;
    });
  }, [src, place.googlePlaceId]);

  // The stored URL 400/404'd — fall back to a fresh resolve once.
  const handleError = () => {
    if (!place.googlePlaceId || resolvingFor.current === place.googlePlaceId) {
      setSrc(null);
      return;
    }
    resolvingFor.current = place.googlePlaceId;
    resolvePhotoUrl(place.googlePlaceId).then((url) => setSrc(url));
  };

  return { src, handleError };
};
