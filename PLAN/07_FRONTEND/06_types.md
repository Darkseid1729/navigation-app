# TypeScript Type Definitions

> **Document:** `07_FRONTEND/06_types.md`  
> **Purpose:** Outline the core TypeScript interfaces that define the shape of data flowing through the application.

---

## 1. Domain: Maps

```typescript
// types/map.ts

export interface Coordinates {
  latitude: number;
  longitude: number;
}

export interface BoundingBox {
  west: number;
  south: number;
  east: number;
  north: number;
}
```

---

## 2. Domain: Geocoding (Search)

```typescript
// types/nominatim.ts

// The raw data from the Nominatim API
export interface NominatimSearchResult {
  place_id: number;
  lat: string; // From API, this is a string
  lon: string; // From API, this is a string
  display_name: string;
  type: string;
  importance: number;
  boundingbox: [string, string, string, string];
  address?: Record<string, string>;
}

// Our sanitized application state
export interface GeocodedPlace {
  id: string;
  name: string;
  displayName: string;
  latitude: number; // Safely parsed to float
  longitude: number; // Safely parsed to float
  type: string;
  importance: number;
  bbox?: BoundingBox;
}
```

---

## 3. Domain: Routing

```typescript
// types/osrm.ts

export interface OSRMManeuver {
  location: [number, number]; // [lon, lat]
  type: string;
  modifier?: string;
  bearing_before: number;
  bearing_after: number;
  exit?: number;
}

export interface OSRMStep {
  distance: number; // meters
  duration: number; // seconds
  name: string;
  maneuver: OSRMManeuver;
  geometry: GeoJSON.LineString;
}

// Our sanitized application state
export interface RouteInfo {
  distance: number;
  duration: number;
  geometry: GeoJSON.LineString;
  steps: OSRMStep[];
}
```

---

## 4. Domain: Global App State

```typescript
// types/navigation.ts

export type AppMode = 
  | 'EXPLORE'         // Default map view
  | 'DESTINATION'     // Pin dropped, route not yet calculated
  | 'ROUTE_PREVIEW'   // Route calculated, overview shown
  | 'NAVIGATING';     // Active turn-by-turn mode
```

---

**Previous:** [Services Layer](./05_services.md) | **Next:** [State Management](./07_state.md)
