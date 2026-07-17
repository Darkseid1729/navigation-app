# State Transitions

> **Document:** `07_FRONTEND/07_state.md`  
> **Purpose:** Document how the application transitions between its primary operational modes.

---

## 1. The Global App Mode

The UI layout is controlled by the `appMode` state in `App.tsx`.

```typescript
const [appMode, setAppMode] = useState<AppMode>('EXPLORE');
```

### Transition 1: `EXPLORE` → `DESTINATION`
**Trigger:** User clicks on a result in the `SearchResults` dropdown.
**Actions:**
1. `setDestination(place)`
2. `setAppMode('DESTINATION')`
3. Map draws a pin at the destination coordinate.
4. Map flies to fit both the user location and the destination in the viewport.

### Transition 2: `DESTINATION` → `ROUTE_PREVIEW`
**Trigger:** User clicks the "Get Directions" button in the `DestinationSummary` panel.
**Actions:**
1. `useRoute.calculateRoute(origin, dest)` is called.
2. Upon success, `setAppMode('ROUTE_PREVIEW')`.
3. Map draws the blue route line.
4. `RoutePanel` and `StepList` slide up from the bottom.

### Transition 3: `ROUTE_PREVIEW` → `NAVIGATING`
**Trigger:** User clicks "Start" in the `RoutePanel`.
**Actions:**
1. `useNavigation.startNavigation()` is called.
2. `setAppMode('NAVIGATING')`.
3. `useGeolocation` is forced to `maximumAge: 0` for fresh updates.
4. Map tilts to 60-degree pitch and zooms in to `CONFIG.NAVIGATION_ZOOM`.
5. Top `NavBanner` appears.

### Transition 4: `NAVIGATING` → `EXPLORE` (Cancellation/Arrival)
**Trigger:** User clicks "Exit" or reaches the final step.
**Actions:**
1. `useNavigation.stopNavigation()`.
2. `setDestination(null)`.
3. `useRoute.clearRoute()`.
4. `setAppMode('EXPLORE')`.
5. Map pitch resets to 0 (top-down view). Route layers are removed.

---

**Previous:** [Types](./06_types.md) | **Next:** [UI/UX Wireframes](../08_UI_UX/01_wireframes.md)
