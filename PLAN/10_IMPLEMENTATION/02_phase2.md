# Implementation Phase 2 — Location Detection

> **Document:** `10_IMPLEMENTATION/02_phase2.md`  
> **Purpose:** Add GPS location detection, display user position on map, and handle all location error states.

---

## Phase 2 Goal

By the end of Phase 2, you will have:
- A "Find My Location" button that requests GPS permission
- A live position marker (blue dot) on the map
- An accuracy circle showing GPS uncertainty
- Complete error handling for all location failure modes
- Continuous position updates via `watchPosition`

**Estimated time:** 3-4 hours

---

## Step 1: Create the Geolocation Hook

Create `frontend/src/hooks/useGeolocation.ts`:

```typescript
import { useState, useRef, useCallback, useEffect } from 'react';

export interface GeolocationState {
  position: GeolocationCoordinates | null;
  error: GeolocationPositionError | null;
  isLoading: boolean;
  hasPermission: boolean;
}

export function useGeolocation() {
  const [state, setState] = useState<GeolocationState>({
    position: null,
    error: null,
    isLoading: false,
    hasPermission: false,
  });
  
  const watchIdRef = useRef<number | null>(null);
  
  const startWatching = useCallback(() => {
    if (!navigator.geolocation) {
      console.error('Geolocation API is not supported in this browser');
      return;
    }
    
    if (watchIdRef.current !== null) {
      return; // Already watching
    }
    
    setState(prev => ({ ...prev, isLoading: true, error: null }));
    
    watchIdRef.current = navigator.geolocation.watchPosition(
      (position) => {
        setState({
          position: position.coords,
          error: null,
          isLoading: false,
          hasPermission: true,
        });
      },
      (error) => {
        setState(prev => ({
          ...prev,
          error,
          isLoading: false,
          hasPermission: error.code !== 1, // 1 = PERMISSION_DENIED
        }));
        watchIdRef.current = null;
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 5000,
      }
    );
  }, []);
  
  const stopWatching = useCallback(() => {
    if (watchIdRef.current !== null) {
      navigator.geolocation.clearWatch(watchIdRef.current);
      watchIdRef.current = null;
    }
  }, []);
  
  // Cleanup on unmount
  useEffect(() => {
    return () => stopWatching();
  }, [stopWatching]);
  
  const isSupported = typeof navigator !== 'undefined' && 'geolocation' in navigator;
  
  return {
    ...state,
    startWatching,
    stopWatching,
    isSupported,
  };
}
```

---

## Step 2: Create the Map Hook with Location Support

Create `frontend/src/hooks/useMap.ts`:

```typescript
import { useRef, useCallback, useEffect, RefObject } from 'react';
import maplibregl from 'maplibre-gl';
import { CONFIG } from '../constants/config';

const USER_LOCATION_SOURCE = 'user-location';
const USER_LOCATION_LAYER = 'user-location-point';
const ACCURACY_SOURCE = 'user-accuracy';
const ACCURACY_LAYER = 'user-accuracy-circle';

export function useMap(containerRef: RefObject<HTMLDivElement>) {
  const mapRef = useRef<maplibregl.Map | null>(null);
  const isLoadedRef = useRef(false);
  
  // Initialize map
  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;
    
    const map = new maplibregl.Map({
      container: containerRef.current,
      style: CONFIG.MAP_STYLE,
      center: CONFIG.DEFAULT_CENTER,
      zoom: CONFIG.DEFAULT_ZOOM,
    });
    
    map.addControl(new maplibregl.NavigationControl(), 'top-right');
    
    map.on('load', () => {
      isLoadedRef.current = true;
    });
    
    mapRef.current = map;
    
    return () => {
      map.remove();
      mapRef.current = null;
      isLoadedRef.current = false;
    };
  }, [containerRef]);
  
  const updateUserLocation = useCallback((
    latitude: number,
    longitude: number,
    accuracy: number,
    flyToOnFirst = false
  ) => {
    const map = mapRef.current;
    if (!map || !isLoadedRef.current) return;
    
    const point: GeoJSON.Feature<GeoJSON.Point> = {
      type: 'Feature',
      geometry: {
        type: 'Point',
        coordinates: [longitude, latitude]
      },
      properties: {}
    };
    
    // Accuracy circle (approximate, as a GeoJSON point with a radius)
    // We'll use a circle layer approach
    const accuracyFeature: GeoJSON.Feature<GeoJSON.Point> = {
      type: 'Feature',
      geometry: {
        type: 'Point',
        coordinates: [longitude, latitude]
      },
      properties: {
        accuracy
      }
    };
    
    // Update or create accuracy circle
    if (map.getSource(ACCURACY_SOURCE)) {
      (map.getSource(ACCURACY_SOURCE) as maplibregl.GeoJSONSource).setData(accuracyFeature);
    } else {
      map.addSource(ACCURACY_SOURCE, {
        type: 'geojson',
        data: accuracyFeature
      });
      
      map.addLayer({
        id: ACCURACY_LAYER,
        type: 'circle',
        source: ACCURACY_SOURCE,
        paint: {
          'circle-radius': {
            stops: [
              [0, 0],
              [20, accuracy * 2] // Rough approximation
            ],
            base: 2
          },
          'circle-color': CONFIG.ACCURACY_CIRCLE_COLOR,
          'circle-stroke-color': CONFIG.LOCATION_COLOR,
          'circle-stroke-width': 1,
          'circle-stroke-opacity': 0.3,
          'circle-opacity': 0.3
        }
      });
    }
    
    // Update or create location dot
    if (map.getSource(USER_LOCATION_SOURCE)) {
      (map.getSource(USER_LOCATION_SOURCE) as maplibregl.GeoJSONSource).setData(point);
    } else {
      map.addSource(USER_LOCATION_SOURCE, {
        type: 'geojson',
        data: point
      });
      
      // Outer pulse ring
      map.addLayer({
        id: 'user-location-pulse',
        type: 'circle',
        source: USER_LOCATION_SOURCE,
        paint: {
          'circle-radius': 15,
          'circle-color': CONFIG.LOCATION_COLOR,
          'circle-opacity': 0.2
        }
      });
      
      // Inner solid dot
      map.addLayer({
        id: USER_LOCATION_LAYER,
        type: 'circle',
        source: USER_LOCATION_SOURCE,
        paint: {
          'circle-radius': 8,
          'circle-color': CONFIG.LOCATION_COLOR,
          'circle-stroke-color': '#ffffff',
          'circle-stroke-width': 2,
          'circle-opacity': 1
        }
      });
      
      // Fly to location on first detection
      if (flyToOnFirst) {
        map.flyTo({
          center: [longitude, latitude],
          zoom: 15,
          duration: 1500
        });
      }
    }
  }, []);
  
  const flyTo = useCallback((latitude: number, longitude: number, zoom = 15) => {
    mapRef.current?.flyTo({
      center: [longitude, latitude],
      zoom,
      duration: 1500
    });
  }, []);
  
  return {
    mapRef,
    updateUserLocation,
    flyTo,
  };
}
```

---

## Step 3: Create Error Message Component

Create `frontend/src/components/ui/LocationError.tsx`:

```typescript
import { GeolocationPositionError } from '../../types/navigation';

interface LocationErrorProps {
  error: GeolocationPositionError;
  onRetry: () => void;
}

function getErrorMessage(error: GeolocationPositionError): {
  title: string;
  message: string;
  showRetry: boolean;
} {
  switch (error.code) {
    case 1: // PERMISSION_DENIED
      return {
        title: 'Location Access Denied',
        message: 'Please enable location access in your browser settings to use navigation.',
        showRetry: false,
      };
    case 2: // POSITION_UNAVAILABLE
      return {
        title: 'Location Unavailable',
        message: 'Your location could not be determined. Try moving to an area with better GPS signal.',
        showRetry: true,
      };
    case 3: // TIMEOUT
      return {
        title: 'Location Timeout',
        message: 'Location detection took too long. Are you indoors?',
        showRetry: true,
      };
    default:
      return {
        title: 'Location Error',
        message: 'An unknown error occurred while detecting your location.',
        showRetry: true,
      };
  }
}

export function LocationError({ error, onRetry }: LocationErrorProps) {
  const { title, message, showRetry } = getErrorMessage(error);
  
  return (
    <div className="bg-red-50 border border-red-200 rounded-lg p-4 max-w-sm">
      <div className="flex items-start gap-3">
        <span className="text-red-500 text-xl">⚠️</span>
        <div>
          <h3 className="font-semibold text-red-800 text-sm">{title}</h3>
          <p className="text-red-700 text-sm mt-1">{message}</p>
          {showRetry && (
            <button
              onClick={onRetry}
              className="mt-3 text-sm bg-red-100 hover:bg-red-200 text-red-800 px-3 py-1 rounded-md transition-colors"
            >
              Try Again
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
```

---

## Step 4: Create Location Button Component

Create `frontend/src/components/ui/LocationButton.tsx`:

```typescript
interface LocationButtonProps {
  onClick: () => void;
  isLoading: boolean;
  hasLocation: boolean;
}

export function LocationButton({ onClick, isLoading, hasLocation }: LocationButtonProps) {
  return (
    <button
      onClick={onClick}
      disabled={isLoading}
      className={`
        flex items-center gap-2 px-4 py-2 rounded-lg font-medium text-sm
        transition-all duration-200
        ${hasLocation
          ? 'bg-blue-100 text-blue-700 hover:bg-blue-200'
          : 'bg-blue-600 text-white hover:bg-blue-700'
        }
        ${isLoading ? 'opacity-70 cursor-wait' : 'cursor-pointer'}
        shadow-md hover:shadow-lg
      `}
      aria-label={isLoading ? 'Detecting location...' : 'Find my location'}
    >
      {isLoading ? (
        <>
          <span className="animate-spin">⟳</span>
          Detecting...
        </>
      ) : hasLocation ? (
        <>
          📍 Location Active
        </>
      ) : (
        <>
          🎯 Find My Location
        </>
      )}
    </button>
  );
}
```

---

## Step 5: Update MapView to Accept External Map Ref

Refactor `frontend/src/components/map/MapView.tsx`:

```typescript
import { useRef } from 'react';
import { useMap } from '../../hooks/useMap';

interface MapViewProps {
  onMapReady?: (mapHook: ReturnType<typeof useMap>) => void;
  className?: string;
}

export function MapView({ className = '' }: MapViewProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  
  // Map hook is exported for parent to use
  // This is handled in App.tsx
  
  return (
    <div
      ref={containerRef}
      className={`map-container ${className}`}
      data-testid="map-container"
      id="map-container"
    />
  );
}
```

---

## Step 6: Update App.tsx

Replace `frontend/src/App.tsx`:

```typescript
import { useRef, useEffect, useRef } from 'react';
import { useMap } from './hooks/useMap';
import { useGeolocation } from './hooks/useGeolocation';
import { LocationButton } from './components/ui/LocationButton';
import { LocationError } from './components/ui/LocationError';

function App() {
  const containerRef = useRef<HTMLDivElement>(null);
  const map = useMap(containerRef);
  const geo = useGeolocation();
  
  const isFirstLocation = useRef(true);
  
  // When location updates, move the dot on the map
  useEffect(() => {
    if (!geo.position) return;
    
    const { latitude, longitude, accuracy } = geo.position;
    const flyToOnFirst = isFirstLocation.current;
    
    if (flyToOnFirst) {
      isFirstLocation.current = false;
    }
    
    map.updateUserLocation(latitude, longitude, accuracy, flyToOnFirst);
  }, [geo.position, map]);
  
  return (
    <div className="w-screen h-screen overflow-hidden relative">
      {/* Map fills entire screen */}
      <div
        ref={containerRef}
        className="w-full h-full"
        id="map-container"
      />
      
      {/* UI overlay */}
      <div className="absolute top-4 left-4 flex flex-col gap-3 z-10">
        <LocationButton
          onClick={geo.startWatching}
          isLoading={geo.isLoading}
          hasLocation={!!geo.position}
        />
        
        {geo.error && (
          <LocationError
            error={geo.error}
            onRetry={geo.startWatching}
          />
        )}
        
        {geo.position && (
          <div className="bg-white bg-opacity-90 rounded-lg px-3 py-1.5 text-xs text-gray-600 shadow">
            📡 Accuracy: ±{Math.round(geo.position.accuracy)}m
          </div>
        )}
      </div>
    </div>
  );
}

export default App;
```

---

## Step 7: Verify Phase 2

### Verification Checklist

- [ ] "Find My Location" button appears in top-left
- [ ] Clicking the button triggers browser permission dialog
- [ ] After granting permission, blue dot appears on map
- [ ] Map flies to user location with smooth animation
- [ ] Accuracy indicator shows GPS uncertainty in meters
- [ ] Denying permission shows clear error message
- [ ] Error message is informative and not a generic browser error
- [ ] No console errors

### Testing Error States

Test each error state:

1. **PERMISSION_DENIED:** Deny the browser permission. Verify helpful error message appears.
2. **POSITION_UNAVAILABLE:** Simulate by disabling GPS on your device.
3. **TIMEOUT:** Set a very short timeout (500ms) temporarily to test.

---

## Common Problems in Phase 2

| Problem | Cause | Fix |
|---|---|---|
| Blue dot not appearing | Map not loaded when `updateUserLocation` called | Check `isLoadedRef.current` check |
| Dot appears in wrong place | lon/lat reversed | MapLibre uses [lon, lat] order |
| Permission dialog not showing | HTTP (not HTTPS) in production | Use localhost for dev, HTTPS for production |
| `watchPosition` not firing | Missing `enableHighAccuracy: true` | Add to options |
| Map not animating | `flyTo` called before map `'load'` event | Wait for load event |

---

**Previous:** [Phase 1](./01_phase1.md) | **Next:** [Phase 3 — Search](./03_phase3.md)
