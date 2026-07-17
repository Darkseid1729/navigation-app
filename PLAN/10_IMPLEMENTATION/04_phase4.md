# Phase 4: Routing Implementation

> **Document:** `10_IMPLEMENTATION/04_phase4.md`  
> **Purpose:** Step-by-step guide to calculating and displaying a route on the map.

---

## Prerequisites
- Phase 3 (Search) is complete.
- We have a valid `origin` (from GPS) and a valid `destination` (from Search).

---

## Step 4.1: Backend Proxy

1. Create `backend/services/routing.ts`.
2. Implement `GET /api/route`.
   - Take `originLat, originLon, destLat, destLon` from query.
   - Format URL: `http://router.project-osrm.org/route/v1/driving/{originLon},{originLat};{destLon},{destLat}?steps=true&geometries=geojson&overview=full`
   - **Crucial:** Notice the Lon/Lat order in the OSRM URL!
   - Extract the primary route (`routes[0]`).
   - Flatten the `legs[0].steps` array into a single `steps` array.
   - Map over the steps, using the logic from `05_ROUTING/08_turn_by_turn.md` to attach a human-readable `instruction` string to each step.
   - Return the sanitized `RouteInfo` object.
3. Add route to `backend/index.ts`.

## Step 4.2: Frontend Service

1. Create `frontend/src/services/routingService.ts`.
2. Create utility functions in `utils/formatters.ts` to convert distance (meters to km/mi) and duration (seconds to hours/mins).

## Step 4.3: UI Components

1. Create `RoutePanel.tsx`.
   - Display the formatted distance and duration.
   - Include a massive "Start Navigation" button.
   - Include an "Exit" (X) button.
2. Create `StepList.tsx` (Optional for Phase 4, but good for debugging).
   - Render the array of step instructions.

## Step 4.4: State Integration

1. Create `hooks/useRoute.ts`.
2. In `App.tsx`, watch for the `DESTINATION` state.
   - When a destination is selected, call `useRoute.calculateRoute()`.
   - On success, update `appMode` to `ROUTE_PREVIEW`.

## Step 4.5: Map Integration

1. In `useMap.ts`, implement `drawRoute(geometry)`.
   - Follow the "Add or Update" pattern described in `03_MAP_SYSTEM/09_maplibre.md`.
   - Draw the route as a thick blue line.
   - For a premium look, add a second layer underneath that is slightly wider and dark grey to act as a shadow/border.
2. In `App.tsx`, write a `useEffect` watching the `route` state.
   - Call `drawRoute(route.geometry)`.
   - Call `map.fitBounds` on the route geometry so the whole path is visible.

---

## Verification
- Selecting a destination should immediately draw a blue line on the map.
- The map camera should adjust to perfectly frame the origin and destination.
- The UI should display the estimated travel time.

---

**Previous:** [Phase 3](./03_phase3.md) | **Next:** [Phase 5: Turn-by-Turn](./05_phase5.md)
