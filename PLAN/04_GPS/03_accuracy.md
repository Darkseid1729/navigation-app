# GPS Accuracy & Error Handling

> **Document:** `04_GPS/03_accuracy.md`  
> **Purpose:** Detail how to handle the inherent inaccuracy of GPS hardware in a navigation context.

---

## 1. Understanding the `accuracy` Property

The Geolocation API returns an `accuracy` value in **meters**. This is defined as a 95% confidence radius. 
If the API returns `{ latitude: 40.0, longitude: -70.0, accuracy: 25 }`, it means: "There is a 95% probability that the device's true location is within 25 meters of `[40.0, -70.0]`."

### Expected Accuracy Ranges
- **< 10 meters:** Excellent. Direct line of sight to satellites. Perfect for turn-by-turn.
- **10 - 30 meters:** Good. Standard urban environment. Acceptable for navigation.
- **30 - 100 meters:** Poor. Likely indoors, near windows, or under heavy tree cover (relying on Wi-Fi).
- **> 100 meters:** Unusable for navigation. Usually cellular tower triangulation.

---

## 2. Displaying Accuracy to the User

A core UX principle in navigation is transparency. If the app is unsure where the user is, the user must know this.

We represent accuracy using a semi-transparent circle around the location dot.

### Implementation Logic
```typescript
// MapLibre layer definition for the accuracy circle
map.addLayer({
  id: 'accuracy-circle',
  type: 'circle',
  source: 'user-location',
  paint: {
    // The radius needs to represent real-world meters.
    // MapLibre uses pixels, so this requires a conversion formula
    // based on latitude and current zoom level.
    'circle-radius': calculatePixelRadius(accuracy, latitude, zoom),
    'circle-color': 'rgba(26, 115, 232, 0.15)',
    'circle-pitch-alignment': 'map' // Ensures circle tilts in 3D mode
  }
});
```

---

## 3. Handling Poor Accuracy During Routing

If the user starts navigation with a 500m accuracy radius, the system might assume they have reached an intersection they are actually half a kilometer away from.

### Mitigation Strategies

1. **The Warm-Up Phase:** When `watchPosition` first starts, the first 1-3 coordinates are often highly inaccurate cell-tower estimates while the GPS chip locks on. We should ignore the first few readings if the accuracy is very high, waiting a few seconds for the reading to stabilize.
2. **The "Wait for GPS" UI:** If the user clicks "Start Navigation" but accuracy is > 50m, show a "Waiting for GPS signal..." banner and do not advance navigation instructions.
3. **Maneuver Trigger Thresholds:** Do not trigger a turn maneuver if the GPS accuracy radius is larger than the distance to the maneuver. (e.g., If the turn is 20m away, but accuracy is 40m, we mathematically cannot know if they have passed it).

---

## 4. Altitude and Speed Inaccuracy

The Geolocation object includes `altitude` and `speed`.
- **Altitude:** GPS altitude is notoriously inaccurate (often off by 30+ meters) because Earth is not a perfect sphere. We completely ignore altitude in this application.
- **Speed:** Speed is calculated by Doppler shift in the GPS signal, which is actually very accurate. However, because it is null when stationary, and null when using Wi-Fi location, we calculate our own speed manually by taking the distance between the last two points divided by the time delta.

---

**Previous:** [Browser Geolocation](./02_browser_geolocation.md) | **Next:** [Permissions](./04_permissions.md)
