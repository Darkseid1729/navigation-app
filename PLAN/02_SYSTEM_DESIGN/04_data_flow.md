# Data Flow Architecture

> **Document:** `02_SYSTEM_DESIGN/04_data_flow.md`  
> **Purpose:** Map exactly how data moves through the application, focusing on transformations between API formats and internal state.

---

## 1. The Core Data Entities

The application revolves around three core data entities:

1. **Location:** `[longitude, latitude]` and accuracy (from GPS).
2. **Place:** Address string, name, and `[longitude, latitude]` (from Nominatim).
3. **Route:** Geometry (GeoJSON LineString), distance, duration, and steps (from OSRM).

---

## 2. Location Data Flow (GPS → UI)

This pipeline transforms raw hardware sensor data into a visual map element.

```
1. Hardware Sensor (GPS Chip)
   Outputs NMEA sentences or proprietary binary to OS.

2. OS Location Services
   Fuses GPS + Wi-Fi. Outputs WGS84 coordinates to Browser.

3. Browser Geolocation API
   Outputs GeolocationPosition object:
   {
     coords: { latitude: 40.71, longitude: -74.00, accuracy: 12.5 },
     timestamp: 1678881234
   }

4. React Hook (useGeolocation)
   Stores in state. Strips unnecessary fields (altitude, speed).
   State: { lat: 40.71, lon: -74.00, accuracy: 12.5 }

5. MapLibre Integration (useMap)
   Transforms to GeoJSON Point Feature:
   {
     type: "Feature",
     geometry: { type: "Point", coordinates: [-74.00, 40.71] } // Note: Lon/Lat order!
   }

6. MapLibre WebGL
   Draws the GeoJSON Point as a styled circle on the canvas.
```

### Critical Transformation Note:
The Browser API uses `latitude`, `longitude` (Y, X). GeoJSON requires `[longitude, latitude]` (X, Y). The `useMap` hook is responsible for this flip.

---

## 3. Search Data Flow (Input → Coordinates)

This pipeline transforms user text into an actionable destination coordinate.

```
1. React UI (SearchBar)
   User types: "Central Park"

2. React Hook (useSearch)
   Debounces input (waits 500ms).
   Sends string: "Central Park"

3. Backend Proxy (/api/geocode)
   Receives GET request. Enforces 1 req/sec limit.
   Sends to Nominatim: ?q=Central Park&format=json

4. Nominatim API
   Searches OSM PostGIS database.
   Returns raw JSON array:
   [{
     place_id: 123,
     lat: "40.7812", // String!
     lon: "-73.9665", // String!
     display_name: "Central Park, New York..."
   }]

5. Service Layer (geocodingService)
   Normalizes the payload. Parses strings to floats.
   Returns GeocodedPlace[]:
   [{
     id: "nom-123",
     name: "Central Park",
     latitude: 40.7812, // Number
     longitude: -73.9665 // Number
   }]

6. React State (App)
   User clicks result. State updated:
   destination = { lat: 40.7812, lon: -73.9665 }
```

---

## 4. Routing Data Flow (Coordinates → Directions)

This pipeline turns two points into a physical path and written instructions.

```
1. React Hook (useRoute)
   Input:
     origin: [-74.0060, 40.7128] (Lon, Lat)
     destination: [-73.9665, 40.7812] (Lon, Lat)

2. Backend Proxy (/api/route)
   Formats URL string for OSRM:
   /route/v1/driving/-74.0060,40.7128;-73.9665,40.7812

3. OSRM API
   Runs Contraction Hierarchies algorithm.
   Returns massive JSON response (can be >100KB for long routes):
   {
     routes: [{
       distance: 9200,
       duration: 1500,
       geometry: { type: "LineString", coordinates: [...] }, // GeoJSON
       legs: [{ steps: [...] }]
     }]
   }

4. Service Layer (routingService)
   Extracts just what we need. Flattens structure slightly.
   Returns RouteInfo:
   {
     distance: 9200,
     duration: 1500,
     geometry: <GeoJSON object>,
     steps: <Array of Step objects>
   }

5. UI Rendering
   - geometry → MapLibre addSource() → draws blue line
   - distance/duration → Formatter utilities → displays "9.2 km · 25 min"
   - steps → StepList component → displays turn-by-turn list
```

---

## 5. State Synchronization (The "Single Source of Truth")

In a navigation app, state can quickly become fragmented between React and MapLibre. 

**Rule:** React state is the single source of truth. MapLibre is a downstream consumer.

| Data | Source of Truth | Sync Mechanism |
|---|---|---|
| User Location | `useGeolocation` state | `useEffect` watches state, calls `map.setData()` |
| Destination | `App` state | `useEffect` watches state, updates map marker |
| Route Geometry | `useRoute` state | `useEffect` watches state, updates MapLibre source |
| Map Center/Zoom | MapLibre internal state | Handled natively by MapLibre (except for programmatic `flyTo` commands) |

---

**Previous:** [Sequence Diagrams](./03_sequence_diagrams.md) | **Next:** [Navigation Flow](./05_navigation_flow.md)
