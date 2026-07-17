# Location Updates & The Navigation Loop

> **Document:** `04_GPS/05_location_updates.md`  
> **Purpose:** Detail the mechanics of `watchPosition` and how continuous location updates drive the navigation state machine.

---

## 1. `getCurrentPosition` vs `watchPosition`

The Geolocation API offers two methods:
- `getCurrentPosition`: Fires once, returns the best immediate estimate, and goes to sleep.
- `watchPosition`: Returns an immediate estimate, leaves the GPS hardware active, and fires a callback every time the OS determines the location has changed.

For navigation, **we must use `watchPosition`**. Calling `getCurrentPosition` in a `setInterval` loop is an anti-pattern that will drain the battery and often fail to return data quickly enough.

---

## 2. Managing the Watch Lifecycle

`watchPosition` returns a `watchId` (an integer). You **must** store this ID and pass it to `clearWatch(watchId)` when the user stops navigating or the component unmounts. Failure to do so leaves the GPS chip running, causing massive battery drain.

```typescript
// Good React Pattern
useEffect(() => {
  const watchId = navigator.geolocation.watchPosition(successCb, errorCb, options);
  
  // Cleanup function runs on unmount
  return () => {
    navigator.geolocation.clearWatch(watchId);
  };
}, []); // Empty dependency array ensures this only runs once
```

---

## 3. The Update Frequency

How often does the `success` callback fire? **You don't control it.**

The browser OS dictates the frequency based on:
- How fast the device is moving.
- How much the position has changed.
- Hardware battery constraints.

On a typical smartphone moving in a car, expect an update roughly every 1 to 2 seconds. When walking, it might be every 3 to 5 seconds. When sitting still at a desk, it might not fire for a minute.

### Implications for the UI
Because updates are not fixed at 60fps, moving the map camera directly to the new coordinate every second will look jerky. MapLibre's `easeTo` function accepts a `duration` parameter. By setting this to ~1000ms, MapLibre smooths the animation between the 1-second GPS jumps.

---

## 4. The `maximumAge` Option

```typescript
{
  enableHighAccuracy: true,
  timeout: 5000,
  maximumAge: 0 // CRITICAL
}
```

The `maximumAge` option tells the browser how old of a cached position it is allowed to return. 
- For finding nearby restaurants, `maximumAge: 60000` (1 minute) is fine and saves battery.
- For turn-by-turn navigation, a 1-minute-old position means the user missed their turn. **It must be set to `0`** during active navigation to force the browser to query the hardware for fresh data.

---

**Previous:** [Permissions](./04_permissions.md) | **Next:** [Sensor Fusion](./06_sensor_fusion.md)
