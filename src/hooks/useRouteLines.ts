import { useState, useEffect, useRef } from 'react';
import type { Place } from '../types';

// key: day number for in-day routes, `overnight-${day}` for the connector
// from that day's last stop to the following day's first stop
export type RouteMap = Record<string, GeoJSON.LineString>;

const TOKEN = import.meta.env.VITE_MAPBOX_TOKEN;

interface CachedRoute {
  signature: string;
  geometry: GeoJSON.LineString;
}

const overnightKey = (day: number) => `overnight-${day}`;

const fetchRouteGeometry = async (coordsSeq: Place[]): Promise<GeoJSON.LineString | undefined> => {
  const coords = coordsSeq.map((p) => p.coordinates.join(',')).join(';');
  const url = `https://api.mapbox.com/directions/v5/mapbox/driving/${coords}?overview=full&geometries=geojson&access_token=${TOKEN}`;

  try {
    const res = await fetch(url);
    if (!res.ok) return undefined;
    const data = await res.json();
    return data?.routes?.[0]?.geometry as GeoJSON.LineString | undefined;
  } catch {
    return undefined;
  }
};

/**
 * Road-following route geometry per day (plus an overnight connector between
 * each day's last stop and the next day's first stop), for drawing on the
 * map. Lazy — does nothing until `enabled` is true — and cached by a
 * signature of each segment's place ids + coordinates, so toggling off/on or
 * re-rendering never re-fetches a segment whose stops haven't changed.
 */
export const useRouteLines = (places: Place[], enabled: boolean): RouteMap => {
  const [routes, setRoutes] = useState<RouteMap>({});
  const cacheRef = useRef<Map<string, CachedRoute>>(new Map());

  useEffect(() => {
    if (!enabled) return;

    const days = Array.from(new Set(places.map((p) => p.day))).sort((a, b) => a - b);
    const byDay = (day: number) => places.filter((p) => p.day === day).sort((a, b) => a.orderIndex - b.orderIndex);

    const loadSegment = (key: string, seq: Place[]) => {
      if (seq.length < 2) return;

      const signature = seq.map((p) => `${p.id}:${p.coordinates.join(',')}`).join('|');
      const cached = cacheRef.current.get(key);
      if (cached && cached.signature === signature) {
        setRoutes((prev) => (prev[key] === cached.geometry ? prev : { ...prev, [key]: cached.geometry }));
        return;
      }

      fetchRouteGeometry(seq).then((geometry) => {
        if (!geometry) return;
        cacheRef.current.set(key, { signature, geometry });
        setRoutes((prev) => ({ ...prev, [key]: geometry }));
      });
    };

    days.forEach((day) => loadSegment(String(day), byDay(day)));

    days.forEach((day, i) => {
      const nextDay = days[i + 1];
      if (nextDay === undefined) return;
      const from = byDay(day).at(-1);
      const to = byDay(nextDay)[0];
      if (!from || !to) return;
      loadSegment(overnightKey(day), [from, to]);
    });
  }, [places, enabled]);

  return routes;
};
