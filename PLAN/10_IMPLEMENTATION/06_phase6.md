# Phase 6: The GPS Simulator (Crucial for Development)

> **Document:** `10_IMPLEMENTATION/06_phase6.md`  
> **Purpose:** Build an internal tool to simulate a moving vehicle for local development and testing.

---

## 1. Why a Simulator is Required

Building a turn-by-turn navigation app requires testing how the UI responds when a user approaches an intersection, makes a turn, or finishes a route. 

It is impossible to develop this efficiently if you have to compile the app, put it on your phone, and drive your car around the block every time you change a line of code.

We must build a "Fake GPS" that drives along the calculated route.

## 2. Implementing the Simulator Service

When in "Simulate" mode, we will ignore `navigator.geolocation` and instead emit synthetic coordinates at a fixed interval.

1. Create `frontend/src/utils/simulator.ts`.
2. Extract all coordinates from the `route.geometry`.
3. Use a `setInterval` to emit these coordinates one by one.

### Simulator Logic
```typescript
let simulationTimer: NodeJS.Timeout | null = null;

export function startSimulation(
  routeGeometry: GeoJSON.LineString, 
  onPositionUpdate: (pos: GeolocationCoordinates) => void
) {
  const coords = routeGeometry.coordinates;
  let index = 0;

  simulationTimer = setInterval(() => {
    if (index >= coords.length) {
      stopSimulation();
      return;
    }

    const [lon, lat] = coords[index];
    
    // Construct a fake GeolocationCoordinates object
    const syntheticPosition: GeolocationCoordinates = {
      latitude: lat,
      longitude: lon,
      accuracy: 5, // Perfect 5m accuracy
      altitude: null,
      altitudeAccuracy: null,
      heading: calculateHeading(coords, index), // Custom math to find bearing
      speed: 15 // Roughly 30 mph
    };

    onPositionUpdate(syntheticPosition);
    index++;
    
  }, 1000); // Move to next point every 1 second
}

export function stopSimulation() {
  if (simulationTimer) clearInterval(simulationTimer);
}
```

## 3. Integrating with the UI

1. In the `RoutePanel.tsx` component, add a "Simulate" button next to the "Start Navigation" button (only visible in development builds).
2. Modify `useGeolocation.ts` (or `App.tsx`) to accept overrides. If a synthetic position is provided, it should ignore the real hardware sensor and pipe the synthetic position into the rest of the application state exactly as if it came from the hardware.

## 4. Verification
1. Click a destination.
2. Click "Simulate".
3. The map should tilt, and the location dot should smoothly drive along the blue route line, updating instructions as it approaches intersections, all while you sit at your desk.

---

**Previous:** [Phase 5](./05_phase5.md) | **Next:** [Implementation Checklists](./07_checklists.md)
