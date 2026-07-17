# Developer Checklists

> **Document:** `10_IMPLEMENTATION/07_checklists.md`  
> **Purpose:** A quick-reference checklist for an engineer implementing this project from scratch.

---

## 1. Environment & Setup
- [ ] Install Node.js (v18+).
- [ ] Initialize Express backend (`npm init -y`).
- [ ] Initialize React frontend (`npx create-vite@latest frontend --template react-ts`).
- [ ] Install Tailwind CSS in the frontend.
- [ ] Install `maplibre-gl` and `lucide-react`.

## 2. Core Architecture
- [ ] Backend: Setup basic Express server on port 3001.
- [ ] Backend: Configure CORS to accept requests from localhost:5173 (Vite).
- [ ] Frontend: Configure `vite.config.ts` to proxy `/api` to localhost:3001.
- [ ] Frontend: Create the full directory structure (`components`, `hooks`, `services`, `utils`).

## 3. Map Foundation
- [ ] Render a full-screen MapLibre canvas using the `useRef` pattern.
- [ ] Ensure the map uses the OpenFreeMap style URL.
- [ ] Ensure the map does not re-initialize on React re-renders.

## 4. Geolocation
- [ ] Implement `LocationButton.tsx`.
- [ ] Call `navigator.geolocation.watchPosition()`.
- [ ] Draw the user's location as a GeoJSON circle on the map.
- [ ] Update the GeoJSON source when new coordinates arrive without flickering.
- [ ] Handle `PERMISSION_DENIED` with a clear UI error.

## 5. Search (Geocoding)
- [ ] Backend: Implement `/api/geocode` proxy to Nominatim.
- [ ] Backend: Implement `rate-limiter` (1 req/sec).
- [ ] Frontend: Implement 500ms debounce on the search input.
- [ ] Frontend: Display search results in a dropdown.
- [ ] Map: When a result is clicked, draw a destination pin and use `fitBounds` to frame it.

## 6. Routing (OSRM)
- [ ] Backend: Implement `/api/route` proxy to OSRM.
- [ ] Backend: Convert OSRM maneuver codes into English strings.
- [ ] Frontend: Draw the GeoJSON LineString on the map.
- [ ] Frontend: Display the Route Summary panel (distance/duration).

## 7. Navigation
- [ ] Implement the GPS Simulator for testing.
- [ ] Map: Lock the camera (`easeTo`) and tilt it (`pitch: 60`).
- [ ] Implement the proximity loop (advance instruction when distance < 30m).
- [ ] UI: Display the top NavBanner with the correct Lucide arrow icon.
- [ ] Handle Arrival state.

---

**Previous:** [Phase 6](./06_phase6.md) | **Next:** [Testing Strategy](./08_testing.md)
