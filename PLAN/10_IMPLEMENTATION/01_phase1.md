# Implementation Phase 1 — Project Setup

> **Document:** `10_IMPLEMENTATION/01_phase1.md`  
> **Purpose:** Step-by-step guide for setting up the complete project from scratch.

---

## Phase 1 Goal

By the end of Phase 1, you will have:
- A working Vite + React + TypeScript frontend
- A working Express backend
- MapLibre GL JS initialized and rendering a map
- No API calls yet — just the foundation

**Estimated time:** 2-3 hours

---

## Prerequisites

Before starting, ensure you have installed:

```bash
node --version   # Must be 20.x or higher
npm --version    # Must be 10.x or higher
git --version    # Any recent version
```

---

## Step 1: Create the Project Directory

```bash
# Navigate to your projects folder
mkdir basic-navigation-app
cd basic-navigation-app

# Initialize git
git init
```

---

## Step 2: Create the Frontend

```bash
# Create Vite + React + TypeScript frontend
npm create vite@latest frontend -- --template react-ts
cd frontend
npm install
```

### Install Frontend Dependencies

```bash
# MapLibre GL JS — the core mapping library
npm install maplibre-gl

# TailwindCSS
npm install -D tailwindcss postcss autoprefixer
npx tailwindcss init -p

# Type utilities
npm install -D @types/node
```

### Configure TailwindCSS

Edit `frontend/tailwind.config.js`:

```javascript
/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {},
  },
  plugins: [],
}
```

Edit `frontend/src/index.css` (replace all content):

```css
@tailwind base;
@tailwind components;
@tailwind utilities;

/* MapLibre requires these CSS imports */
@import 'maplibre-gl/dist/maplibre-gl.css';

/* Custom styles */
#root {
  width: 100vw;
  height: 100vh;
  overflow: hidden;
}

.map-container {
  width: 100%;
  height: 100%;
}
```

### Configure TypeScript

Edit `frontend/tsconfig.json`:

```json
{
  "compilerOptions": {
    "target": "ES2020",
    "useDefineForClassFields": true,
    "lib": ["ES2020", "DOM", "DOM.Iterable"],
    "module": "ESNext",
    "skipLibCheck": true,
    "moduleResolution": "bundler",
    "allowImportingTsExtensions": true,
    "resolveJsonModule": true,
    "isolatedModules": true,
    "noEmit": true,
    "jsx": "react-jsx",
    "strict": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "noFallthroughCasesInSwitch": true
  },
  "include": ["src"],
  "references": [{ "path": "./tsconfig.node.json" }]
}
```

---

## Step 3: Create the Backend

```bash
# From the root of the project
mkdir backend
cd backend
npm init -y
```

### Install Backend Dependencies

```bash
npm install express cors node-fetch
npm install -D typescript @types/node @types/express @types/cors ts-node nodemon
```

### Create TypeScript Configuration

Create `backend/tsconfig.json`:

```json
{
  "compilerOptions": {
    "target": "ES2020",
    "module": "commonjs",
    "lib": ["ES2020"],
    "outDir": "./dist",
    "rootDir": "./src",
    "strict": true,
    "esModuleInterop": true,
    "resolveJsonModule": true,
    "skipLibCheck": true
  },
  "include": ["src/**/*"],
  "exclude": ["node_modules", "dist"]
}
```

### Create Backend Entry Point

Create `backend/src/server.ts`:

```typescript
import express from 'express';
import cors from 'cors';

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:5173'
}));
app.use(express.json());

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// TODO Phase 3: Add geocoding routes
// TODO Phase 3: Add routing routes

app.listen(PORT, () => {
  console.log(`✅ Navigation backend running on http://localhost:${PORT}`);
});
```

### Add npm Scripts

Edit `backend/package.json`:

```json
{
  "scripts": {
    "dev": "nodemon --exec ts-node src/server.ts",
    "build": "tsc",
    "start": "node dist/server.js"
  }
}
```

---

## Step 4: Create Project Structure

```bash
# From frontend/src/, create directories
mkdir -p components/map
mkdir -p components/search
mkdir -p components/navigation
mkdir -p components/ui
mkdir hooks
mkdir services
mkdir types
mkdir utils
mkdir constants
```

### Create Type Definitions

Create `frontend/src/types/map.ts`:

```typescript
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

Create `frontend/src/types/nominatim.ts`:

```typescript
export interface NominatimSearchResult {
  place_id: number;
  osm_type: 'node' | 'way' | 'relation';
  osm_id: number;
  lat: string;
  lon: string;
  display_name: string;
  class: string;
  type: string;
  importance: number;
  boundingbox: [string, string, string, string];
  address?: {
    attraction?: string;
    building?: string;
    road?: string;
    suburb?: string;
    city?: string;
    state?: string;
    postcode?: string;
    country?: string;
    country_code?: string;
  };
}

export interface GeocodedPlace {
  id: string;
  name: string;
  displayName: string;
  latitude: number;
  longitude: number;
  type: string;
  importance: number;
}
```

Create `frontend/src/types/osrm.ts`:

```typescript
export interface OSRMManeuver {
  location: [number, number]; // [lon, lat]
  bearing_before: number;
  bearing_after: number;
  type: string;
  modifier?: string;
  exit?: number;
}

export interface OSRMStep {
  distance: number;    // meters
  duration: number;    // seconds
  name: string;
  mode: string;
  maneuver: OSRMManeuver;
  geometry: GeoJSON.LineString;
  intersections: unknown[];
}

export interface OSRMLeg {
  distance: number;
  duration: number;
  summary: string;
  steps: OSRMStep[];
}

export interface OSRMRoute {
  distance: number;    // meters
  duration: number;    // seconds
  geometry: GeoJSON.LineString;
  legs: OSRMLeg[];
}

export interface OSRMRouteResponse {
  code: string;
  routes: OSRMRoute[];
  waypoints: Array<{
    name: string;
    location: [number, number];
    hint: string;
  }>;
}
```

Create `frontend/src/types/navigation.ts`:

```typescript
import type { GeocodedPlace } from './nominatim';
import type { OSRMStep } from './osrm';

export interface NavigationState {
  isNavigating: boolean;
  currentStepIndex: number;
  steps: OSRMStep[];
}

export interface RouteInfo {
  distance: number;    // meters
  duration: number;    // seconds
  geometry: GeoJSON.LineString;
  steps: OSRMStep[];
}

export interface DestinationInfo {
  place: GeocodedPlace;
  coordinates: [number, number]; // [lon, lat]
}
```

### Create Constants

Create `frontend/src/constants/config.ts`:

```typescript
export const CONFIG = {
  // API endpoints
  API_BASE_URL: import.meta.env.VITE_API_URL || 'http://localhost:3001',
  
  // Map settings
  DEFAULT_CENTER: [0, 20] as [number, number], // [lon, lat]
  DEFAULT_ZOOM: 2,
  NAVIGATION_ZOOM: 16,
  MAP_STYLE: 'https://tiles.openfreemap.org/styles/liberty',
  
  // Navigation settings
  WAYPOINT_PROXIMITY_METERS: 30, // Advance step when within 30m
  SEARCH_DEBOUNCE_MS: 500,
  MAX_SEARCH_RESULTS: 5,
  
  // Route layer styling
  ROUTE_COLOR: '#4285F4',
  ROUTE_WIDTH: 5,
  ROUTE_OPACITY: 0.8,
  
  // Location marker
  LOCATION_COLOR: '#1A73E8',
  ACCURACY_CIRCLE_COLOR: 'rgba(26, 115, 232, 0.15)',
} as const;
```

---

## Step 5: Initialize the Map Component

Create `frontend/src/components/map/MapView.tsx`:

```typescript
import { useRef, useEffect } from 'react';
import maplibregl from 'maplibre-gl';
import { CONFIG } from '../../constants/config';

interface MapViewProps {
  className?: string;
}

export function MapView({ className = '' }: MapViewProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);
  
  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;
    
    // Initialize MapLibre
    const map = new maplibregl.Map({
      container: containerRef.current,
      style: CONFIG.MAP_STYLE,
      center: CONFIG.DEFAULT_CENTER,
      zoom: CONFIG.DEFAULT_ZOOM,
      attributionControl: true,
    });
    
    // Add navigation controls
    map.addControl(new maplibregl.NavigationControl(), 'top-right');
    
    mapRef.current = map;
    
    // Cleanup
    return () => {
      map.remove();
      mapRef.current = null;
    };
  }, []);
  
  return (
    <div
      ref={containerRef}
      className={`map-container ${className}`}
      data-testid="map-container"
    />
  );
}
```

### Update App.tsx

Replace `frontend/src/App.tsx`:

```typescript
import { MapView } from './components/map/MapView';

function App() {
  return (
    <div className="w-screen h-screen overflow-hidden">
      <MapView className="w-full h-full" />
    </div>
  );
}

export default App;
```

---

## Step 6: Environment Setup

Create `frontend/.env.development`:

```
VITE_API_URL=http://localhost:3001
```

Create `backend/.env`:

```
PORT=3001
FRONTEND_URL=http://localhost:5173
NODE_ENV=development
```

Create `.gitignore` at project root:

```gitignore
# Dependencies
node_modules/
frontend/node_modules/
backend/node_modules/

# Build outputs
frontend/dist/
backend/dist/

# Environment files
.env
.env.local
frontend/.env.local
backend/.env

# Editor
.vscode/
.idea/
*.swp

# OS
.DS_Store
Thumbs.db
```

---

## Step 7: Verify Phase 1

### Start the Applications

**Terminal 1 (Backend):**
```bash
cd backend
npm run dev
# Should print: ✅ Navigation backend running on http://localhost:3001
```

**Terminal 2 (Frontend):**
```bash
cd frontend
npm run dev
# Should print: Local: http://localhost:5173/
```

### Verification Checklist

- [ ] Backend responds to `GET http://localhost:3001/health` with `{"status":"ok",...}`
- [ ] Frontend loads at `http://localhost:5173`
- [ ] A world map appears, rendered with OpenFreeMap vector tiles
- [ ] Map is pannable and zoomable
- [ ] No console errors

### Expected Visual Result

```
┌─────────────────────────────────────────────────────────────┐
│                                                             │
│                                                             │
│            [World Map — All Continents Visible]             │
│                                                             │
│                                                             │
│                                              [+]            │
│                                              [-]            │
│                                                             │
│   © OpenStreetMap contributors                              │
└─────────────────────────────────────────────────────────────┘
```

---

## Phase 1 Completion Criteria

| Task | Status |
|---|---|
| Frontend Vite project created | ✅ |
| Backend Express project created | ✅ |
| MapLibre GL JS integrated | ✅ |
| Map renders vector tiles | ✅ |
| TailwindCSS working | ✅ |
| TypeScript types created | ✅ |
| Constants configured | ✅ |
| Both servers running | ✅ |

---

**Next Phase:** [Phase 2 — Location Detection](./02_phase2.md)
