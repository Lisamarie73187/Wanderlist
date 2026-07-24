import { useState, useEffect } from 'react';
import type { Place } from '../types';

export interface Leg {
  distance: string; // e.g. "3.2 mi"
  duration: string; // e.g. "8 min"
}

// key: `${fromId}-${toId}`
export type LegMap = Record<string, Leg>;

const TOKEN = import.meta.env.VITE_MAPBOX_TOKEN;

const formatDistance = (meters: number): string => {
  const miles = meters / 1609.34;
  return miles < 0.1 ? `${Math.round(meters)} m` : `${miles.toFixed(1)} mi`;
};

const formatDuration = (seconds: number): string => {
  const mins = Math.round(seconds / 60);
  if (mins < 60) return `${mins} min`;
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return m === 0 ? `${h} hr` : `${h} hr ${m} min`;
};

export const useDistances = (places: Place[]): LegMap => {
  const [legs, setLegs] = useState<LegMap>({});

  useEffect(() => {
    if (places.length < 2) return;

    const days = Array.from(new Set(places.map((p) => p.day))).sort((a, b) => a - b);

    const fetchLegs = async (seq: Place[]) => {
      if (seq.length < 2) return;

      const coords = seq.map((p) => p.coordinates.join(',')).join(';');
      const url = `https://api.mapbox.com/directions/v5/mapbox/driving/${coords}?overview=false&access_token=${TOKEN}`;

      try {
        const res = await fetch(url);
        if (!res.ok) return;
        const data = await res.json();
        const route = data.routes?.[0];
        if (!route) return;

        const newLegs: LegMap = {};
        route.legs.forEach((leg: { distance: number; duration: number }, i: number) => {
          const key = `${seq[i].id}-${seq[i + 1].id}`;
          newLegs[key] = {
            distance: formatDistance(leg.distance),
            duration: formatDuration(leg.duration),
          };
        });
        setLegs((prev) => ({ ...prev, ...newLegs }));
      } catch {
        // silently ignore — distances are best-effort
      }
    };

    const byDay = days.map((day) =>
      places.filter((p) => p.day === day).sort((a, b) => a.orderIndex - b.orderIndex),
    );

    byDay.forEach((dayPlaces) => fetchLegs(dayPlaces));

    // Overnight hops: last place of each day → first place of the next day.
    // Chained in one request so Mapbox returns them as consecutive legs.
    const overnight = byDay
      .filter((dayPlaces) => dayPlaces.length > 0)
      .flatMap((dayPlaces, i, arr) => {
        const next = arr[i + 1];
        return next ? [dayPlaces[dayPlaces.length - 1], next[0]] : [];
      });

    for (let i = 0; i < overnight.length; i += 2) {
      fetchLegs([overnight[i], overnight[i + 1]]);
    }
  }, [places]);

  return legs;
};
