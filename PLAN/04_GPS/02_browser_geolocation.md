# Browser Geolocation API

> **Document:** `04_GPS/02_browser_geolocation.md`  
> **Purpose:** Explain the W3C Geolocation API — how it works, what it returns, and how to use it correctly in our navigation application.

---

## 1. What Is the Browser Geolocation API?

The **Browser Geolocation API** is a standardized JavaScript API (defined by the W3C) that allows web applications to request the device's current geographic position. It is built into every modern browser and requires no external library or SDK.

The API does not perform GPS calculations itself — it asks the underlying operating system, which aggregates data from:
- GPS chip (if available)
- Wi-Fi access point database
- Cell tower data
- IP address (as a last resort)

The browser then returns the best estimate it can produce, along with an accuracy measurement.

---

## 2. How Location Sources Are Combined

The browser does not simply "use GPS." It applies a **best-source selection** strategy:

```
┌─────────────────────────────────────────────────────┐
│           BROWSER LOCATION DECISION TREE             │
│                                                     │
│  GPS chip available and has signal?                  │
│    YES → Use GPS (3-15m accuracy)                   │
│    NO  ↓                                            │
│                                                     │
│  Wi-Fi network information available?                │
│    YES → Use Wi-Fi triangulation (35-100m)          │
│    NO  ↓                                            │
│                                                     │
│  Cell tower data available?                          │
│    YES → Use cell tower (500m - 5km)                │
│    NO  ↓                                            │
│                                                     │
│  IP address only available                           │
│    → Use IP geolocation (city level, very inaccurate)│
└─────────────────────────────────────────────────────┘
```

The browser may also **fuse multiple sources** (sensor fusion) to improve accuracy, especially on mobile devices.

---

## 3. The API Surface

The Geolocation API has three methods, all accessed through `navigator.geolocation`:

### 3.1 `getCurrentPosition(success, error?, options?)`

Gets the device's current position once.

```typescript
navigator.geolocation.getCurrentPosition(
  (position: GeolocationPosition) => {
    console.log(position.coords.latitude);
    console.log(position.coords.longitude);
    console.log(position.coords.accuracy); // meters
  },
  (error: GeolocationPositionError) => {
    console.error(error.code, error.message);
  },
  {
    enableHighAccuracy: true,   // Use GPS if available
    timeout: 10000,             // 10 second timeout
    maximumAge: 5000            // Use cached position up to 5s old
  }
);
```

### 3.2 `watchPosition(success, error?, options?)` — Primary for Navigation

Continuously monitors position and calls the success callback whenever it changes. **This is what we use for navigation.**

```typescript
const watchId = navigator.geolocation.watchPosition(
  (position: GeolocationPosition) => {
    updateUserMarker(position.coords.latitude, position.coords.longitude);
    checkNavigationProgress(position);
  },
  (error: GeolocationPositionError) => {
    handleLocationError(error);
  },
  {
    enableHighAccuracy: true,
    timeout: 10000,
    maximumAge: 0  // Always get fresh position during navigation
  }
);
```

### 3.3 `clearWatch(watchId)`

Stops position monitoring. **Always call this when navigation ends** to preserve battery.

```typescript
navigator.geolocation.clearWatch(watchId);
```

---

## 4. The GeolocationPosition Object

When location is successfully retrieved, the callback receives a `GeolocationPosition` object:

```typescript
interface GeolocationPosition {
  coords: GeolocationCoordinates;
  timestamp: number;  // Unix timestamp in milliseconds
}

interface GeolocationCoordinates {
  latitude: number;           // Degrees, -90 to +90
  longitude: number;          // Degrees, -180 to +180
  accuracy: number;           // Radius in meters (95% confidence)
  
  altitude: number | null;    // Meters above sea level (often null)
  altitudeAccuracy: number | null; // Accuracy of altitude (often null)
  
  heading: number | null;     // Degrees from true north (0-360)
                              // (only available when device is moving)
  speed: number | null;       // Meters per second
                              // (only available when device is moving)
}
```

### Understanding `accuracy`

The `accuracy` value (in meters) represents the **radius of a 95% confidence circle**. This means there is a 95% probability that the device's true location is within this radius of the reported coordinates.

```
          Reported position
                 │
          ┌──────┴──────┐
          │  accuracy   │  ← radius
          │    circle   │
          │      📱     │
          │   (device   │
          │  probably   │
          │   in here)  │
          └─────────────┘
```

Typical accuracy values:
- GPS outdoors: 3-15 meters
- Wi-Fi positioning: 35-150 meters
- Cell tower: 500-5000 meters
- IP address: City-level (kilometers)

---

## 5. The GeolocationPositionError Object

When location fails, the error callback receives:

```typescript
interface GeolocationPositionError {
  code: number;    // 1, 2, or 3
  message: string; // Human-readable description
}
```

| Code | Constant | Meaning | User Action |
|---|---|---|---|
| 1 | `PERMISSION_DENIED` | User explicitly denied location access | Show settings instructions |
| 2 | `POSITION_UNAVAILABLE` | Device cannot determine location | Ask user to check GPS settings or go outside |
| 3 | `TIMEOUT` | Took longer than `timeout` milliseconds | Retry with longer timeout |

### Handling Each Error Code

```typescript
function handleLocationError(error: GeolocationPositionError): void {
  switch (error.code) {
    case GeolocationPositionError.PERMISSION_DENIED:
      showMessage("Location access denied. Please enable it in your browser settings.");
      showInstructions(); // link to how-to enable location
      break;
      
    case GeolocationPositionError.POSITION_UNAVAILABLE:
      showMessage("Location unavailable. Are you indoors or in a tunnel?");
      showRetryButton();
      break;
      
    case GeolocationPositionError.TIMEOUT:
      showMessage("Location detection timed out. Trying again...");
      retryWithLongerTimeout();
      break;
  }
}
```

---

## 6. The Options Object

| Option | Type | Default | Description |
|---|---|---|---|
| `enableHighAccuracy` | boolean | `false` | If `true`, requests GPS (higher accuracy, more battery) |
| `timeout` | number | Infinity | Max milliseconds to wait for a position |
| `maximumAge` | number | 0 | Max age (ms) of a cached position to accept |

### Recommended Settings

**For initial location detection:**
```typescript
{
  enableHighAccuracy: true,
  timeout: 10000,        // 10 second timeout
  maximumAge: 30000      // Accept 30-second-old cached position
}
```

**For active navigation (continuous watching):**
```typescript
{
  enableHighAccuracy: true,
  timeout: 5000,         // 5 second timeout
  maximumAge: 0          // Always fresh position
}
```

---

## 7. Permission Model

Before any location data is returned, the browser enforces a permission flow:

```
App calls navigator.geolocation.getCurrentPosition()
                    │
                    ▼
         ┌──────────────────────┐
         │   Has user already   │
         │   granted permission?│
         └──────────┬───────────┘
            YES ◄───┤───► NO
             │             │
             │             ▼
             │    Browser shows permission dialog:
             │    "This site wants to know your location"
             │    [Allow] [Block]
             │         │
             │    ┌────┴────┐
             │   Allow    Block
             │     │         │
             ▼     ▼         ▼
          Position  Position  Error: PERMISSION_DENIED
           returned  returned
```

### Important Permission Notes

1. **HTTPS required:** The Geolocation API only works on HTTPS connections (or localhost). This means your production deployment must use SSL.
2. **Permission is remembered:** Once granted, the browser remembers for the origin. Users can revoke permission in browser settings.
3. **Permission is per-origin:** `https://myapp.com` and `https://other.com` have separate permissions.
4. **Prompt appears only once per session** (in most browsers) unless revoked.

---

## 8. Implementation in Our Application

Our `useGeolocation` hook wraps the Geolocation API:

```typescript
// hooks/useGeolocation.ts (conceptual — not production code yet)

interface LocationState {
  position: GeolocationCoordinates | null;
  error: GeolocationPositionError | null;
  isLoading: boolean;
  permissionStatus: 'prompt' | 'granted' | 'denied';
}

function useGeolocation() {
  const [state, setState] = useState<LocationState>({
    position: null,
    error: null,
    isLoading: false,
    permissionStatus: 'prompt'
  });
  
  const watchIdRef = useRef<number | null>(null);
  
  const startWatching = useCallback(() => {
    if (!navigator.geolocation) {
      // Geolocation not supported (very old browser)
      return;
    }
    
    setState(prev => ({ ...prev, isLoading: true }));
    
    watchIdRef.current = navigator.geolocation.watchPosition(
      (position) => {
        setState({
          position: position.coords,
          error: null,
          isLoading: false,
          permissionStatus: 'granted'
        });
      },
      (error) => {
        setState({
          position: null,
          error,
          isLoading: false,
          permissionStatus: error.code === 1 ? 'denied' : 'prompt'
        });
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 5000
      }
    );
  }, []);
  
  const stopWatching = useCallback(() => {
    if (watchIdRef.current !== null) {
      navigator.geolocation.clearWatch(watchIdRef.current);
      watchIdRef.current = null;
    }
  }, []);
  
  useEffect(() => {
    return () => stopWatching(); // Cleanup on unmount
  }, [stopWatching]);
  
  return { ...state, startWatching, stopWatching };
}
```

---

## 9. Best Practices

| Practice | Reason |
|---|---|
| Always clear the watch on component unmount | Prevents memory leaks and battery drain |
| Handle all three error codes explicitly | Poor error handling = frustrated users |
| Show a loading state while waiting | First GPS fix can take 5-10 seconds |
| Check `navigator.geolocation` exists | Old browsers or embedded web views may not support it |
| Use `watchPosition` not `getCurrentPosition` for navigation | Navigation needs continuous updates |
| Show the accuracy circle | Helps users understand GPS uncertainty |
| Never require <5m accuracy for routing | GPS accuracy is inherently limited |

---

## 10. Common Mistakes

| Mistake | Problem | Fix |
|---|---|---|
| Not calling `clearWatch` | Memory leak, battery drain | Always cleanup in `useEffect` return |
| Setting `enableHighAccuracy: false` for navigation | Low accuracy = poor turn-by-turn | Always `true` for navigation |
| Assuming altitude is available | It is usually `null` | Check for null before using |
| Using only `getCurrentPosition` | Map won't update as user moves | Use `watchPosition` during navigation |
| Not handling PERMISSION_DENIED | App breaks silently | Show clear error message and instructions |
| Not working on HTTP | Geolocation blocked without HTTPS | Always deploy with HTTPS |

---

**Previous:** [How GPS Works](./01_how_gps_works.md) | **Next:** [Location Accuracy](./03_accuracy.md)
