# Web Mercator Projection

> **Document:** `03_MAP_SYSTEM/05_projection.md`  
> **Purpose:** Explain why maps need projections, what Web Mercator is, how it works mathematically, and what its limitations are.

---

## 1. The Core Problem: Projecting a Sphere onto a Flat Surface

The Earth is approximately a sphere (technically an oblate spheroid — slightly flattened at the poles). A computer screen is a flat rectangle. To display a map, we must perform a **projection** — a mathematical transformation from 3D sphere coordinates to 2D flat coordinates.

**There is no perfect projection.** Every flat map distorts the Earth in some way. All projections introduce one or more of these distortions:

| Distortion Type | Description |
|---|---|
| **Shape** | Land masses appear stretched or squished |
| **Area** | Countries appear larger or smaller than they are |
| **Distance** | Distances between points are not uniform |
| **Direction** | Angles between directions are distorted |

The choice of projection determines which distortion you accept in exchange for which property you preserve.

---

## 2. Why Web Mercator Was Chosen for Web Maps

The **Web Mercator projection** (EPSG:3857) was chosen for web mapping by Google (in 2005 for Google Maps) and subsequently adopted by OpenStreetMap, Bing Maps, and every major web mapping provider.

### Reasons for Its Adoption

| Reason | Explanation |
|---|---|
| **Conformal** | Preserves local shapes and angles. North is always "up." |
| **Computationally simple** | The transformation formula is extremely fast to compute |
| **Square tiles** | At any zoom level, tiles are perfect squares, simplifying caching |
| **Navigation-friendly** | A straight line on the map roughly corresponds to a constant bearing |
| **Consistent appearance** | Maps look "as expected" to most users (continents look right) |

### What It Sacrifices

| Problem | Example |
|---|---|
| **Area distortion** | Greenland appears larger than Africa. In reality, Africa is 14× bigger. |
| **Polar regions unusable** | Near the poles, distortion becomes infinite. OSM cuts off at ~85° latitude. |
| **Not suitable for measurement** | Distances measured on a Mercator map are incorrect |

---

## 3. The Mercator Projection vs. Web Mercator

| Property | Mercator (Traditional) | Web Mercator (EPSG:3857) |
|---|---|---|
| Earth model | Ellipsoid (WGS84) | Sphere |
| Standard | EPSG:4326 projection | EPSG:3857 |
| Accuracy | High (correct at ellipsoidal scale) | Slightly less accurate |
| Speed | Slower (ellipsoid math) | Faster (sphere math) |
| Used by | Nautical charts, professional GIS | All web maps |

Web Mercator treats the Earth as a **perfect sphere** even though it's actually an oblate spheroid. This introduces a small positional error (up to ~22km near the poles), but this is acceptable for most web mapping use cases.

---

## 4. The Mathematical Transformation

### WGS84 → Web Mercator (Forward Projection)

Converting geographic coordinates (latitude `φ`, longitude `λ`) in degrees to Web Mercator meters (x, y):

```
Constants:
  R = 6,378,137 meters (Earth's equatorial radius)
  
Formulas:
  x = R × λ_radians
    = R × λ_degrees × (π / 180)

  y = R × ln(tan(π/4 + φ_radians/2))
    = R × ln(tan(π/4 + φ_degrees × (π/180) / 2))
```

**Example — Eiffel Tower:**
```
Input:  lat = 48.8584°, lon = 2.2945°

λ_radians = 2.2945 × (π / 180) = 0.04004 rad
φ_radians = 48.8584 × (π / 180) = 0.85294 rad

x = 6,378,137 × 0.04004 = 255,420 meters east
y = 6,378,137 × ln(tan(π/4 + 0.85294/2))
  = 6,378,137 × ln(tan(1.2836))
  = 6,378,137 × ln(3.6328)
  = 6,378,137 × 1.2903
  = 8,228,432 meters north
```

### Web Mercator → WGS84 (Inverse Projection)

```
Formulas:
  λ_degrees = (x / R) × (180 / π)

  φ_degrees = (2 × atan(exp(y / R)) - π/2) × (180 / π)
```

> In practice, you never need to do these calculations manually. MapLibre GL JS handles all projection conversions internally. These formulas are provided for conceptual understanding.

---

## 5. The Tile Coordinate System

Web Mercator is the foundation of the tile coordinate system. The projection defines that:

- The **entire world** maps to a square ranging from -20,037,508m to +20,037,508m in both x and y
- This square is divided into tiles using the XYZ system

```
Web Mercator bounds:
┌─────────────────────────────────┐
│  (-20037508m, +20037508m)       │
│   (180°W, ~85.05°N)             │
│                                 │
│                                 │
│           World                 │
│                                 │
│                                 │
│           (+20037508m, -20037508m) │
│               (180°E, ~85.05°S) │
└─────────────────────────────────┘
```

At zoom level z, the tile grid is 2^z × 2^z. Each tile covers:
- Width: `(2 × 20037508) / 2^z` meters
- Height: `(2 × 20037508) / 2^z` meters

---

## 6. Why This Matters for Our Application

### MapLibre Handles It Automatically

MapLibre GL JS understands both coordinate systems and handles the conversion:
- You provide coordinates in WGS84 (lat/lon degrees) for everything you do in JavaScript
- MapLibre internally converts to Web Mercator for tile loading and rendering

```typescript
// You write this (WGS84 degrees):
map.flyTo({ center: [2.2945, 48.8584] }); // [lon, lat]

// MapLibre internally converts to Web Mercator meters for rendering
// You never see or need the meter values
```

### GPS and API Coordinates Are WGS84

All coordinates in our application are in WGS84:
- GPS position from Geolocation API: WGS84 degrees
- OSRM route coordinates: WGS84 degrees (GeoJSON)
- Nominatim results: WGS84 degrees (`lat`, `lon` strings)

You do not need to convert anything manually.

### Distance Calculations Must Account for Projection

If you measure distance by calculating pixel differences on the map, you will get incorrect results — especially at high latitudes where the distortion is significant.

Instead, always use geodesic (great-circle) distance formulas for real-world measurements:

```typescript
// Haversine formula for geodesic distance
function haversineDistance(
  lat1: number, lon1: number,
  lat2: number, lon2: number
): number {
  const R = 6371e3; // Earth radius in meters
  const φ1 = lat1 * Math.PI / 180;
  const φ2 = lat2 * Math.PI / 180;
  const Δφ = (lat2 - lat1) * Math.PI / 180;
  const Δλ = (lon2 - lon1) * Math.PI / 180;
  
  const a = Math.sin(Δφ/2) * Math.sin(Δφ/2) +
            Math.cos(φ1) * Math.cos(φ2) *
            Math.sin(Δλ/2) * Math.sin(Δλ/2);
  
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  
  return R * c; // Distance in meters
}
```

This is used in our navigation logic to determine when the user is close to the next waypoint.

---

## 7. The Polar Exclusion Zone

Web Mercator cannot represent latitudes beyond approximately **±85.051°**. As latitude approaches ±90°, the y coordinate approaches ±infinity.

```
Latitude 85°N  → y = 20,037,508m  (map edge)
Latitude 89°N  → y = 30,240,721m  (beyond map!)
Latitude 90°N  → y = ∞            (undefined)
```

OpenStreetMap and all web mapping services simply exclude these polar regions, which contain no roads anyway (just ice).

---

## 8. Alternative Projections (Not Used Here)

| Projection | Best For | Why Not Web Maps |
|---|---|---|
| Robinson | General world maps | Not conformal |
| Mollweide | Area-correct world maps | Not conformal |
| Winkel Tripel | Balanced all-purpose | Complex math |
| UTM (Universal Transverse Mercator) | Regional surveying | Not global |
| Albers Equal Area | US maps showing area correctly | Doesn't tile well |

---

## 9. Summary

| Concept | Key Point |
|---|---|
| Why projection is needed | Earth is 3D, screens are 2D |
| Web Mercator | EPSG:3857, sphere model, preserves angles |
| Key distortion | Areas are distorted — poles are massively enlarged |
| Tile grid foundation | Projection makes world into perfect square for tiling |
| In practice | MapLibre handles all conversion — you use WGS84 degrees |
| Distance calculation | Use Haversine formula, not pixel distances |

---

**Previous:** [Raster Tiles](./04_raster_tiles.md) | **Next:** [Coordinate System](./06_coordinate_system.md)
