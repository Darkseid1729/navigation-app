# How GPS Works

> **Document:** `04_GPS/01_how_gps_works.md`  
> **Purpose:** Explain the GPS satellite system, trilateration, signal timing, and how a device determines its position.

---

## 1. Why GPS Matters for Navigation

Navigation without GPS is impossible. Every feature in our application — detecting the user's location, advancing turn-by-turn instructions, centering the map — depends on knowing where the user is in real-world coordinates.

Understanding GPS helps you:
- Debug location inaccuracies
- Set appropriate accuracy thresholds in your code
- Explain to users why location might be unavailable indoors
- Design your application's error handling around real-world GPS behavior

---

## 2. What Is GPS?

**GPS (Global Positioning System)** is a satellite-based radio navigation system operated by the United States Space Force. It was originally developed for military use and became fully operational in 1995. The civilian version has been freely available worldwide ever since.

GPS is one of several Global Navigation Satellite Systems (GNSS):
- **GPS** — United States (31 active satellites)
- **GLONASS** — Russia (24 satellites)
- **Galileo** — European Union (30 satellites)
- **BeiDou** — China (35 satellites)

Modern smartphones use signals from multiple GNSS systems simultaneously for better accuracy.

---

## 3. The Satellite Constellation

```
              🛰️         🛰️
           (Satellite 1)  (Satellite 3)
                 ╲         ╱
                  ╲       ╱
                   ╲     ╱
                    ╲   ╱
    🛰️               ╲ ╱               🛰️
 (Satellite 4)        📱         (Satellite 2)
                   (Device)

 At least 4 satellites required for accurate 3D positioning.
 More satellites = better accuracy.
```

The GPS satellite constellation is arranged in 6 orbital planes with 4 satellites per plane. At any point on Earth's surface, a minimum of 4-6 satellites are typically visible above the horizon.

Each satellite:
- Orbits at ~20,200 km altitude
- Completes an orbit every 11 hours 58 minutes
- Broadcasts its position and an extremely precise time signal
- Uses atomic clocks accurate to 1 nanosecond

---

## 4. How Distance Is Measured: Signal Timing

GPS does not use a tape measure. It uses the **speed of light**.

The fundamental equation:

```
Distance = Speed × Time
         = 299,792,458 m/s × signal_travel_time
```

### Step-by-Step

1. **Satellite broadcasts:** "I am at position X. It is now 12:00:00.000000000 UTC."
2. **Signal travels** at the speed of light from satellite to your device
3. **Device receives** the signal at 12:00:00.067ms UTC (0.067 milliseconds later)
4. **Device calculates travel time:** 0.000067 seconds
5. **Device calculates distance:**
   ```
   299,792,458 m/s × 0.000067 s = ~20,086 km
   ```
6. **Device knows:** "I am 20,086 km from Satellite 1"

This tells us we are somewhere on a sphere of radius 20,086 km centered on Satellite 1.

---

## 5. Trilateration: Finding Position from Distances

To find a precise location, we need distances from **multiple satellites**.

### With One Satellite
We know we are somewhere on the surface of a sphere.
```
        🛰️
       /  \
      /    \
     /  You \
    ( are on  )
     \  this  /
      \ sphere/
       \    /
        \  /
```

### With Two Satellites
Two spheres intersect in a circle. We know we are somewhere on that circle.
```
    🛰️        🛰️
     \  circle/
      \ where /
       \they /
        \cut/
         \/   ← You are somewhere on this circle
```

### With Three Satellites
Three spheres intersect at two points. One point is usually in space or underground, leaving one valid position.
```
    🛰️   🛰️   🛰️
     \   |   /
      \  |  /
       \ | /
        \|/
         × ← Your position (one of two intersection points)
         (the other is deep in space)
```

### With Four Satellites (Required for 3D)
The fourth satellite is used to **correct the clock error** in the device's receiver. Consumer GPS receivers use cheap crystal oscillators (not atomic clocks). The fourth satellite measurement allows the receiver to solve for clock bias mathematically.

This is why GPS requires 4 satellites for accurate positioning:
- 3 satellites → 2D position (lat/lon)
- 4 satellites → 3D position (lat/lon/altitude)
- 5+ satellites → Better accuracy and redundancy

---

## 6. Error Sources and Accuracy

GPS is not perfect. Many factors affect accuracy:

| Error Source | Typical Impact | Description |
|---|---|---|
| **Ionospheric delay** | 5-10m | Signal slows through the ionosphere |
| **Tropospheric delay** | 1-5m | Signal slows through water vapor |
| **Multipath** | 1-50m | Signal bounces off buildings before reaching device |
| **Satellite geometry** | 1-10m | Poor satellite spread = worse accuracy |
| **Clock errors** | <1m | Minor residual clock offsets |
| **Receiver noise** | 0.3-1m | Electronic noise in the receiver |

**Real-world GPS accuracy in good conditions:** 3-5 meters  
**Urban canyons (tall buildings):** 10-50 meters  
**Indoor GPS:** Often 50+ meters or no signal

### GDOP (Geometric Dilution of Precision)

The geometric arrangement of satellites significantly affects accuracy. When satellites are spread across the sky, accuracy improves. When satellites are clustered together, accuracy degrades.

```
GOOD GEOMETRY (satellites spread out):
         🛰️           🛰️
              ╲       ╱
               ╲  📱 ╱
              ╱       ╲
         🛰️           🛰️
GDOP ≈ 1.5 → Good accuracy

BAD GEOMETRY (satellites clustered):
         🛰️  🛰️  🛰️
                 ╲
                 📱          🛰️
GDOP ≈ 5 → Poor accuracy
```

---

## 7. Assisted GPS (A-GPS)

Modern smartphones use **Assisted GPS (A-GPS)** to dramatically speed up the initial position fix.

### The Cold Start Problem
Without assistance, a GPS receiver must:
1. Download the satellite almanac (which satellites exist and where they'll be)
2. Download the satellite ephemeris (precise orbital data)
3. These are broadcast at 50 bits/second — taking up to **12.5 minutes**

### How A-GPS Solves It
Your phone's cellular/WiFi connection downloads almanac and ephemeris data from a server in **milliseconds**. This reduces "time to first fix" from minutes to **seconds**.

```
Without A-GPS:                  With A-GPS:
Device ──► Satellite             Device ──► Assistance Server
         ◄── almanac (slow!)              ◄── almanac (fast!)
         ◄── ephemeris (slow!)            ◄── ephemeris (fast!)
Time to fix: 5-12 minutes        Time to fix: 1-5 seconds
```

---

## 8. GPS in the Context of Web Development

For our navigation application, we do not directly interact with GPS satellites or signals. The device's operating system handles all of that. We interface with GPS through the **Browser Geolocation API**.

The GPS signal flow from satellite to our JavaScript code:

```
GPS Satellite
     │ Radio signal (1.575 GHz L1 band)
     ▼
Device GPS Chip
     │ Decoded position
     ▼
Operating System (iOS Location Services / Android Location API)
     │ Position data
     ▼
Browser (Chrome / Safari / Firefox)
     │ Geolocation API
     ▼
JavaScript: navigator.geolocation.getCurrentPosition()
     │ Position object
     ▼
Our Application Code
     │
     ▼
Map marker, route calculation, step advancement
```

See: [Browser Geolocation API](./02_browser_geolocation.md)

---

## 9. Key Facts for Developers

| Fact | Implication |
|---|---|
| GPS requires 4+ satellites | No signal indoors or in deep urban canyons |
| Accuracy is 3-50m in practice | Don't require precision <10m from users |
| A-GPS works via mobile data | First fix faster on cellular vs. desktop |
| GPS uses ~100mW of power | Drains battery faster when active |
| Altitude from GPS is unreliable | Don't use GPS altitude for navigation |
| Position updates are not instant | Typical update rate: 1-10 times per second |

---

## 10. Summary

| Concept | Key Point |
|---|---|
| Satellite count | 31 GPS + GLONASS/Galileo/BeiDou satellites |
| Working principle | Trilateration using signal timing |
| Speed of signal | Speed of light (299,792,458 m/s) |
| Minimum satellites | 4 for 3D position |
| Accuracy | 3-15m in open sky |
| A-GPS | Uses internet to speed up cold start |
| Our interface | Browser Geolocation API |

---

**Next:** [Browser Geolocation API](./02_browser_geolocation.md)
