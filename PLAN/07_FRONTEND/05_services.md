# Services Layer

> **Document:** `07_FRONTEND/05_services.md`  
> **Purpose:** Document the role of service modules in handling external side-effects independently of the React lifecycle.

---

## 1. Why Use Services?

React hooks are excellent for linking data to the UI lifecycle, but HTTP requests and data normalization should not be tightly coupled to React.

By extracting API calls into standalone TypeScript files (`services/`), we gain:
1. **Testability:** Pure functions can be unit-tested without rendering React components.
2. **Reusability:** The `geocodingService` can be called from a search bar, or from a totally different feature (like clicking on the map).
3. **Simplicity:** The React hooks become much shorter, focusing only on managing the `isLoading`, `error`, and `data` state variables.

---

## 2. API Services

### 2.1 `geocodingService.ts`

**Responsibility:** Interacts with the backend `/api/geocode` endpoint. Handles network timeouts, aborting stale requests, and parsing the JSON response into our normalized `GeocodedPlace` type.

```typescript
export async function searchPlaces(
  query: string, 
  signal?: AbortSignal
): Promise<GeocodedPlace[]>
```

### 2.2 `routingService.ts`

**Responsibility:** Interacts with the backend `/api/route` endpoint. Parses the complex OSRM response, flattens the step array, and extracts the GeoJSON geometry.

```typescript
export async function getRoute(
  origin: Coordinates, 
  destination: Coordinates
): Promise<RouteInfo>
```

---

## 3. Utility Services (Pure Functions)

Some services don't make network calls; they just perform complex mathematics or string formatting. These live in the `utils/` directory but follow the same service pattern.

### 3.1 `geometry.ts`
Contains the Haversine formula for calculating real-world distances between coordinates on a sphere.

```typescript
export function calculateDistance(
  lat1: number, lon1: number, 
  lat2: number, lon2: number
): number // returns meters
```

### 3.2 `formatters.ts`
Converts raw numbers into human-readable UI strings.

```typescript
export function formatDistance(meters: number): string 
// 450 -> "450 m", 1500 -> "1.5 km"

export function formatDuration(seconds: number): string 
// 45 -> "45 sec", 3700 -> "1 hr 1 min"
```

### 3.3 `instructions.ts`
The rules engine that converts OSRM `maneuver` objects into natural language ("Turn left onto Main St"). Covered in detail in `05_ROUTING/08_turn_by_turn.md`.

---

**Previous:** [Custom Hooks](./04_hooks.md) | **Next:** [TypeScript Types](./06_types.md)
