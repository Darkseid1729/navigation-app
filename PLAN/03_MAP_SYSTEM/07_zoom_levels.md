# Zoom Levels and Scale

> **Document:** `03_MAP_SYSTEM/07_zoom_levels.md`  
> **Purpose:** Define standard zoom levels and explain how zoom scale affects both the map rendering and the application's UX.

---

## 1. What is a Zoom Level?

In web mapping, zoom levels are integers (or floats in vector maps) that dictate the scale of the map. The standard Web Mercator tile grid uses zoom levels ranging from 0 (entire world) to roughly 22 (centimeter-level detail).

Because vector maps (like MapLibre) calculate scale mathematically on the GPU, they support fractional zoom levels (e.g., `14.65`), allowing for perfectly smooth, continuous zooming.

---

## 2. Standard Zoom Level Guide

When designing the application logic (e.g., setting the camera `flyTo` zoom, or defining bounding box padding), refer to this table:

| Zoom Level | Visual Scale | Common Use Case |
|---|---|---|
| **0** | Entire World | Rarely used directly |
| **2 - 3** | Continents | Initial load state for the app |
| **4 - 6** | Countries/States | Viewing cross-country routes |
| **7 - 9** | Regions/Counties | Interstate travel |
| **10 - 12** | City / Metro Area | Searching for neighborhoods |
| **13 - 14** | Suburbs / Villages | Viewing search results (Point of Interest) |
| **15** | Street Level | **Standard zoom when a user clicks "Find Me"** |
| **16 - 17** | Block / Building | **Standard zoom for active navigation** |
| **18+** | House / Footpath | Only needed for pedestrian routing |

---

## 3. How Zoom Affects Rendering (Style.json)

The zoom level doesn't just zoom the camera in; it fundamentally changes *what* is drawn on the screen.

The `style.json` file from OpenFreeMap uses **Zoom-Dependent Styling**.

### Example Style Logic:
- **z < 5:** Draw country borders and major highways (Interstates). Hide minor roads and all street names.
- **z = 10:** Start drawing secondary roads (Arterials). Show city names.
- **z = 15:** Draw local residential streets. Show street name labels.
- **z = 16:** Draw building footprints and house numbers.

If MapLibre tried to draw every minor street and building footprint at zoom level 5, the map would be a solid black blob and the browser would crash trying to render millions of polygons.

---

## 4. Zoom Logic in Our Application

We define specific zoom behaviors in our constants to ensure a consistent user experience.

```typescript
// src/constants/config.ts

export const CONFIG = {
  // When the app first loads, show the whole world
  DEFAULT_CENTER: [0, 20], 
  DEFAULT_ZOOM: 2,         
  
  // When the user clicks "Find Me", zoom in enough to see their street
  LOCATION_ZOOM: 15,       
  
  // When active navigation starts, zoom in tight to see the road clearly
  NAVIGATION_ZOOM: 16.5,   
};
```

### 4.1 Bounding Boxes (fitBounds)

When the user searches for a destination, or we calculate a route, we often do not know exactly what zoom level to use. A route from NY to LA needs zoom 4. A route from the living room to the grocery store needs zoom 14.

Instead of hardcoding a zoom level, we calculate a **Bounding Box** (a rectangle enclosing all coordinates of the route) and tell MapLibre to "fit this box on the screen." MapLibre calculates the appropriate zoom level automatically.

```typescript
// Fit the map to a route geometry
const bbox = turf.bbox(routeGeometry); // [minLon, minLat, maxLon, maxLat]

map.fitBounds(bbox, {
  padding: 50, // pixels of padding around the edges
  duration: 1000 // animate smoothly
});
```

---

**Previous:** [Coordinate Systems](./06_coordinate_system.md) | **Next:** [Rendering Architecture](./08_rendering.md)
