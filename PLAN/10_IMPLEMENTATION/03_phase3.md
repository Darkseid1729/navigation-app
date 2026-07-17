# Phase 3: Search Implementation

> **Document:** `10_IMPLEMENTATION/03_phase3.md`  
> **Purpose:** Step-by-step guide to implementing the geocoding/search functionality.

---

## Prerequisites
- Phase 1 (Setup) and Phase 2 (Location) are complete.
- Express backend is running.

---

## Step 3.1: Backend Proxy

1. Create `backend/services/geocoding.ts`.
2. Implement a rate limiter (`async-sema` is recommended).
3. Implement `GET /api/geocode`.
   - Forward query to `https://nominatim.openstreetmap.org/search`.
   - Ensure `User-Agent` header is set to `BasicNavigationApp/1.0`.
   - Parse and transform the response to match the `GeocodedPlace` interface.
4. Implement `GET /api/reverse` (Optional for Phase 3, but good to do now).
5. Add these routes to `backend/index.ts`.

## Step 3.2: Frontend Service

1. Create `frontend/src/services/geocodingService.ts`.
2. Write the `searchPlaces` function. 
3. Include AbortController logic to cancel stale requests.

## Step 3.3: Search UI Components

1. Create `SearchBar.tsx`.
   - Use Lucide icons for Search and Clear.
   - Must be fully controlled by props (`value`, `onChange`).
2. Create `SearchResults.tsx`.
   - Should be an absolute-positioned dropdown menu.
   - Render `displayName` nicely (split by comma, bold first element).
   - Show a "No results found" state.

## Step 3.4: State Integration

1. Create `hooks/useSearch.ts`.
   - Implement the debounce logic (500ms).
   - Hook up the service call.
2. Integrate into `App.tsx`.
   - Place `<SearchBar>` and `<SearchResults>` inside the UI layer overlay.
   - When a user selects a result, update `appMode` to `DESTINATION`.

## Step 3.5: Map Integration

1. In `useMap.ts`, add a function `drawDestinationMarker(lat, lon)`.
2. In `App.tsx`, write a `useEffect` that watches the selected destination.
   - When a destination is set, call `drawDestinationMarker`.
   - Compute a bounding box containing both `useGeolocation.position` and the `destination`.
   - Call `map.fitBounds()` to smoothly fly the camera so both points are visible on the screen.

---

## Verification
- Typing "Paris" should show dropdown results within 1 second.
- Rapidly typing "P-a-r-i-s" should only trigger ONE network request.
- Clicking a result should drop a pin on the map and adjust the zoom.

---

**Previous:** [Phase 2](./02_phase2.md) | **Next:** [Phase 4: Routing](./04_phase4.md)
