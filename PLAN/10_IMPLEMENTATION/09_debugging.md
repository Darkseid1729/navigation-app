# Debugging Tools

> **Document:** `10_IMPLEMENTATION/09_debugging.md`  
> **Purpose:** Outline techniques and tools for debugging a location-aware web application.

---

## 1. Browser DevTools Sensors

Testing geolocation error states is difficult without physically turning off your Wi-Fi or entering a basement. Fortunately, Chrome DevTools has a built-in Sensor suite.

### How to access:
1. Open Chrome DevTools (`F12`).
2. Press `Esc` to open the bottom drawer.
3. Click the three dots (More tools) -> **Sensors**.

### What you can do:
- **Location Override:** Set specific Lat/Lon to test routing in different cities.
- **Location Error:** Force the browser to trigger a `POSITION_UNAVAILABLE` error to test your error toast UI.

## 2. Network Throttling

Navigation apps are often used on poor 3G connections while driving.

### How to test:
1. Open Chrome DevTools -> **Network** tab.
2. Change "No throttling" to **"Fast 3G"** or **"Slow 3G"**.
3. Verify that the Search Bar debouncing feels appropriate and that loading spinners appear correctly while waiting for Nominatim to respond.

## 3. MapLibre Debugging

MapLibre has built-in debugging features that are useful for understanding the tile grid.

```typescript
// Add this to Map initialization during development
const map = new maplibregl.Map({
  // ...
  showTileBoundaries: true,
  showCollisionBoxes: true
});
```

- `showTileBoundaries`: Draws the XYZ grid on the map. Useful to see exactly how many tiles the browser is requesting.
- `showCollisionBoxes`: Shows the invisible bounding boxes around text labels. Useful if you notice that some street names are mysteriously disappearing (they are colliding with other elements).

## 4. Bounding Box Visualizer

When testing `map.fitBounds()`, it is sometimes hard to tell if the math is correct, or if the padding is just wrong.

You can temporarily draw the bounding box directly on the map as a polygon to visually confirm your math.

```typescript
import bboxPolygon from '@turf/bbox-polygon';

function debugBbox(map: maplibregl.Map, bounds: [number, number, number, number]) {
  const poly = bboxPolygon(bounds);
  
  map.addSource('debug-bbox', { type: 'geojson', data: poly });
  map.addLayer({
    id: 'debug-bbox-layer',
    type: 'fill',
    source: 'debug-bbox',
    paint: { 'fill-color': 'rgba(255, 0, 0, 0.2)' }
  });
}
```

---

**Previous:** [Testing Strategy](./08_testing.md) | **Next:** [Common Problems](./10_common_problems.md)
