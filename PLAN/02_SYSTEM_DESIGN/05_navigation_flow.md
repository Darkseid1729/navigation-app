# Navigation Flow & Turn-by-Turn Logic

> **Document:** `02_SYSTEM_DESIGN/05_navigation_flow.md`  
> **Purpose:** Detail the algorithm used to track a user's progress along a route and advance turn-by-turn instructions.

---

## 1. The Core Challenge of Navigation

Once a route is calculated and displayed, the application must transition from a "map viewer" to a "navigator". This requires tracking the user's continuous GPS position against the static geometry of the route.

The system must determine:
1. Are we on the route?
2. Which instruction should be displayed right now?
3. When do we advance to the next instruction?
4. Have we arrived?

---

## 2. The Data Structure

OSRM provides the necessary data in the `steps` array. A route consists of one or more `legs` (segments between waypoints). For an A-to-B route, there is one `leg`. Inside that `leg` is an array of `steps`.

Each step contains:
- `maneuver.location`: `[lon, lat]` where the maneuver *begins*.
- `geometry`: The shape of the road for this step.
- `distance`: Distance covered by this step.

### Important Concept: Step Boundaries

```
Step 0 (Depart)          Step 1 (Turn Left)         Step 2 (Arrive)
[Location 0] ──────────► [Location 1] ────────────► [Location 2]
```

When you are traveling along **Step 0**, your goal is to reach **Location 1** to perform the maneuver (Turn Left) that begins **Step 1**.

Therefore, the instruction you need to see while driving Step 0 is: *"In X meters, turn left."* (Which is the maneuver for Step 1).

---

## 3. The Proximity Algorithm

To determine when to advance to the next step, we use a proximity radius (e.g., 30 meters).

### 3.1 The Logic Loop
This loop runs every time the `useGeolocation` hook emits a new position:

1. Let `currentIndex` be the step we are currently traveling on (starts at 0).
2. Look at the `maneuver.location` of `currentIndex + 1` (the next maneuver).
3. Calculate the distance (using Haversine formula) between the user's current GPS position and the next maneuver location.
4. If `distance < 30 meters`:
   - The user has reached the maneuver point.
   - Increment `currentIndex` by 1.
   - Update the UI to show the new current instruction.
5. Repeat until `currentIndex` is the final "arrive" step.

### 3.2 Diagram of Proximity

```
                     Next Maneuver Location
                          (Turn Left)
                              ◉
                             /|\
                            / | \  <-- 30m radius trigger zone
                           /  |  \
                          /   |   \
                         /    |    \
User GPS Path  -------->X     |     X---------
                       (Enters)    (Exits)
```

---

## 4. Haversine Distance Calculation

To calculate the distance between the user's GPS coordinates and the next maneuver coordinates, we must use spherical geometry, not simple Pythagorean theorem, because the Earth is curved.

```typescript
// utils/geometry.ts

export function calculateDistance(
  lat1: number, lon1: number,
  lat2: number, lon2: number
): number {
  const R = 6371e3; // Earth radius in meters
  const toRad = Math.PI / 180;
  
  const dLat = (lat2 - lat1) * toRad;
  const dLon = (lon2 - lon1) * toRad;
  
  const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
            Math.cos(lat1 * toRad) * Math.cos(lat2 * toRad) *
            Math.sin(dLon / 2) * Math.sin(dLon / 2);
            
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  
  return R * c; // Returns meters
}
```

---

## 5. Map Camera Control

During active navigation, the map camera should follow the user.

### 5.1 Lock to Location
Whenever a new GPS position arrives, the map should `panTo()` the new coordinates smoothly, rather than jumping.

### 5.2 Pitch and Bearing
For a "3D" navigation view:
- **Pitch (Tilt):** Set to ~45-60 degrees.
- **Bearing (Rotation):** Should match the user's direction of travel.

### 5.3 Calculating Bearing
If the GPS provides a `heading` (it does on mobile devices when moving), we use it to rotate the map. If not, we calculate the bearing between the previous GPS point and the current one.

```typescript
// If GPS heading is available:
map.easeTo({
  center: [lon, lat],
  bearing: position.coords.heading,
  pitch: 60,
  duration: 1000 // Match the GPS update interval for smoothness
});
```

---

## 6. Edge Cases & MVP Limitations

### Off-Route Detection (Not in MVP)
If the user takes a wrong turn, their distance to the next maneuver will increase, and they will never enter the 30m radius.
- **MVP Behavior:** The step instruction will simply hang, waiting for them to reach the maneuver.
- **Future Phase:** If distance to the *route line geometry* exceeds 50m, trigger a "Rerouting..." state and request a new route from OSRM.

### GPS Inaccuracy at Intersections
GPS can jump wildly near tall buildings. If a user is stopped at a red light, GPS drift might briefly put them 40m away, outside the trigger zone, or accidentally inside it.
- **Mitigation:** Rely on the `accuracy` radius provided by the browser. If accuracy > 50m, do not advance the step based on that reading.

---

**Previous:** [Data Flow](./04_data_flow.md) | **Next:** [Rendering Pipeline](./06_rendering_pipeline.md)
