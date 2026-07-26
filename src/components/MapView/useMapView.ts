import { useEffect, useRef, useState } from 'react';
import mapboxgl from 'mapbox-gl';
import type { Place } from '../../types';
import { useRouteLines, type RouteMap } from '../../hooks/useRouteLines';
import type { Suggestion } from '../../hooks/useSuggestions';
import { DAY_COLORS } from './styles';

mapboxgl.accessToken = import.meta.env.VITE_MAPBOX_TOKEN;

// The popup is set via setHTML (raw markup, not React), so the "Visit Website"
// arrow can't use the Icon primitive — inline the lucide ArrowRight glyph
// instead, sized to the surrounding text and colored via currentColor.
const ARROW_RIGHT_SVG = '<svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="vertical-align:-1px;"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>';

const ROUTE_SOURCE_ID = 'day-routes-source';
const ROUTE_LAYER_ID = 'day-routes-layer';
const OVERNIGHT_PREFIX = 'overnight-';

const colorForDay = (day: number) => DAY_COLORS[(day - 1) % DAY_COLORS.length];

const parseRouteKey = (key: string): { day: number; isOvernight: boolean } =>
  key.startsWith(OVERNIGHT_PREFIX)
    ? { day: Number(key.slice(OVERNIGHT_PREFIX.length)), isOvernight: true }
    : { day: Number(key), isOvernight: false };

const buildRouteFeatureCollection = (routes: RouteMap): GeoJSON.FeatureCollection<GeoJSON.LineString> => ({
  type: 'FeatureCollection',
  features: Object.entries(routes).map(([key, geometry]) => {
    const { day, isOvernight } = parseRouteKey(key);
    return {
      type: 'Feature',
      properties: { day, isOvernight },
      geometry,
    };
  }),
});

const buildLineColorExpression = (routes: RouteMap): mapboxgl.ExpressionSpecification => {
  const days = Array.from(new Set(Object.keys(routes).map((key) => parseRouteKey(key).day)));
  const matchExpr: unknown[] = ['match', ['get', 'day']];
  days.forEach((day) => matchExpr.push(day, colorForDay(day)));
  matchExpr.push('#7c3aed');
  return matchExpr as mapboxgl.ExpressionSpecification;
};

export const useMapView = (
  places: Place[],
  selectedId: string | null,
  onSelect: (place: Place) => void,
  visible: boolean,
  suggestions: Suggestion[] = [],
  selectedSuggestionId: string | null = null,
  onSelectSuggestion?: (id: string | null) => void,
) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<mapboxgl.Map | null>(null);
  const markersRef = useRef<Map<string, mapboxgl.Marker>>(new Map());
  const suggestionMarkersRef = useRef<Map<string, mapboxgl.Marker>>(new Map());
  const mapReadyRef = useRef(false);
  const hasFitBoundsRef = useRef(false);
  const [showRoutes, setShowRoutes] = useState(false);
  const routes = useRouteLines(places, showRoutes);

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

    map.addControl(new mapboxgl.NavigationControl(), 'bottom-right');
    mapRef.current = map;

    map.on('load', () => {
      mapReadyRef.current = true;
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
            ${place.website ? `<a href="${place.website}" target="_blank" rel="noopener noreferrer" style="font-size:12px;color:#7c3aed;">Visit Website ${ARROW_RIGHT_SVG}</a>` : ''}
          </div>
        `);

        const marker = new mapboxgl.Marker({ element: el, anchor: 'bottom' })
          .setLngLat(place.coordinates)
          .setPopup(popup)
          .addTo(map);

        el.addEventListener('click', () => onSelect(place));
        markersRef.current.set(place.id, marker);
      });

      // Only auto-fit the camera once, on first load — adding/moving/editing
      // a place afterward shouldn't reset whatever zoom/pan the user set.
      if (!hasFitBoundsRef.current && places.length > 1) {
        const bounds = places.reduce(
          (b, p) => b.extend(p.coordinates as mapboxgl.LngLatLike),
          new mapboxgl.LngLatBounds(places[0].coordinates, places[0].coordinates),
        );
        map.fitBounds(bounds, { padding: 60 });
        hasFitBoundsRef.current = true;
      }
    };

    if (mapReadyRef.current) {
      addMarkers();
    } else {
      map.once('places-ready', addMarkers);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [places]);

  // Suggestion pins: a separate marker set so clearing/adding suggestions
  // never touches the real itinerary markers above.
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    const addSuggestionMarkers = () => {
      if (!mapReadyRef.current) return;

      suggestionMarkersRef.current.forEach((m) => m.remove());
      suggestionMarkersRef.current.clear();

      suggestions.forEach((suggestion) => {
        const el = document.createElement('div');
        el.style.cssText = `width:22px;height:22px;cursor:pointer;`;

        const bubble = document.createElement('div');
        bubble.style.cssText = `
          width:22px;height:22px;border-radius:50%;
          background:#fff;border:2.5px solid #db2777;
          box-shadow:0 2px 8px rgba(0,0,0,0.25);
          display:flex;align-items:center;justify-content:center;
        `;
        bubble.innerHTML = '<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="#db2777" stroke-width="3"><path d="M12 5v14M5 12h14"/></svg>';
        el.appendChild(bubble);

        const popup = new mapboxgl.Popup({ offset: 16, closeButton: false }).setHTML(`
          <div style="font-family:system-ui;padding:4px;">
            <strong style="font-size:14px;">${suggestion.name}</strong>
          </div>
        `);

        const marker = new mapboxgl.Marker({ element: el, anchor: 'center' })
          .setLngLat(suggestion.coordinates)
          .setPopup(popup)
          .addTo(map);

        el.addEventListener('click', () => {
          onSelectSuggestion?.(suggestion.id === selectedSuggestionId ? null : suggestion.id);
        });

        suggestionMarkersRef.current.set(suggestion.id, marker);
      });
    };

    if (mapReadyRef.current) {
      addSuggestionMarkers();
    } else {
      map.once('places-ready', addSuggestionMarkers);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [suggestions]);

  // Highlight the selected suggestion pin — no camera movement, matching
  // regular place selection.
  useEffect(() => {
    suggestionMarkersRef.current.forEach((marker, id) => {
      const bubble = marker.getElement().firstElementChild as HTMLElement | null;
      if (!bubble) return;
      const isSelected = id === selectedSuggestionId;
      bubble.style.background = isSelected ? '#db2777' : '#fff';
      bubble.style.transform = isSelected ? 'scale(1.25)' : 'scale(1)';
      const svg = bubble.querySelector('svg');
      if (svg) svg.setAttribute('stroke', isSelected ? '#fff' : '#db2777');
    });

    suggestionMarkersRef.current.forEach((marker, id) => {
      const isOpen = marker.getPopup()?.isOpen();
      if (id === selectedSuggestionId && !isOpen) marker.togglePopup();
      if (id !== selectedSuggestionId && isOpen) marker.togglePopup();
    });
  }, [selectedSuggestionId]);

  // Create the route-lines source + layer once, after the map loads.
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    const setup = () => {
      if (map.getSource(ROUTE_SOURCE_ID)) return;
      map.addSource(ROUTE_SOURCE_ID, {
        type: 'geojson',
        data: { type: 'FeatureCollection', features: [] },
      });
      map.addLayer({
        id: ROUTE_LAYER_ID,
        type: 'line',
        source: ROUTE_SOURCE_ID,
        layout: { 'line-join': 'round', 'line-cap': 'round', visibility: 'none' },
        paint: {
          'line-color': '#7c3aed',
          'line-width': 4,
          'line-opacity': 0.6,
          'line-dasharray': ['case', ['get', 'isOvernight'], ['literal', [2, 1.5]], ['literal', [1, 0]]],
        },
      });
    };

    if (mapReadyRef.current) {
      setup();
    } else {
      map.once('places-ready', setup);
    }
  }, []);

  // Update route-line geometry/colors whenever fetched routes change.
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapReadyRef.current) return;
    const source = map.getSource(ROUTE_SOURCE_ID) as mapboxgl.GeoJSONSource | undefined;
    if (!source) return;
    source.setData(buildRouteFeatureCollection(routes));
    map.setPaintProperty(ROUTE_LAYER_ID, 'line-color', buildLineColorExpression(routes));
  }, [routes]);

  // Toggle route-line visibility — cheap, no data changes.
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapReadyRef.current || !map.getLayer(ROUTE_LAYER_ID)) return;
    map.setLayoutProperty(ROUTE_LAYER_ID, 'visibility', showRoutes ? 'visible' : 'none');
  }, [showRoutes]);

  // Resize when becoming visible (mobile tab switch)
  useEffect(() => {
    if (visible && mapRef.current) {
      setTimeout(() => mapRef.current?.resize(), 0);
    }
  }, [visible]);

  // Update marker highlight when selection changes — no camera movement,
  // selecting/deselecting a place only opens/closes its card.
  useEffect(() => {
    markersRef.current.forEach((marker, id) => {
      const bubble = marker.getElement().firstElementChild as HTMLElement | null;
      if (!bubble) return;
      const p = places.find((x) => x.id === id);
      const baseColor = p ? DAY_COLORS[(p.day - 1) % DAY_COLORS.length] : '#7c3aed';
      bubble.style.background = id === selectedId ? '#f0abfc' : baseColor;
      bubble.style.transform = id === selectedId ? 'rotate(-45deg) scale(1.2)' : 'rotate(-45deg) scale(1)';
    });

    markersRef.current.forEach((marker, id) => {
      const isOpen = marker.getPopup()?.isOpen();
      if (id === selectedId && !isOpen) marker.togglePopup();
      if (id !== selectedId && isOpen) marker.togglePopup();
    });
  }, [selectedId, places]);

  return { containerRef, showRoutes, toggleRoutes: () => setShowRoutes((s) => !s) };
};
