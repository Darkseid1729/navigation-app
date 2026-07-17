# Sensor Fusion

> **Document:** `04_GPS/06_sensor_fusion.md`  
> **Purpose:** Explain the concept of Sensor Fusion and how the OS determines location beyond just the GPS chip.

---

## 1. The Myth of "Just GPS"

When a web application calls `navigator.geolocation.getCurrentPosition()`, it is rarely talking directly to the GPS hardware chip. 

GPS requires direct line-of-sight to at least 4 satellites orbiting the Earth. If you are indoors, underground, or in a "concrete canyon" (like downtown Manhattan), the GPS chip receives no signal and is entirely useless.

If the OS relied solely on GPS, location services would fail 50% of the time.

## 2. What is Sensor Fusion?

Sensor Fusion is the process by which the operating system (iOS, Android, Windows, macOS) combines data from multiple distinct hardware sensors to guess your location accurately.

When you request location, the OS evaluates:

1. **GPS/GNSS Chip:** (Accuracy: 3-15m) Best outdoors, useless indoors. Consumes the most battery.
2. **Wi-Fi Triangulation:** (Accuracy: 20-100m) The OS scans all nearby Wi-Fi network names (BSSIDs) and checks them against a massive global database (maintained by Apple/Google) to see where those routers are located. Works excellently indoors.
3. **Cell Tower Triangulation:** (Accuracy: 500m-5km) The OS checks which cell towers the phone is connected to. 
4. **Bluetooth Beacons:** (Accuracy: 1-5m) Used in specific mapped indoor locations like malls or airports.
5. **Inertial Sensors (Accelerometers & Gyroscopes):** If the OS knows where you were 5 seconds ago, and knows you have been walking North at 1m/s (using the pedometer/accelerometer), it can "dead reckon" your current location even if you enter a tunnel.

## 3. The `enableHighAccuracy` Flag

When you set `enableHighAccuracy: true` in your JavaScript options, you are telling the OS: 
*"I am willing to wait longer, and I am willing to let you drain the user's battery faster by powering up the GPS chip, to get a better location."*

If you set it to `false`, the OS will likely just return a cached Wi-Fi or Cell Tower location, which takes 0 seconds and uses 0 battery, but may be off by a mile.

**For turn-by-turn navigation, `enableHighAccuracy` must always be `true`.**

## 4. Impact on the Web API

Because the browser sits on top of the OS, our application gets the *result* of this sensor fusion, not the raw data.

The `GeolocationPosition` object does not tell you *how* it got the location. You don't know if it used Wi-Fi or GPS. You only get the `latitude`, `longitude`, and `accuracy` radius. The `accuracy` radius is the OS's mathematical confidence level after combining all available sensors.

---

**Previous:** [Location Updates](./05_location_updates.md) | **Next:** [Routing Engine Overview](../05_ROUTING/01_routing_engine.md)
