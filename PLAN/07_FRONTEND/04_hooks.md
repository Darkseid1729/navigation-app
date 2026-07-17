# Custom React Hooks

> **Document:** `07_FRONTEND/04_hooks.md`  
> **Purpose:** Outline the responsibilities and return signatures of the custom hooks that drive the application logic.

---

## 1. Domain Separation

As outlined in the state management strategy, custom hooks are used to partition state by domain. Components call these hooks, allowing the components to remain purely presentational.

---

## 2. Hook API Contracts

### 2.1 `useGeolocation`
Manages the hardware GPS sensor.

```typescript
function useGeolocation(): {
  position: GeolocationCoordinates | null;
  error: GeolocationPositionError | null;
  isLoading: boolean;
  hasPermission: boolean;
  startWatching: () => void;
  stopWatching: () => void;
  isSupported: boolean;
}
```

### 2.2 `useMap`
Manages the MapLibre GL JS instance and exposes safe mutation methods.

```typescript
function useMap(containerRef: RefObject<HTMLDivElement>): {
  mapRef: MutableRefObject<maplibregl.Map | null>;
  isLoaded: boolean;
  
  // Camera Control
  flyTo: (lat: number, lon: number, zoom?: number) => void;
  easeTo: (lat: number, lon: number, bearing: number, pitch: number) => void;
  fitBounds: (bbox: [number, number, number, number]) => void;
  
  // Source/Layer Management
  updateUserLocation: (lat: number, lon: number, accuracy: number) => void;
  drawDestinationMarker: (lat: number, lon: number) => void;
  clearDestinationMarker: () => void;
  drawRoute: (geometry: GeoJSON.LineString) => void;
  clearRoute: () => void;
}
```

### 2.3 `useSearch`
Manages the geocoding API lifecycle and input debouncing.

```typescript
function useSearch(): {
  query: string;
  setQuery: (q: string) => void;
  results: GeocodedPlace[];
  isLoading: boolean;
  error: string | null;
  clearSearch: () => void;
}
```

### 2.4 `useRoute`
Manages the routing API lifecycle.

```typescript
function useRoute(): {
  route: RouteInfo | null;
  isLoading: boolean;
  error: string | null;
  calculateRoute: (origin: Coordinates, dest: Coordinates) => Promise<void>;
  clearRoute: () => void;
}
```

### 2.5 `useNavigation`
Manages the state machine during active turn-by-turn navigation.

```typescript
function useNavigation(route: RouteInfo | null, currentPosition: Coordinates | null): {
  isActive: boolean;
  startNavigation: () => void;
  stopNavigation: () => void;
  
  currentStepIndex: number;
  currentInstruction: string;
  nextInstruction: string | null;
  distanceToNextManeuver: number;
  
  hasArrived: boolean;
}
```

---

## 3. Hook Composition

Hooks can call other hooks, or the root component (`App.tsx`) can compose them by passing the output of one hook as the input to another. 

Notice how `useNavigation` requires `route` and `currentPosition` as inputs. The `App` component extracts `position` from `useGeolocation` and `route` from `useRoute`, and feeds them into `useNavigation`. This creates a reactive data flow where the navigation state automatically re-evaluates every time the GPS position changes.

---

**Previous:** [Pages Layout](./03_pages.md) | **Next:** [Services Layer](./05_services.md)
