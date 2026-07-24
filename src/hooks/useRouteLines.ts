import { useState, useEffect, useRef } from 'react';
import type { Place } from '../types';

// key: day number
export type RouteMap = Record<number, GeoJSON.LineString>;

const TOKEN = import.meta.env.VITE_MAPBOX_TOKEN;

interface CachedRoute {
  signature: string;
  geometry: GeoJSON.LineString;
}

/**
 * Road-following route geometry per day, for drawing on the map. Lazy — does
 * nothing until `enabled` is true — and cached by a signature of each day's
 * place ids + coordinates, so toggling off/on or re-rendering never re-fetches
 * a day whose stops haven't changed.
 */
export const useRouteLines = (places: Place[], enabled: boolean): RouteMap => {
  const [routes, setRoutes] = useState<RouteMap>({});
  const cacheRef = useRef<Map<number, CachedRoute>>(new Map());

  useEffect(() => {
    if (!enabled) return;

    const days = Array.from(new Set(places.map((p) => p.day))).sort((a, b) => a - b);

    days.forEach((day) => {
      const dayPlaces = places.filter((p) => p.day === day).sort((a, b) => a.orderIndex - b.orderIndex);
      if (dayPlaces.length < 2) return;

      const signature = dayPlaces.map((p) => `${p.id}:${p.coordinates.join(',')}`).join('|');
      const cached = cacheRef.current.get(day);
      if (cached && cached.signature === signature) {
        setRoutes((prev) => (prev[day] === cached.geometry ? prev : { ...prev, [day]: cached.geometry }));
        return;
      }

      const coords = dayPlaces.map((p) => p.coordinates.join(',')).join(';');
      const url = `https://api.mapbox.com/directions/v5/mapbox/driving/${coords}?overview=full&geometries=geojson&access_token=${TOKEN}`;

      fetch(url)
        .then((res) => (res.ok ? res.json() : null))
        .then((data) => {
          const geometry = data?.routes?.[0]?.geometry as GeoJSON.LineString | undefined;
          if (!geometry) return;
          cacheRef.current.set(day, { signature, geometry });
          setRoutes((prev) => ({ ...prev, [day]: geometry }));
        })
        .catch(() => {
          // silently ignore — routes are best-effort, matches useDistances
        });
    });
  }, [places, enabled]);

  return routes;
};
