# Coordinate Systems & The Lon/Lat Trap

> **Document:** `03_MAP_SYSTEM/06_coordinate_system.md`  
> **Purpose:** Clarify the WGS84 standard and explicitly warn about the notorious Longitude/Latitude ordering trap that causes 90% of mapping bugs.

---

## 1. The Standard: WGS84 (EPSG:4326)

Whenever we talk about geographic coordinates in our application, we are using the **WGS84** standard (World Geodetic System 1984). This is the standard used by the Global Positioning System (GPS), OpenStreetMap, and almost all consumer hardware.

- **Latitude (Y-axis):** Distance North or South of the Equator. Ranges from `-90` (South Pole) to `+90` (North Pole).
- **Longitude (X-axis):** Distance East or West of the Prime Meridian (Greenwich). Ranges from `-180` to `+180`.

Example: The Eiffel Tower is at Latitude `48.8584`, Longitude `2.2945`.

---

## 2. The Greatest Trap in Web Mapping

If there is one thing you must memorize when building a GIS application, it is this: **Different systems expect coordinate pairs in different orders.**

This inconsistency is the source of more bugs, crashed apps, and maps zooming to the middle of the ocean than any other technical issue.

### 2.1 The Latitude-First Camp (Lat, Lon)
Historically, humans say "Latitude and Longitude." Therefore, many older systems and general-purpose APIs use `[lat, lon]` arrays or `lat/lon` parameters.
- **Browser Geolocation API:** `position.coords.latitude`, `position.coords.longitude`
- **Nominatim API:** `lat`, `lon` strings in the JSON response
- **Leaflet.js:** `[lat, lon]` arrays
- **Google Maps JS API:** `new google.maps.LatLng(lat, lon)`

### 2.2 The Longitude-First Camp (Lon, Lat)
Mathematically, Longitude is the X-axis (horizontal) and Latitude is the Y-axis (vertical). Standard math convention dictates `[x, y]`. Therefore, modern geospatial standards and math-heavy libraries use `[lon, lat]`.
- **GeoJSON Standard:** Strictly `[lon, lat]`
- **MapLibre GL JS:** Strictly `[lon, lat]` arrays
- **OSRM API:** Expects `{lon},{lat}` in the URL path
- **PostGIS:** Point constructors expect `(X, Y)` which means `(Lon, Lat)`

---

## 3. How to Avoid the Trap

In this application, passing a `[lat, lon]` array to MapLibre will instantly cause the map to fly to the wrong side of the world (likely the ocean) and potentially crash the routing engine.

### Rule 1: Never Use Bare Arrays for State
Do not store coordinates in your React state as `[number, number]` unless it is strictly scoped to a GeoJSON object. If you do, you will forget which number is which.

**BAD:**
```typescript
const [userPos, setUserPos] = useState<[number, number]>([0,0]);
```

**GOOD:**
```typescript
interface Coordinates {
  latitude: number;
  longitude: number;
}
const [userPos, setUserPos] = useState<Coordinates>({ latitude: 0, longitude: 0 });
```

### Rule 2: Translate at the Boundaries
When communicating with a library or API that requires an array, construct the array at the very last second.

```typescript
// Sending coordinates to MapLibre (Requires Lon, Lat)
map.flyTo({ center: [userPos.longitude, userPos.latitude] });

// Sending coordinates to OSRM (Requires Lon, Lat)
const url = `/route/v1/driving/${userPos.longitude},${userPos.latitude}...`;
```

### Rule 3: Strongly Type GeoJSON
When working with GeoJSON, use a type system (like `@types/geojson`) to enforce that the structure is correct, but remember that the type checker *cannot* verify the order of the numbers inside the tuple. You must be vigilant.

```typescript
// GeoJSON strictly requires Longitude (X) first, Latitude (Y) second.
const feature: GeoJSON.Feature<GeoJSON.Point> = {
  type: "Feature",
  geometry: {
    type: "Point",
    coordinates: [longitude, latitude] // DO NOT MESS THIS UP
  }
};
```

---

**Previous:** [Web Mercator Projection](./05_projection.md) | **Next:** [Zoom Levels](./07_zoom_levels.md)
