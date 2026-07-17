# State Management Strategy

> **Document:** `02_SYSTEM_DESIGN/08_state_management.md`  
> **Purpose:** Define how application state is managed and partitioned using React Hooks.

---

## 1. The Strategy: Decentralized Hooks

For an MVP, global state management libraries (Redux, Zustand) introduce unnecessary boilerplate. Instead, we use a decentralized hook pattern. 

State is partitioned logically by domain into custom hooks. The root `App` component composes these hooks and orchestrates their interactions.

---

## 2. The Hook Domains

### 2.1 `useGeolocation` (Domain: Hardware Sensors)
Responsible for all interactions with `navigator.geolocation`.

**State:**
- `position`: Current GPS coordinates + accuracy
- `error`: Permission denied, timeout, etc.
- `isLoading`: Waiting for initial lock
- `hasPermission`: Boolean flag

### 2.2 `useSearch` (Domain: Geocoding API)
Responsible for text input, debouncing, and fetching places.

**State:**
- `query`: Current text input
- `results`: Array of `GeocodedPlace`
- `isLoading`: API request in flight
- `error`: Network failures

### 2.3 `useRoute` (Domain: Routing API)
Responsible for calculating paths between two points.

**State:**
- `route`: The `RouteInfo` object (distance, duration, geometry, steps)
- `isLoading`: API request in flight
- `error`: Route not found, etc.

### 2.4 `useNavigation` (Domain: Active Turn-by-Turn)
Responsible for tracking progress along a calculated route.

**State:**
- `isActive`: Is the user actively navigating?
- `currentStepIndex`: Which step they are currently executing (integer)
- `distanceToNextManeuver`: Meters remaining until the next turn

### 2.5 `useMap` (Domain: MapLibre Integration)
Responsible for mutating the WebGL canvas. *This hook holds a mutable Ref, not React state.*

**Internal Ref:**
- `mapRef`: The MapLibre GL JS instance

---

## 3. Orchestration (The `App` Component)

The `App` component acts as the Controller. It calls the hooks, extracts their state, and passes data between them.

```typescript
function App() {
  // 1. Initialize Domains
  const map = useMap(containerRef);
  const geo = useGeolocation();
  const search = useSearch();
  const routing = useRoute();
  
  // 2. Global UI State (App-level only)
  const [appMode, setAppMode] = useState<AppMode>('EXPLORE');
  const [destination, setDestination] = useState<GeocodedPlace | null>(null);

  // 3. Orchestration Effects
  
  // Rule A: When GPS updates, update Map
  useEffect(() => {
    if (geo.position) {
      map.updateUserLocation(geo.position.lat, geo.position.lon, geo.position.accuracy);
    }
  }, [geo.position, map]);

  // Rule B: When destination is selected, calculate route
  useEffect(() => {
    if (destination && geo.position) {
      routing.calculateRoute(geo.position, destination);
      setAppMode('ROUTE_PREVIEW');
    }
  }, [destination]);

  // ... render UI based on appMode
}
```

---

## 4. Why This Pattern Works

1. **Testability:** `geocodingService` and `routingService` are pure functions returning Promises. The hooks just wrap them in React state. They are trivial to mock.
2. **Separation of Concerns:** The map rendering logic (`useMap`) knows absolutely nothing about HTTP requests or routing data structures. It only knows how to draw GeoJSON.
3. **Performance:** By keeping search input state localized to the `useSearch` hook (or even pushed down into the `SearchBar` component if optimized further), typing in the search box doesn't force the Map component to re-render.

---

**Previous:** [API Calls](./07_api_calls.md) | **Next:** [Implementation Phase 3](../10_IMPLEMENTATION/03_phase3.md)
