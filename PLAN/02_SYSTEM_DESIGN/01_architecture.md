# System Architecture

> **Document:** `02_SYSTEM_DESIGN/01_architecture.md`  
> **Purpose:** Describe the complete system architecture — every layer, every component, and how they connect.

---

## 1. Architectural Philosophy

This application follows a **layered architecture** with clear separation of concerns:

1. **Presentation Layer** — React components (what the user sees)
2. **Application Layer** — Custom hooks and state (what the user does)
3. **Service Layer** — API calls and data transformation (how data is fetched)
4. **External Services Layer** — Third-party APIs (where data comes from)

Each layer knows only about the layer directly below it. Components do not call APIs directly. Services do not know about React state.

---

## 2. High-Level Architecture

```
╔═══════════════════════════════════════════════════════════════════════╗
║                         CLIENT (Browser)                              ║
║                                                                       ║
║  ┌─────────────────────────────────────────────────────────────────┐  ║
║  │                   React Application (Vite + TS)                  │  ║
║  │                                                                  │  ║
║  │  ┌──────────────────────────────────────────────────────────┐   │  ║
║  │  │                   PRESENTATION LAYER                     │   │  ║
║  │  │                                                          │   │  ║
║  │  │  MapView  SearchBar  RoutePanel  NavBanner  ErrorToast   │   │  ║
║  │  └──────────────────┬───────────────────────────────────────┘   │  ║
║  │                     │ props / callbacks                          │  ║
║  │  ┌──────────────────▼───────────────────────────────────────┐   │  ║
║  │  │                   APPLICATION LAYER                       │   │  ║
║  │  │                                                          │   │  ║
║  │  │  useMap  useGeolocation  useSearch  useRoute  useNav     │   │  ║
║  │  │  (Custom React Hooks + Zustand/Context State)            │   │  ║
║  │  └──────────────────┬───────────────────────────────────────┘   │  ║
║  │                     │ service calls                              │  ║
║  │  ┌──────────────────▼───────────────────────────────────────┐   │  ║
║  │  │                   SERVICE LAYER                           │   │  ║
║  │  │                                                          │   │  ║
║  │  │  geocodingService  routingService  mapService            │   │  ║
║  │  │  locationService   polylineService                       │   │  ║
║  │  └──────────────────────────────────────────────────────────┘   │  ║
║  │                                                                  │  ║
║  │  ┌──────────────────────────────────────────────────────────┐   │  ║
║  │  │              MAPLIBRE GL JS (WebGL)                       │   │  ║
║  │  │  Renders vector tiles, route lines, markers              │   │  ║
║  │  └──────────────────────────────────────────────────────────┘   │  ║
║  └─────────────────────────────────────────────────────────────────┘  ║
║                                                                       ║
║         Device GPS / WiFi ──► Browser Geolocation API                 ║
╚═══════════════════════════════════════════════════════════════════════╝
                         │
                  HTTP Requests
                         │
╔════════════════════════▼══════════════════════════════════════════════╗
║                     NODE.JS / EXPRESS BACKEND                         ║
║                                                                       ║
║   Purpose: API proxy for rate limiting, CORS handling, caching        ║
║                                                                       ║
║   Routes:                                                             ║
║   GET  /api/geocode?q={query}&limit=5                                 ║
║   GET  /api/reverse?lat={lat}&lon={lon}                               ║
║   GET  /api/route?origin={lon,lat}&dest={lon,lat}                     ║
║                                                                       ║
╚══════════════════════════════════┬════════════════════════════════════╝
                    ┌──────────────┴──────────────┐
                    │                             │
            ┌───────▼────────┐          ┌─────────▼──────────┐
            │   NOMINATIM    │          │   OSRM PUBLIC API  │
            │  PUBLIC API    │          │                    │
            │                │          │  Driving routes    │
            │  Geocoding     │          │  Distance + ETA    │
            │  Reverse geo   │          │  Turn-by-turn      │
            └────────────────┘          └────────────────────┘

            ┌─────────────────────────────────────────────────┐
            │            OPENFREEMAP CDN                       │
            │  (Accessed directly by MapLibre in browser)     │
            │  No backend involvement for tiles               │
            └─────────────────────────────────────────────────┘
```

---

## 3. Layer Definitions

### 3.1 Presentation Layer (React Components)

**What:** Visual components the user interacts with.  
**Knows about:** Props, UI state, event handlers.  
**Does NOT know about:** API calls, routing logic, coordinate systems.

| Component | Responsibility |
|---|---|
| `MapView` | Hosts the MapLibre GL JS map instance |
| `SearchBar` | Search input with debouncing and result dropdown |
| `RoutePanel` | Shows distance, ETA, and step list |
| `NavBanner` | Shows current navigation instruction |
| `LocationButton` | "Find my location" trigger |
| `ErrorToast` | Displays error messages |
| `LoadingSpinner` | Shows during API requests |

### 3.2 Application Layer (Hooks + State)

**What:** Business logic and state management.  
**Knows about:** Service layer, React state.  
**Does NOT know about:** HTTP implementation details.

| Hook | Responsibility |
|---|---|
| `useMap` | Initialize and control MapLibre instance |
| `useGeolocation` | Manage GPS position and watch |
| `useSearch` | Debounced search and result management |
| `useRoute` | Route request, decoding, and state |
| `useNavigation` | Step tracking during active navigation |

### 3.3 Service Layer (TypeScript Services)

**What:** Pure functions for data fetching and transformation.  
**Knows about:** HTTP, API contracts, data formats.  
**Does NOT know about:** React, UI, or state.

| Service | Responsibility |
|---|---|
| `geocodingService` | Forward and reverse geocoding via Nominatim |
| `routingService` | Route calculation via OSRM |
| `polylineService` | Encode/decode polyline geometry |
| `mapService` | MapLibre source/layer management |
| `locationService` | Browser Geolocation API abstraction |

### 3.4 MapLibre GL JS

**What:** The rendering engine for the map.  
**Knows about:** Vector tile data, GeoJSON, WebGL.  
**Does NOT know about:** React, routing logic, GPS.

MapLibre is initialized once in `useMap` and mutated via its imperative API. React state changes trigger map updates through the hook.

---

## 4. Data Flow Summary

```
User types search query
         │
         ▼
  SearchBar component
  (debounce 500ms)
         │
         ▼
  useSearch hook
         │
         ▼
  geocodingService.search()
         │
         ▼
  HTTP GET /api/geocode
         │
         ▼
  Express backend
         │
         ▼
  Nominatim API
         │
  ◄──────┤
         │
  Parse JSON response
  (array of places)
         │
         ▼
  Results stored in hook state
         │
         ▼
  Results passed to SearchBar
         │
         ▼
  Dropdown renders results
```

---

## 5. Routing Data Flow

```
User clicks "Get Directions"
         │
         ▼
  useRoute hook receives
  {origin: [lon,lat], dest: [lon,lat]}
         │
         ▼
  routingService.getRoute()
         │
         ▼
  HTTP GET /api/route
         │
         ▼
  Express backend
         │
         ▼
  OSRM API
  /route/v1/driving/{lon1,lat1};{lon2,lat2}
  ?steps=true&geometries=geojson&overview=full
         │
  ◄──────┤
         │
  Parse JSON response:
  {
    routes: [{
      geometry: {type: "LineString", coordinates: [...]},
      distance: 14200,  // meters
      duration: 1320,   // seconds
      legs: [{
        steps: [
          {maneuver: {type: "depart", modifier: "right"}, name: "Main St"},
          {maneuver: {type: "turn", modifier: "left"}, name: "Oak Ave"},
          ...
        ]
      }]
    }]
  }
         │
         ▼
  Route data stored in state
         │
         ▼
  useMap adds GeoJSON source + line layer to map
  RoutePanel displays distance + duration
  NavBanner shows first instruction (if navigation active)
```

---

## 6. GPS Location Flow

```
App loads
   │
   ▼
useGeolocation hook initializes
   │
   ▼
User grants permission
   │
   ▼
navigator.geolocation.watchPosition(
  successCallback,
  errorCallback,
  {enableHighAccuracy: true, maximumAge: 5000}
)
   │ (fires on every position change)
   ▼
Position object:
{
  coords: {
    latitude: 40.7128,
    longitude: -74.0060,
    accuracy: 15,      // meters
    altitude: null,
    speed: null
  },
  timestamp: 1705000000000
}
   │
   ▼
State updated: {lat, lon, accuracy}
   │
   ▼
useMap detects state change
   │
   ▼
MapLibre GeoJSON source updated
User dot moves on map
(If navigation active: check proximity to next waypoint)
```

---

## 7. Backend Architecture

The Express backend is intentionally minimal. Its sole purpose is to act as a **proxy** between the frontend and external APIs.

### Why a Backend at All?

1. **CORS:** Nominatim's API may restrict browser direct access
2. **Rate Limiting:** The backend can enforce 1 req/sec to Nominatim per the usage policy
3. **Caching:** Results can be cached to avoid repeated identical requests
4. **User-Agent:** The backend sets the required `User-Agent` header for Nominatim
5. **API URL hiding:** The backend prevents exposing third-party API endpoints to the client (useful when self-hosting)

### Backend Routes

```
GET /api/geocode
  Query: q (search string), limit (max results, default 5), countrycodes (optional)
  Proxies to: https://nominatim.openstreetmap.org/search?format=json&q={q}&limit={limit}
  Returns: Array of GeocodedPlace objects

GET /api/reverse
  Query: lat, lon
  Proxies to: https://nominatim.openstreetmap.org/reverse?format=json&lat={lat}&lon={lon}
  Returns: Single GeocodedPlace object

GET /api/route
  Query: originLon, originLat, destLon, destLat
  Proxies to: https://router.project-osrm.org/route/v1/driving/{lon1,lat1};{lon2,lat2}
              ?steps=true&geometries=geojson&overview=full
  Returns: Route object
```

---

## 8. Security Considerations (MVP)

| Risk | Mitigation |
|---|---|
| Rate limit abuse on Nominatim | Express rate limiting: max 1 req/sec |
| CORS misconfiguration | Express CORS configured for frontend origin only |
| XSS via search results | React escapes all rendered strings by default |
| API endpoint exposure | Backend proxies hide actual upstream URLs |

---

## 9. Technology Boundaries

```
What MapLibre handles:
─────────────────────
✓ Rendering vector tiles
✓ Drawing GeoJSON layers
✓ Map interaction (pan, zoom, rotate)
✓ Camera animation
✗ Does NOT fetch routes
✗ Does NOT geocode
✗ Does NOT know user's GPS position

What OSRM handles:
──────────────────
✓ Computing fastest driving route
✓ Returning GeoJSON geometry
✓ Returning turn-by-turn steps
✗ Does NOT know about the map
✗ Does NOT handle user location
✗ Does NOT return traffic data

What Nominatim handles:
────────────────────────
✓ Converting text queries to coordinates
✓ Converting coordinates to addresses
✗ Does NOT provide routing
✗ Does NOT serve map tiles

What Browser Geolocation API handles:
──────────────────────────────────────
✓ Reading device GPS/WiFi/cell position
✗ Does NOT interact with the map
✗ Does NOT route
✗ Does NOT geocode
```

---

## 10. Future Architectural Evolution

| Phase | Change |
|---|---|
| **Phase 2** | Add walking/cycling routing profiles via separate OSRM calls |
| **Phase 3** | Add Redis caching layer to backend for geocoding results |
| **Phase 4** | Replace public OSRM with self-hosted OSRM Docker container |
| **Phase 4** | Replace public Nominatim with self-hosted Nominatim Docker container |
| **Phase 5** | Add PostgreSQL for route history and favorites |
| **Phase 5** | Add authentication layer (Supabase or Auth0) |

---

**Next:** [Component Diagram](./02_component_diagram.md)
