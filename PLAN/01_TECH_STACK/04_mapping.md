# Mapping Technology Stack

> **Document:** `01_TECH_STACK/04_mapping.md`  
> **Purpose:** Detail the mapping rendering library and tile provider, and justify their selection.

---

## 1. The Rendering Engine: MapLibre GL JS

MapLibre GL JS is an open-source, WebGL-based library for rendering interactive maps from vector tiles.

### 1.1 History and Lineage
Mapbox GL JS was the industry standard for vector map rendering. In 2020, Mapbox changed their licensing from open-source to proprietary. In response, the open-source community forked the last open version of Mapbox GL JS and created **MapLibre GL JS**. It is now maintained by a strong community and backed by major organizations (AWS, Meta, Microsoft).

### 1.2 Why MapLibre over Leaflet?
Leaflet is a phenomenal library, but it was designed in the era of **Raster Tiles** (static PNG images) and uses the DOM/Canvas for rendering.

For a modern navigation app, we require:
- **Vector Tiles:** Rendering lines, polygons, and labels dynamically on the client.
- **Hardware Acceleration:** Using the device's GPU (WebGL) to achieve 60fps panning and zooming.
- **Dynamic Rotation:** In navigation, the map often rotates to face the direction of travel. Raster tiles look terrible when rotated because the text labels rotate upside down. Vector tiles rotate the geometry but keep the text upright.

MapLibre natively handles all of these requirements efficiently.

---

## 2. The Data Source: OpenStreetMap (OSM)

OpenStreetMap is the "Wikipedia of maps"—a collaborative project to create a free editable map of the world.

### 2.1 Why OSM?
Commercial data sources (Google, TomTom, HERE) charge significantly for access to their map data and strictly prohibit caching or storing it. OSM provides its entire database for free under the Open Database License (ODbL). Every service in our stack (routing, geocoding, and map tiles) derives its data from OSM, ensuring visual and functional consistency.

---

## 3. The Tile Provider: OpenFreeMap

While OSM provides the raw data, that data must be converted into **Vector Tiles** (MVT format) and hosted on a CDN to be usable by MapLibre.

### 3.1 The Problem with Tile Providers
Hosting vector tiles globally is expensive. Mapbox and MapTiler charge for this service. The official OSM tile server only provides Raster (PNG) tiles, not Vector tiles, and places strict rate limits on usage.

### 3.2 The OpenFreeMap Solution
OpenFreeMap (`openfreemap.org`) is a community project that provides entirely free, public hosting of OpenStreetMap vector tiles.

- **No API Keys:** You simply point MapLibre to their style URL.
- **No Rate Limits:** Free for both development and production.
- **MapLibre Native:** Their styles are pre-configured to work perfectly with MapLibre GL JS.

```javascript
// Initialization is as simple as:
const map = new maplibregl.Map({
    container: 'map',
    style: 'https://tiles.openfreemap.org/styles/liberty', // Uses OpenFreeMap
    center: [0, 0],
    zoom: 2
});
```

---

## 4. Summary of Mapping Flow

1. **OpenStreetMap** volunteers map the world.
2. **OpenFreeMap** downloads that data, packages it into binary Vector Tiles, and hosts them on a global CDN.
3. **MapLibre GL JS** (in our React app) fetches those tiles over HTTP, reads the vector data, and uses the device's GPU to draw the map on the screen.

---

**Previous:** [Backend Stack](./03_backend.md) | **Next:** [Geocoding Tech](./05_geocoding.md)
