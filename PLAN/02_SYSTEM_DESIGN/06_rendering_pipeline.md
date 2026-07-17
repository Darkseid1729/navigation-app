# Rendering Pipeline

> **Document:** `02_SYSTEM_DESIGN/06_rendering_pipeline.md`  
> **Purpose:** Explain how MapLibre GL JS renders data, specifically focusing on the Source and Layer concepts.

---

## 1. The Separation of Data and Style

MapLibre GL JS relies on a strict architectural separation between **Sources** (the raw data) and **Layers** (how that data is styled and drawn).

You cannot simply say "draw a red line here." You must say:
1. "Here is a GeoJSON LineString." (Add Source)
2. "Take that LineString and draw it as a red line of width 5." (Add Layer)

This separation is incredibly powerful because you can attach multiple styles (layers) to the same data (source). For example, rendering a route line with a white outline requires one data source, but two layers (a wide white line, and a slightly thinner blue line on top).

---

## 2. Sources

A Source tells the map *what* to draw.

### Types of Sources in Our App:

1. **Vector Tile Source (The Basemap):**
   - Configured in the `style.json` from OpenFreeMap.
   - Contains all the roads, buildings, and water bodies for the entire world.

2. **GeoJSON Source (Dynamic App Data):**
   - The user's location dot (`Point`).
   - The destination pin (`Point`).
   - The route path (`LineString`).
   - GeoJSON sources live in browser memory and can be updated instantly via `source.setData()`.

### Example: Adding a GeoJSON Source
```typescript
map.addSource('route-data', {
    type: 'geojson',
    data: {
        type: 'Feature',
        properties: {},
        geometry: {
            type: 'LineString',
            coordinates: [[-74.0, 40.7], [-73.9, 40.8]]
        }
    }
});
```

---

## 3. Layers

A Layer tells the map *how* to draw a specific Source.

### Types of Layers in Our App:

1. **`circle`:** Used to draw the user location dot and the GPS accuracy radius.
2. **`line`:** Used to draw the route path.
3. **`symbol`:** Used to draw icons (like the destination pin) or text labels.

### Example: Adding a Layer to a Source
```typescript
map.addLayer({
    id: 'route-line-layer',
    type: 'line',
    source: 'route-data', // Connects to the source above!
    layout: {
        'line-join': 'round',
        'line-cap': 'round'
    },
    paint: {
        'line-color': '#4285F4',
        'line-width': 5,
        'line-opacity': 0.8
    }
});
```

---

## 4. The Render Loop (Updating Data)

When the user moves, or a new route is calculated, we do **not** remove and re-add layers or sources. This would cause flickering and drop frames.

Instead, we update the data inside the existing source. MapLibre's render loop detects this change and redraws the associated layers at 60fps.

### Example: Updating User Location Smoothly
```typescript
// Initial setup (done once)
map.addSource('user', { type: 'geojson', data: pointData });
map.addLayer({ id: 'user-dot', type: 'circle', source: 'user', ... });

// Later, when GPS updates:
const userSource = map.getSource('user') as maplibregl.GeoJSONSource;

// Simply call setData. The layer updates automatically.
userSource.setData(newPointData);
```

---

## 5. Layer Ordering (z-index)

In WebGL, there is no CSS `z-index`. The order in which layers are added to the map determines their draw order.

Layers added first are drawn at the bottom. Layers added last are drawn on top.

**Our rendering stack (bottom to top):**
1. Basemap (Land, Water)
2. Basemap (Roads)
3. GPS Accuracy Circle (Semi-transparent)
4. Route Line (Outline/Shadow layer)
5. Route Line (Core colored layer)
6. Basemap (Labels - Street names need to sit on top of the route line!)
7. Destination Marker
8. User Location Dot

*Note on labels:* MapLibre allows you to specify a `beforeId` when adding a layer, letting you slip the route line *underneath* the street name labels, which is a hallmark of premium navigation design.

```typescript
// Insert route layer BELOW the 'waterway-label' layer
map.addLayer(routeLayerObject, 'waterway-label');
```

---

**Previous:** [Navigation Flow](./05_navigation_flow.md) | **Next:** [API Calls](./07_api_calls.md)
