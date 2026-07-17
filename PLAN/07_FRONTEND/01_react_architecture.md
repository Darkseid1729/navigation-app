# React Architecture

> **Document:** `07_FRONTEND/01_react_architecture.md`  
> **Purpose:** Explain how the React application is structured, what architectural patterns are used, and why.

---

## 1. Why React for a Navigation Application?

React's component model is well-suited for navigation applications because:

1. **Map + UI separation:** The map is managed by an imperative library (MapLibre). React wraps it without re-rendering the map on every state change.
2. **Real-time updates:** GPS position updates flow cleanly through hooks to components.
3. **Conditional UI:** Navigation mode has dramatically different UI from search mode — React's conditional rendering handles this elegantly.
4. **TypeScript integration:** React + TypeScript provides excellent type safety for complex state shapes (routes, positions, steps).

---

## 2. Project Structure

```
frontend/
├── src/
│   ├── main.tsx                 ← React entry point
│   ├── App.tsx                  ← Root component
│   │
│   ├── components/              ← Presentational components
│   │   ├── map/
│   │   │   └── MapView.tsx      ← MapLibre container
│   │   ├── search/
│   │   │   ├── SearchBar.tsx    ← Search input
│   │   │   └── SearchResults.tsx← Results dropdown
│   │   ├── navigation/
│   │   │   ├── NavBanner.tsx    ← Active navigation instruction
│   │   │   ├── RoutePanel.tsx   ← Route summary + steps
│   │   │   └── StepList.tsx     ← Turn-by-turn step list
│   │   └── ui/
│   │       ├── ErrorToast.tsx   ← Error messages
│   │       ├── LoadingSpinner.tsx
│   │       └── LocationButton.tsx
│   │
│   ├── hooks/                   ← Custom React hooks
│   │   ├── useMap.ts            ← MapLibre instance management
│   │   ├── useGeolocation.ts    ← GPS position watching
│   │   ├── useSearch.ts         ← Geocoding + debounce
│   │   ├── useRoute.ts          ← Route calculation
│   │   └── useNavigation.ts     ← Active navigation state
│   │
│   ├── services/                ← Pure functions for API calls
│   │   ├── geocodingService.ts  ← Nominatim API
│   │   ├── routingService.ts    ← OSRM API
│   │   └── mapService.ts        ← MapLibre layer management
│   │
│   ├── types/                   ← TypeScript interfaces
│   │   ├── map.ts               ← Map-related types
│   │   ├── nominatim.ts         ← Nominatim API types
│   │   ├── osrm.ts              ← OSRM API types
│   │   └── navigation.ts        ← Navigation state types
│   │
│   ├── utils/                   ← Pure utility functions
│   │   ├── formatters.ts        ← Distance/duration formatting
│   │   ├── geometry.ts          ← Coordinate math
│   │   └── instructions.ts     ← OSRM → human instruction builder
│   │
│   └── constants/
│       └── config.ts            ← API URLs, default values

backend/
├── src/
│   ├── server.ts                ← Express app entry point
│   ├── routes/
│   │   ├── geocode.ts           ← /api/geocode route
│   │   ├── reverse.ts           ← /api/reverse route
│   │   └── route.ts             ← /api/route route
│   ├── services/
│   │   ├── nominatimService.ts  ← Nominatim HTTP client + rate limiter
│   │   └── osrmService.ts       ← OSRM HTTP client
│   └── middleware/
│       ├── cors.ts
│       └── rateLimiter.ts
```

---

## 3. Architectural Patterns

### 3.1 Container / Presentational Pattern (Refined for Hooks)

In the hooks era, the classic "smart/dumb component" pattern is adapted:

- **Hooks** handle logic (data fetching, state)
- **Components** handle rendering (display)

```typescript
// SearchBar.tsx — Presentational
// Only receives props, emits events upward
interface SearchBarProps {
  value: string;
  onChange: (query: string) => void;
  results: GeocodedPlace[];
  isLoading: boolean;
  onSelectResult: (place: GeocodedPlace) => void;
}

function SearchBar({ value, onChange, results, isLoading, onSelectResult }: SearchBarProps) {
  return (
    <div className="search-container">
      <input value={value} onChange={e => onChange(e.target.value)} />
      {isLoading && <LoadingSpinner />}
      {results.map(place => (
        <ResultItem key={place.id} place={place} onSelect={onSelectResult} />
      ))}
    </div>
  );
}
```

```typescript
// App.tsx — Container logic via hooks
function App() {
  const { query, setQuery, results, isLoading } = useSearch();
  const { setDestination } = useRoute();
  
  const handleSelectResult = (place: GeocodedPlace) => {
    setDestination({ lat: place.latitude, lon: place.longitude });
  };
  
  return (
    <SearchBar
      value={query}
      onChange={setQuery}
      results={results}
      isLoading={isLoading}
      onSelectResult={handleSelectResult}
    />
  );
}
```

### 3.2 Custom Hooks for Side Effects

All external interactions (GPS, API calls, map mutations) happen inside custom hooks, not components.

```
Rule: Components render. Hooks orchestrate.
```

| Hook | Side Effects |
|---|---|
| `useGeolocation` | `navigator.geolocation.watchPosition()` |
| `useSearch` | HTTP call to `/api/geocode` |
| `useRoute` | HTTP call to `/api/route` |
| `useMap` | MapLibre layer additions, camera animation |
| `useNavigation` | Step index tracking, proximity checking |

### 3.3 Ref Pattern for Imperative Libraries

MapLibre GL JS is an imperative library — you call methods like `map.addSource()`, `map.flyTo()`. These don't fit React's declarative model naturally.

The solution: store the MapLibre instance in a `useRef`, and expose wrapper functions from the hook.

```typescript
function useMap(containerRef: RefObject<HTMLDivElement>) {
  const mapRef = useRef<maplibregl.Map | null>(null);
  
  // Initialize map once
  useEffect(() => {
    if (!containerRef.current) return;
    
    mapRef.current = new maplibregl.Map({
      container: containerRef.current,
      style: 'https://tiles.openfreemap.org/styles/liberty',
      center: [0, 20],
      zoom: 2
    });
    
    return () => {
      mapRef.current?.remove();
    };
  }, []);
  
  // Expose wrapper methods
  const flyTo = useCallback((lat: number, lon: number, zoom = 15) => {
    mapRef.current?.flyTo({ center: [lon, lat], zoom });
  }, []);
  
  const addRouteLayer = useCallback((geojson: GeoJSON.Feature) => {
    const map = mapRef.current;
    if (!map) return;
    
    if (map.getSource('route')) {
      (map.getSource('route') as maplibregl.GeoJSONSource).setData(geojson);
    } else {
      map.addSource('route', { type: 'geojson', data: geojson });
      map.addLayer({
        id: 'route-line',
        type: 'line',
        source: 'route',
        paint: {
          'line-color': '#4285F4',
          'line-width': 5,
          'line-opacity': 0.8
        }
      });
    }
  }, []);
  
  return { flyTo, addRouteLayer };
}
```

### 3.4 Service Layer — Pure Functions

Services are pure TypeScript functions (no React). They:
- Accept inputs (query string, coordinates)
- Make HTTP requests
- Transform responses
- Return typed data or throw errors

```typescript
// services/geocodingService.ts

export async function searchPlaces(query: string): Promise<GeocodedPlace[]> {
  const response = await fetch(`/api/geocode?q=${encodeURIComponent(query)}&limit=5`);
  
  if (!response.ok) {
    throw new Error(`Geocoding failed: ${response.status}`);
  }
  
  const data: NominatimSearchResult[] = await response.json();
  
  return data.map(transformNominatimResult);
}

function transformNominatimResult(result: NominatimSearchResult): GeocodedPlace {
  return {
    id: `nominatim-${result.place_id}`,
    name: extractShortName(result),
    displayName: result.display_name,
    latitude: parseFloat(result.lat),
    longitude: parseFloat(result.lon),
    type: result.type,
    importance: result.importance
  };
}

function extractShortName(result: NominatimSearchResult): string {
  if (result.address?.attraction) return result.address.attraction;
  if (result.address?.building) return result.address.building;
  if (result.address?.road) return `${result.address.road}, ${result.address.city || ''}`;
  return result.display_name.split(',')[0];
}
```

---

## 4. State Management Design

We use **React's built-in state** (`useState`, `useReducer`) managed through custom hooks, without a global state library (like Redux or Zustand) for the MVP.

### Application State Shape

```typescript
// The full application state conceptually:

interface AppState {
  // Location
  userPosition: GeolocationCoordinates | null;
  locationError: GeolocationPositionError | null;
  isLocating: boolean;
  
  // Search
  searchQuery: string;
  searchResults: GeocodedPlace[];
  isSearching: boolean;
  
  // Destination
  destination: {
    place: GeocodedPlace;
    coordinates: [number, number]; // [lon, lat]
  } | null;
  
  // Route
  route: {
    geometry: GeoJSON.LineString;
    distance: number;    // meters
    duration: number;    // seconds
    steps: OSRMStep[];
  } | null;
  isRouting: boolean;
  routeError: string | null;
  
  // Navigation
  isNavigating: boolean;
  currentStepIndex: number;
}
```

This state is distributed across the relevant hooks rather than stored centrally, keeping each hook's responsibilities clear.

---

## 5. Component Lifecycle

```
App.tsx mounts
    │
    ├── useMap() initializes MapLibre (useEffect on mount)
    ├── useGeolocation() waits for user to trigger
    ├── useSearch() sets up debounce
    ├── useRoute() initializes empty state
    └── useNavigation() initializes inactive state

User grants location
    │
    └── useGeolocation() starts watchPosition
        → Updates position state
        → App re-renders
        → useMap().updateUserMarker() called
        → Map dot appears

User types search
    │
    └── useSearch() debounces input
        → Calls geocodingService.searchPlaces()
        → Updates results state
        → SearchResults re-renders

User selects result
    │
    └── App.handleSelectResult()
        → Sets destination state
        → useMap().addDestinationMarker()
        → Calls useRoute().calculateRoute()

Route calculated
    │
    └── useRoute() has route data
        → useMap().addRouteLayer()
        → RoutePanel re-renders with distance/duration
        → StepList re-renders with instructions

User starts navigation
    │
    └── useNavigation() activates
        → NavBanner shows first step
        → watchPosition updates trigger proximity check
        → Step auto-advances
```

---

## 6. Error Boundaries

Wrap critical sections in React Error Boundaries to prevent the entire app crashing if the map or a component throws an error.

```typescript
// components/ui/MapErrorBoundary.tsx
class MapErrorBoundary extends React.Component {
  state = { hasError: false };
  
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  
  render() {
    if (this.state.hasError) {
      return <div className="map-error">Map failed to load. Please refresh.</div>;
    }
    return this.props.children;
  }
}
```

---

## 7. TypeScript Strictness Settings

```json
// tsconfig.json — Recommended strictness
{
  "compilerOptions": {
    "strict": true,
    "noUncheckedIndexedAccess": true,
    "noImplicitReturns": true,
    "noFallthroughCasesInSwitch": true
  }
}
```

---

**Next:** [Component Catalog](./02_components.md)
