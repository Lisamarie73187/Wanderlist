import { useEffect, useRef } from 'react';
import mapboxgl from 'mapbox-gl';
import 'mapbox-gl/dist/mapbox-gl.css';
import type { Place } from '../types';

const DAY_COLORS = [
  '#7c3aed', // purple
  '#0d9488', // teal
  '#db2777', // pink
  '#ea580c', // orange
  '#2563eb', // blue
  '#16a34a', // green
  '#dc2626', // red
  '#ca8a04', // amber
  '#0891b2', // cyan
  '#9333ea', // violet
];

mapboxgl.accessToken = import.meta.env.VITE_MAPBOX_TOKEN;

interface MapViewProps {
  places: Place[];
  selectedId: string | null;
  onSelect: (place: Place) => void;
  visible?: boolean;
}

export function MapView({ places, selectedId, onSelect, visible = true }: MapViewProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<mapboxgl.Map | null>(null);
  const markersRef = useRef<Map<string, mapboxgl.Marker>>(new Map());
  const mapReadyRef = useRef(false);

  // Initialize map once
  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const center: [number, number] =
      places.length > 0 ? places[0].coordinates : [-98.5795, 39.8283];

    const map = new mapboxgl.Map({
      container: containerRef.current,
      style: 'mapbox://styles/mapbox/streets-v12',
      center,
      zoom: places.length > 0 ? 13 : 4,
    });

    map.addControl(new mapboxgl.NavigationControl(), 'top-right');
    mapRef.current = map;

    map.on('load', () => {
      mapReadyRef.current = true;
      // Trigger marker creation now that map is ready
      map.fire('places-ready');
    });

    return () => {
      map.remove();
      mapRef.current = null;
      mapReadyRef.current = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Re-create markers whenever places changes (or map becomes ready)
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    const addMarkers = () => {
      if (!mapReadyRef.current) return;

      // Remove existing markers
      markersRef.current.forEach((m) => m.remove());
      markersRef.current.clear();

      const dayCounters: Record<number, number> = {};
      places.forEach((place) => {
        dayCounters[place.day] = (dayCounters[place.day] ?? 0) + 1;
        const dayIndex = dayCounters[place.day];
        const pinColor = DAY_COLORS[(place.day - 1) % DAY_COLORS.length];

        const el = document.createElement('div');
        el.style.cssText = `width:28px;height:36px;cursor:pointer;display:flex;flex-direction:column;align-items:center;`;

        const bubble = document.createElement('div');
        bubble.style.cssText = `
          width:28px;height:28px;border-radius:50% 50% 50% 0;
          transform:rotate(-45deg);background:${pinColor};
          border:2px solid #fff;box-shadow:0 2px 6px rgba(0,0,0,0.35);
          display:flex;align-items:center;justify-content:center;flex-shrink:0;
        `;

        const label = document.createElement('span');
        label.style.cssText = `transform:rotate(45deg);color:white;font-weight:700;font-size:11px;line-height:1;display:block;`;
        label.textContent = String(dayIndex);
        bubble.appendChild(label);
        el.appendChild(bubble);

        const popup = new mapboxgl.Popup({ offset: 25, closeButton: false }).setHTML(`
          <div style="font-family:system-ui;padding:4px;">
            <strong style="font-size:14px;">${place.name}</strong>
            <p style="margin:4px 0 0;font-size:12px;color:#6b7280;">${place.address}</p>
            ${place.website ? `<a href="${place.website}" target="_blank" rel="noopener noreferrer" style="font-size:12px;color:#7c3aed;">Visit Website →</a>` : ''}
          </div>
        `);

        const marker = new mapboxgl.Marker({ element: el, anchor: 'bottom' })
          .setLngLat(place.coordinates)
          .setPopup(popup)
          .addTo(map);

        el.addEventListener('click', () => onSelect(place));
        markersRef.current.set(place.id, marker);
      });

      if (places.length > 1) {
        const bounds = places.reduce(
          (b, p) => b.extend(p.coordinates as mapboxgl.LngLatLike),
          new mapboxgl.LngLatBounds(places[0].coordinates, places[0].coordinates),
        );
        map.fitBounds(bounds, { padding: 60 });
      }
    };

    if (mapReadyRef.current) {
      addMarkers();
    } else {
      map.once('places-ready', addMarkers);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [places]);

  // Resize when becoming visible (mobile tab switch)
  useEffect(() => {
    if (visible && mapRef.current) {
      setTimeout(() => mapRef.current?.resize(), 0);
    }
  }, [visible]);

  // Fly to selected and update marker highlight
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !selectedId) return;

    const place = places.find((p) => p.id === selectedId);
    if (!place) return;

    map.flyTo({ center: place.coordinates, zoom: 15, duration: 800 });

    markersRef.current.forEach((marker, id) => {
      const bubble = marker.getElement().firstElementChild as HTMLElement | null;
      if (!bubble) return;
      const p = places.find((x) => x.id === id);
      const baseColor = p ? DAY_COLORS[(p.day - 1) % DAY_COLORS.length] : '#7c3aed';
      bubble.style.background = id === selectedId ? '#f0abfc' : baseColor;
      bubble.style.transform = id === selectedId ? 'rotate(-45deg) scale(1.2)' : 'rotate(-45deg) scale(1)';
    });

    const marker = markersRef.current.get(selectedId);
    marker?.togglePopup();
  }, [selectedId, places]);

  return (
    <div
      ref={containerRef}
      style={{ width: '100%', height: '100%', position: 'absolute', top: 0, left: 0 }}
    />
  );
}
