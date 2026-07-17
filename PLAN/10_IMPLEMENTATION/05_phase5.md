# Phase 5: Turn-by-Turn Logic

> **Document:** `10_IMPLEMENTATION/05_phase5.md`  
> **Purpose:** Implement the logic loop that tracks the user along the route and advances instructions.

---

## Prerequisites
- Phase 4 (Routing) is complete.
- We have a valid `RouteInfo` object stored in state.

---

## Step 5.1: The Navigation State Machine

1. Create `hooks/useNavigation.ts`.
2. This hook takes `route` and `currentPosition` as arguments.
3. State to maintain:
   - `isActive` (boolean)
   - `currentStepIndex` (integer, starts at 0)
4. Implement the `useEffect` Proximity Loop:
   - This effect depends on `currentPosition`. It runs every time the GPS updates.
   - If not `isActive`, `return`.
   - Look at `route.steps[currentStepIndex + 1]`. Get its `maneuver.location`.
   - Use `utils/geometry.ts` (Haversine) to calculate distance between `currentPosition` and `maneuver.location`.
   - If distance < 30 meters, `setcurrentStepIndex(currentStepIndex + 1)`.

## Step 5.2: The UI Layer (NavBanner)

1. Create `NavBanner.tsx`.
   - Props: `instruction` (string), `modifier` (string), `distance` (number).
   - Use the `getManeuverIcon(modifier)` function (from `08_UI_UX/06_icons.md`).
   - Style with high contrast (Green background).
2. Integrate into `App.tsx`.
   - When `appMode === 'NAVIGATING'`, hide the Search Bar and show the `NavBanner`.

## Step 5.3: Camera Locking

When navigation starts, the map camera behavior changes completely.

1. In `useMap.ts`, add camera locking logic to `updateUserLocation`.
   - If `appMode === 'NAVIGATING'`, use `map.easeTo()` instead of just updating the GeoJSON point.
   - Set `pitch: 60` for a 3D effect.
   - Set `zoom: 16.5`.
   - Calculate bearing (heading) based on the last two GPS coordinates if `position.coords.heading` is null.

## Step 5.4: Managing the GPS Watcher

1. In `useGeolocation.ts`, expose the `options` as a controllable state.
2. When `appMode === 'NAVIGATING'`:
   - Force `maximumAge: 0`.
   - Force `enableHighAccuracy: true`.
3. When navigation is canceled:
   - Revert options to save battery.
   - Reset map pitch to 0.

---

## Verification
*(Note: Real-world testing is hard without walking outside with a laptop. See Phase 6 for building a simulator).*

1. Hitting "Start" tilts the map and locks the camera to the user location.
2. The NavBanner displays the correct first instruction.

---

**Previous:** [Phase 4](./04_phase4.md) | **Next:** [Phase 6: Simulation](./06_phase6.md)
