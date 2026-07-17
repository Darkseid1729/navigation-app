# How Maps Work

> **Document:** `03_MAP_SYSTEM/01_how_maps_work.md`  
> **Purpose:** Teach a software engineer with zero GIS experience how digital web maps work, from the Earth's surface to pixels on a screen.

---

## 1. The Fundamental Problem

The Earth is a three-dimensional sphere. A computer screen is a two-dimensional rectangle.

Displaying the Earth on a screen requires solving three core problems:

1. **Projection** — How do we flatten a sphere onto a flat surface?
2. **Scale** — How do we represent 40,000 km of Earth on a 1500px screen?
3. **Data** — How do we efficiently store and deliver the enormous amount of geographic information needed to draw a map?

Every web mapping system in existence solves these three problems. Different systems solve them in different ways, with different trade-offs.

---

## 2. What Makes a Map "Digital"?

A traditional paper map is a single, static image printed at a fixed scale. A digital map on the web is fundamentally different:

| Property | Paper Map | Digital Web Map |
|---|---|---|
| **Scale** | Fixed (e.g., 1:50,000) | Continuous zoom 0-22 |
| **Panning** | You move the paper | The map canvas moves |
| **Content** | All features always visible | Features appear/disappear by zoom level |
| **Data** | Printed ink | Database of geographic objects |
| **Updates** | Reprinted edition | Near-real-time (OSM updates in hours) |
| **Rendering** | Printing press | GPU (WebGL) |

---

## 3. The Map Tile System

### Why Tiles?

A map of the entire world at street-level detail would be a single image roughly **4 million × 4 million pixels** at zoom level 18. That image would weigh hundreds of gigabytes and would be impossible to load into a browser.

The solution is **tiling**: break the map into many small, square pieces (tiles). The client requests only the tiles it needs to fill the visible screen area.

### The Tile Pyramid

Imagine a pyramid of images:

```
Zoom 0 (1 tile = entire world)
┌───┐
│ 🌍│   1 × 1 = 1 tile total
└───┘

Zoom 1 (4 tiles = entire world)
┌──┬──┐
│  │  │  2 × 2 = 4 tiles total
├──┼──┤
│  │  │
└──┴──┘

Zoom 2 (16 tiles = entire world)
┌──┬──┬──┬──┐
│  │  │  │  │  4 × 4 = 16 tiles total
├──┼──┼──┼──┤
│  │  │  │  │
├──┼──┼──┼──┤
│  │  │  │  │
├──┼──┼──┼──┤
│  │  │  │  │
└──┴──┴──┴──┘
```

At each zoom level `z`, there are `2^z × 2^z` tiles. At zoom 18, there are `2^18 × 2^18 = 68,719,476,736` tiles covering the entire world.

### The XYZ Naming System

Each tile is addressed by three numbers:
- `z` — zoom level
- `x` — column (0 = leftmost, increases eastward)
- `y` — row (0 = topmost, increases southward)

A tile server responds to URLs like:
```
https://tile.openstreetmap.org/{z}/{x}/{y}.png
https://tiles.openfreemap.org/tiles/liberty/{z}/{x}/{y}.pbf
```

### How the Map Library Works

When you pan or zoom the map:
1. MapLibre calculates which tiles are visible in the current viewport
2. It fetches the missing tiles via HTTP
3. As tiles load, they are assembled into a seamless map image
4. Already-loaded tiles are cached in memory and browser cache

---

## 4. Two Types of Tiles

### Raster Tiles (Traditional)
Pre-rendered image files (PNG or JPEG). The server does all the rendering work.

```
Server renders PNG:
┌─────────────────┐
│ 🟩🟩🟫🟫        │
│ ═══════🟦       │  256×256 pixel image
│ 🟩🟩🟩🟩🟦      │
│ ───────         │
└─────────────────┘
         │
    Browser downloads PNG
         │
    Browser draws PNG pixels
```

**Advantages:** Simple, works everywhere, no client rendering needed.  
**Disadvantages:** Cannot restyle, cannot zoom smoothly, large file size.

### Vector Tiles (Modern)
Raw geographic data encoded in a compact binary format (PBF/MVT). The client renders the tiles using its own style rules.

```
Server sends binary data:
{
  road: [{coordinates: [...], type: "highway"}],
  building: [{coordinates: [...], height: 15}],
  label: [{text: "Oxford St", position: [...]}]
}
         │
    Browser downloads binary
         │
    MapLibre decodes data
         │
    GPU renders according to style JSON
    (can be any color, can rotate, can zoom smoothly)
```

**Advantages:** Small file size, restyable, smooth zoom/rotation, 3D possible.  
**Disadvantages:** Requires GPU rendering (WebGL), more complex setup.

**This project uses vector tiles** because MapLibre GL JS is designed for them and OpenFreeMap serves them for free.

---

## 5. Geographic Coordinate Systems

All positions on Earth are described using a coordinate system. The most important ones for this project:

### WGS84 (EPSG:4326) — Geographic Coordinates
- Used by GPS receivers, Nominatim, and OSRM
- Latitude: degrees North (+) or South (-) from equator
- Longitude: degrees East (+) or West (-) from prime meridian
- Range: Latitude -90 to +90, Longitude -180 to +180
- Example: Eiffel Tower = `[48.8584°N, 2.2945°E]`

### Web Mercator (EPSG:3857) — Projected Coordinates
- Used internally by tile servers
- Measures in meters from the center of the Earth projection
- Converts lat/lon to x/y meter values
- Example: Eiffel Tower = `[255,438m east, 6,224,370m north]`
- MapLibre handles this conversion automatically

### Coordinate Order Warning

Different systems use different coordinate ordering:

| System | Order | Example |
|---|---|---|
| WGS84 / GPS standard | `[latitude, longitude]` | `[48.8584, 2.2945]` |
| GeoJSON spec | `[longitude, latitude]` | `[2.2945, 48.8584]` |
| MapLibre API | `[longitude, latitude]` | `[2.2945, 48.8584]` |
| Nominatim response | `lat` and `lon` separately | `lat: "48.8584"`, `lon: "2.2945"` |

> ⚠️ **This is a very common source of bugs.** Always confirm which order an API expects.

---

## 6. Map Rendering Pipeline

Here is what happens from the moment a tile arrives in the browser to pixels appearing on screen:

```
1. HTTP Request
   Browser requests tile: GET /tiles/14/8192/5472.pbf
                                                    │
2. Network Transfer                                 │
   Server sends binary PBF data (~20-50KB)          │
                                                    ▼
3. Web Worker Decodes                              PBF
   MapLibre decodes binary data in background    Binary
   Extracts: coordinates, properties, labels    Data
                                                    │
4. Geometry Processing                             │
   Coordinates converted from tile space to         ▼
   screen space (pixel positions)              Float32Array
   Triangulated for GPU (polygons → triangles)  Buffer
                                                    │
5. GPU Upload                                       │
   Vertex buffers uploaded to WebGL                ▼
   (This happens once per tile)               WebGL Buffer
                                                    │
6. Shader Execution                                 │
   GPU runs vertex shader (positions)              ▼
   GPU runs fragment shader (colors)         Screen Pixels
                                                    │
7. Screen Display                                   │
   Composite with other tiles and layers           ▼
   Apply map style (colors, widths, fonts)    Final Map Image
```

---

## 7. Map Layers and Ordering

A digital map is not one image. It is a stack of layers rendered in order:

```
TOP (rendered last)
┌─────────────────────────────┐
│     User Markers (P1)        │  ← markers always on top
├─────────────────────────────┤
│     Route Line (P2)          │  ← route above roads
├─────────────────────────────┤
│     Road Labels (P3)         │  ← labels readable
├─────────────────────────────┤
│     Roads (P4)               │  ← road lines
├─────────────────────────────┤
│     Buildings (P5)           │  ← building polygons
├─────────────────────────────┤
│     Landuse (P6)             │  ← parks, water, terrain
├─────────────────────────────┤
│     Background (P7)          │  ← base color
└─────────────────────────────┘
BOTTOM (rendered first)
```

In MapLibre, this ordering is defined in the **style JSON document**. The route line is added as a custom layer above the built-in road layer but below the symbol/label layer.

---

## 8. Map Scale and Real-World Measurements

The relationship between screen pixels and real-world meters depends on:
1. The zoom level
2. The latitude (because Web Mercator stretches areas near the poles)

At the equator:
| Zoom | Approximate scale | 1 screen pixel = |
|---|---|---|
| 0 | Global | 156 km |
| 5 | Continental | 5 km |
| 10 | City | 150 m |
| 15 | Street | 5 m |
| 18 | Building | 0.6 m |
| 20 | Room detail | 0.15 m |

This is why we typically route-calculate and navigate at zoom 15-17, and search results at zoom 12-15.

---

## 9. Summary

| Concept | Key Point |
|---|---|
| Projection | Web Mercator flattens the sphere; introduces polar distortion |
| Tiles | 256×256 squares at XYZ coordinates |
| Zoom levels | Each level doubles tile count in each direction |
| Vector tiles | Binary data decoded and styled by the client |
| Coordinate systems | GPS uses WGS84; tiles use Web Mercator |
| GeoJSON order | Always `[longitude, latitude]` in GeoJSON |
| Layers | Maps are a stack of layers rendered in order |

---

**Next:** [Tile System](./02_tile_system.md)
