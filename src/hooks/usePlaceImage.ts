import { useState, useEffect } from 'react';
import { resolvePhotoUrl } from '../lib/placesApi';
import type { Place } from '../types';

/**
 * Resolves the image to show for a place. Stored photoUrls from Google's Places
 * API expire, so when there's no stored URL — or the stored one fails to load —
 * we re-resolve a fresh URL from the stable googlePlaceId.
 */
export const usePlaceImage = (place: Place) => {
  const [src, setSrc] = useState<string | null>(place.photoUrl ?? null);
  const [triedResolve, setTriedResolve] = useState(false);

  // Reset when the place changes (e.g. drawer reused for a different place).
  useEffect(() => {
    setSrc(place.photoUrl ?? null);
    setTriedResolve(false);
  }, [place.id, place.photoUrl]);

  // No stored URL but we have a place id — resolve fresh.
  useEffect(() => {
    if (src || triedResolve || !place.googlePlaceId) return;
    let active = true;
    setTriedResolve(true);
    resolvePhotoUrl(place.googlePlaceId).then((url) => {
      if (active && url) setSrc(url);
    });
    return () => { active = false; };
  }, [src, triedResolve, place.googlePlaceId]);

  // The stored URL 400/404'd — fall back to a fresh resolve once.
  const handleError = () => {
    if (triedResolve || !place.googlePlaceId) {
      setSrc(null);
      return;
    }
    setTriedResolve(true);
    resolvePhotoUrl(place.googlePlaceId).then((url) => setSrc(url));
  };

  return { src, handleError };
};
