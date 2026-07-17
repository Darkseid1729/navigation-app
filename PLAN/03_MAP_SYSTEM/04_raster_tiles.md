# Raster Tiles

> **Document:** `03_MAP_SYSTEM/04_raster_tiles.md`  
> **Purpose:** Briefly explain raster tiles and when they are still used today, despite the dominance of vector tiles.

---

## 1. What Are Raster Tiles?

As covered in the previous document, Raster Tiles are pre-rendered image files (usually PNG or JPEG), typically 256x256 pixels in size. They are static images where map data (roads, terrain, labels) are flattened into pixels on a server before being sent to the browser.

## 2. When Are Raster Tiles Still Used?

Although our core navigation map relies entirely on Vector Tiles, there are specific scenarios where Raster Tiles are still the optimal or only choice:

### 2.1 Satellite Imagery
You cannot vectorize a photograph. If a user toggles the map to "Satellite View," the application must fetch raster tiles (usually JPEGs for better photographic compression). MapLibre handles this perfectly well—it simply paints the images onto the WebGL canvas.

### 2.2 Weather Radar
Live weather radar (precipitation intensity) is usually delivered as semi-transparent raster tiles overlaying the basemap.

### 2.3 Legacy Systems & Print
Many older Geographic Information Systems (GIS) deployed by governments or academic institutions only output raster layers via WMS (Web Map Service). Furthermore, if the goal is to generate a static PDF for printing, raster rendering engines are often preferred.

## 3. Implementing Raster Tiles in MapLibre

If we were to add a Satellite toggle to our app in a future phase, it would look like this:

```typescript
// Adding a Raster Source
map.addSource('satellite-tiles', {
    type: 'raster',
    tiles: [
        'https://api.example.com/satellite/{z}/{x}/{y}.jpg'
    ],
    tileSize: 256
});

// Adding a Raster Layer
map.addLayer({
    id: 'satellite-layer',
    type: 'raster',
    source: 'satellite-tiles',
    paint: {
        'raster-opacity': 1.0 // Fully opaque
    }
}, 'user-location-point'); // Place it below UI elements
```

## 4. Why We Avoid Them in MVP

For our Basic Navigation App MVP, we strictly avoid Raster Tiles because:
1. **No Free Global Satellite Providers:** Unlike OpenFreeMap (which provides free global vector tiles), hosting and serving high-resolution satellite imagery is astronomically expensive. There are no reliable, free, un-watermarked satellite tile providers suitable for public use.
2. **Performance:** Mixing heavy raster imagery with high-speed navigation panning/rotating degrades battery life and frame rates on lower-end devices.

---

**Previous:** [Vector Tiles](./03_vector_tiles.md) | **Next:** [Web Mercator Projection](./05_projection.md)
