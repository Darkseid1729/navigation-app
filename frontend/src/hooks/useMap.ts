import { useEffect, useRef, useState } from 'react';
import type { RefObject } from 'react';
import type { FeatureCollection, LineString } from 'geojson';
import maplibregl from 'maplibre-gl';
import { CONFIG } from '../constants/config';
import type { BoundingBox } from '../types/map';

export function useMap(
  containerRef: RefObject<HTMLDivElement | null>,
  onMapClick?: (lat: number, lon: number) => void
) {
  const mapRef = useRef<maplibregl.Map | null>(null);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    if (mapRef.current || !containerRef.current) return;

    mapRef.current = new maplibregl.Map({
      container: containerRef.current,
      style: import.meta.env.VITE_MAP_STYLE_URL || 'https://tiles.openfreemap.org/styles/liberty',
      center: CONFIG.DEFAULT_CENTER,
      zoom: CONFIG.DEFAULT_ZOOM,
    });

    mapRef.current.on('load', () => {
      setIsLoaded(true);
    });

    if (onMapClick) {
      mapRef.current.on('click', (e) => {
        onMapClick(e.lngLat.lat, e.lngLat.lng);
      });
    }

    return () => {
      mapRef.current?.remove();
      mapRef.current = null;
    };
  }, []);

  const flyTo = (lat: number, lon: number, zoom?: number) => {
    if (!mapRef.current) return;
    mapRef.current.flyTo({ center: [lon, lat], zoom, essential: true });
  };

  const easeTo = (lat: number, lon: number, bearing: number, pitch: number) => {
    if (!mapRef.current) return;
    mapRef.current.easeTo({
      center: [lon, lat],
      bearing,
      pitch,
      duration: 1000
    });
  };

  const fitBounds = (bbox: BoundingBox) => {
    if (!mapRef.current) return;
    mapRef.current.fitBounds(bbox, {
      padding: 50,
      duration: 1000
    });
  };

  const drawUserLocation = (lat: number, lon: number, accuracy: number) => {
    if (!mapRef.current || !isLoaded) return;
    
    const map = mapRef.current;
    
    const geoJsonData: FeatureCollection = {
      type: 'FeatureCollection',
      features: [{
        type: 'Feature',
        properties: {},
        geometry: {
          type: 'Point',
          coordinates: [lon, lat]
        }
      }]
    };

    const source = map.getSource('user-location') as maplibregl.GeoJSONSource;
    if (source) {
      source.setData(geoJsonData);
    } else {
      map.addSource('user-location', {
        type: 'geojson',
        data: geoJsonData
      });

      const safeAccuracy = typeof accuracy === 'number' && !isNaN(accuracy) && accuracy > 0 ? accuracy : 15;

      // The accuracy circle
      map.addLayer({
        id: 'user-location-accuracy-layer',
        type: 'circle',
        source: 'user-location',
        paint: {
          'circle-radius': [
            'interpolate', ['exponential', 2], ['zoom'],
            0, 0,
            20, safeAccuracy // Rough approximation of meters to pixels at zoom 20
          ],
          'circle-color': CONFIG.ACCURACY_CIRCLE_COLOR,
        }
      });

      // The location dot
      map.addLayer({
        id: 'user-location-dot-layer',
        type: 'circle',
        source: 'user-location',
        paint: {
          'circle-radius': 8,
          'circle-color': CONFIG.LOCATION_COLOR,
          'circle-stroke-width': 3,
          'circle-stroke-color': '#ffffff'
        }
      });
    }
  };

  const drawDestinationMarker = (lat: number, lon: number) => {
    if (!mapRef.current || !isLoaded) return;
    const map = mapRef.current;

    const geoJsonData: FeatureCollection = {
      type: 'FeatureCollection',
      features: [{
        type: 'Feature',
        properties: {},
        geometry: {
          type: 'Point',
          coordinates: [lon, lat]
        }
      }]
    };

    const source = map.getSource('destination-location') as maplibregl.GeoJSONSource;
    if (source) {
      source.setData(geoJsonData);
    } else {
      map.addSource('destination-location', {
        type: 'geojson',
        data: geoJsonData
      });

      map.addLayer({
        id: 'destination-location-dot-layer',
        type: 'circle',
        source: 'destination-location',
        paint: {
          'circle-radius': 8,
          'circle-color': CONFIG.DESTINATION_COLOR,
          'circle-stroke-width': 3,
          'circle-stroke-color': '#ffffff'
        }
      });
    }
  };

  const drawRoute = (geometry: LineString) => {
    if (!mapRef.current || !isLoaded) return;
    const map = mapRef.current;

    const source = map.getSource('route') as maplibregl.GeoJSONSource;
    if (source) {
      source.setData(geometry);
    } else {
      map.addSource('route', {
        type: 'geojson',
        data: geometry
      });

      // Shadow layer
      map.addLayer({
        id: 'route-shadow',
        type: 'line',
        source: 'route',
        layout: {
          'line-join': 'round',
          'line-cap': 'round'
        },
        paint: {
          'line-color': '#1e3a8a', // dark blue
          'line-width': 10,
          'line-opacity': 0.5
        }
      });

      // Main route layer
      map.addLayer({
        id: 'route-main',
        type: 'line',
        source: 'route',
        layout: {
          'line-join': 'round',
          'line-cap': 'round'
        },
        paint: {
          'line-color': CONFIG.ROUTE_COLOR,
          'line-width': 6
        }
      });
    }
  };

  const clearRoute = () => {
    if (!mapRef.current || !isLoaded) return;
    const map = mapRef.current;
    
    const source = map.getSource('route') as maplibregl.GeoJSONSource;
    if (source) {
      source.setData({
        type: 'FeatureCollection',
        features: []
      });
    }
  };

  return {
    mapRef,
    isLoaded,
    flyTo,
    easeTo,
    fitBounds,
    drawUserLocation,
    drawDestinationMarker,
    drawRoute,
    clearRoute
  };
}
