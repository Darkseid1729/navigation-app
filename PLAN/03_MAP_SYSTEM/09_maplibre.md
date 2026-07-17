# Understanding MapLibre GL JS

> **Document:** `03_MAP_SYSTEM/09_maplibre.md`  
> **Purpose:** Deep dive into the MapLibre GL JS API, its lifecycle, and how to safely integrate it with React.

---

## 1. The MapLibre Paradigm

MapLibre is a stateful, imperative, WebGL-based library. 
- **Stateful:** It maintains its own internal state of the camera (center, zoom, pitch, bearing) and the data sources.
- **Imperative:** You tell it what to do by calling methods (`map.addLayer()`, `map.flyTo()`), not by passing declarative props.

Because React is declarative (UI is a function of state), integrating MapLibre requires a specific pattern using `useRef` and `useEffect`.

---

## 2. React Integration Pattern

### 2.1 The Container
MapLibre needs an empty HTML `<div>` to attach its WebGL `<canvas>` to. This div must have a defined height and width in CSS, or the map will render as 0 pixels high.

```tsx
const mapContainer = useRef<HTMLDivElement>(null);

return <div ref={mapContainer} className="w-full h-full" />;
```

### 2.2 Initialization
The map must only be initialized **once**. If a React component re-renders and re-initializes the map, you will create a massive memory leak and crash the browser context.

```typescript
const map = useRef<maplibregl.Map | null>(null);

useEffect(() => {
  // Prevent double initialization
  if (map.current) return; 
  
  map.current = new maplibregl.Map({
    container: mapContainer.current!,
    style: 'https://tiles.openfreemap.org/styles/liberty',
    center: [0, 0],
    zoom: 2
  });

  // Cleanup on unmount!
  return () => {
    map.current?.remove();
    map.current = null;
  };
}, []);
```

---

## 3. The Lifecycle Event: `'load'`

You cannot add sources or layers to the map immediately after calling `new maplibregl.Map()`. The map must first fetch the `style.json`, parse it, and initialize the WebGL context.

You must wait for the `load` event.

```typescript
map.current.on('load', () => {
  // Safe to add sources and layers here
  setIsMapLoaded(true);
});
```

Any function that attempts to update the map (like `updateUserLocation` or `drawRoute`) must first check if the map is loaded.

---

## 4. Camera Control

The "Camera" is what determines what part of the map is visible.

### 4.1 Jump To (Instant)
```typescript
map.jumpTo({ center: [-74, 40], zoom: 15 });
```

### 4.2 Fly To (Animated)
The preferred method for moving the map. It calculates a smooth parabolic trajectory (zooming out slightly, moving, then zooming back in).
```typescript
map.flyTo({ 
  center: [-74, 40], 
  zoom: 15,
  speed: 1.2 // Animation speed
});
```

### 4.3 Ease To (Animated, no zoom-out)
Best used during active navigation. If the user is driving, we don't want the map to zoom out and in every time the GPS updates. We just want it to slide to the new coordinate.
```typescript
map.easeTo({
  center: [newLon, newLat],
  bearing: newHeading, // Rotate map
  pitch: 60,           // Tilt map
  duration: 1000       // 1 second transition
});
```

---

## 5. Adding Data (The "Add or Update" Pattern)

Because React components re-render, a common bug is trying to add a source that already exists (`Error: Source already exists`).

You must use the **Add or Update** pattern:

```typescript
function drawRoute(geoJsonData: GeoJSON.LineString) {
  const map = mapRef.current;
  if (!map) return;
  
  const sourceId = 'route-source';
  
  // 1. Check if source exists
  if (map.getSource(sourceId)) {
    // 2. UPDATE existing source
    (map.getSource(sourceId) as maplibregl.GeoJSONSource).setData(geoJsonData);
  } else {
    // 3. ADD new source and layer
    map.addSource(sourceId, {
      type: 'geojson',
      data: geoJsonData
    });
    
    map.addLayer({
      id: 'route-layer',
      type: 'line',
      source: sourceId,
      paint: { 'line-color': 'blue', 'line-width': 5 }
    });
  }
}
```

---

**Previous:** [Rendering Architecture](./08_rendering.md) | **Next:** [OpenStreetMap](./10_openstreetmap.md)
