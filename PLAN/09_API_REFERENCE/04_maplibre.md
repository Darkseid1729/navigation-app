# MapLibre GL JS API Reference

> **Document:** `09_API_REFERENCE/04_maplibre.md`  
> **Purpose:** Cheat sheet for common MapLibre methods used in the application.

---

## 1. Initialization

```typescript
import maplibregl from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';

const map = new maplibregl.Map({
  container: 'map-div-id', // ID of the HTML element
  style: 'https://tiles.openfreemap.org/styles/liberty',
  center: [lng, lat], // Starting position [lng, lat]
  zoom: 12, // Starting zoom
  pitch: 0, // Tilt in degrees
  bearing: 0 // Rotation in degrees
});
```

## 2. Camera Controls

All camera methods accept coordinates in `[lng, lat]` format.

```typescript
// Instant jump
map.jumpTo({ center: [lng, lat], zoom: 14 });

// Smooth animated flight
map.flyTo({ 
  center: [lng, lat], 
  zoom: 15,
  duration: 2000,
  essential: true // Ensures animation happens even if user prefers reduced motion
});

// Linear slide (best for GPS tracking)
map.easeTo({
  center: [lng, lat],
  bearing: 45, // Rotate to face North-East
  pitch: 60,   // Tilt for 3D effect
  duration: 1000 // Match the GPS update frequency
});

// Fit map to a specific area (GeoJSON bounding box)
map.fitBounds([minLng, minLat, maxLng, maxLat], {
  padding: { top: 50, bottom: 50, left: 50, right: 50 },
  duration: 1000
});
```

## 3. Source and Layer Management

### Adding a GeoJSON Source
```typescript
map.addSource('route-source', {
  type: 'geojson',
  data: {
    type: 'Feature',
    properties: {},
    geometry: {
        type: 'LineString',
        coordinates: [[-74, 40], [-73, 40]]
    }
  }
});
```

### Adding a Line Layer (Routing)
```typescript
map.addLayer({
  id: 'route-layer',
  type: 'line',
  source: 'route-source',
  layout: {
    'line-join': 'round',
    'line-cap': 'round'
  },
  paint: {
    'line-color': '#2563eb',
    'line-width': 6,
    'line-opacity': 0.8
  }
});
```

### Adding a Circle Layer (User Location)
```typescript
map.addLayer({
  id: 'user-location-layer',
  type: 'circle',
  source: 'user-source',
  paint: {
    'circle-radius': 8,
    'circle-color': '#2563eb',
    'circle-stroke-width': 2,
    'circle-stroke-color': '#ffffff'
  }
});
```

### Updating Existing Data (The Golden Rule)
Never remove and re-add layers/sources to update data. Get the source and call `setData()`.

```typescript
const source = map.getSource('user-source') as maplibregl.GeoJSONSource;
if (source) {
  source.setData(newGeoJsonData);
}
```

---

**Previous:** [OSRM API](./03_osrm.md) | **Next:** [Request Examples](./05_request_examples.md)
