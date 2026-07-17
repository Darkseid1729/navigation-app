# Browser Geolocation Technology Stack

> **Document:** `01_TECH_STACK/07_browser_geolocation.md`  
> **Purpose:** Explain why the native browser API was chosen over third-party location SDKs.

---

## 1. The Requirement

To function as a navigation app, we must accurately and continuously track the user's geographic location (latitude and longitude).

## 2. The Chosen Solution: W3C Geolocation API

We rely entirely on the `navigator.geolocation` API, built into all modern browsers.

### 2.1 Why the Native API?
- **Zero Dependencies:** No need to install `npm` packages or load heavy external SDKs.
- **Privacy Compliance:** The browser handles the complex permission UI (asking the user for consent). We do not have to build custom privacy flows.
- **Sensor Fusion:** The browser OS (iOS, Android, Windows, macOS) handles the heavy lifting of determining location. It automatically fuses data from the GPS chip, Wi-Fi networks, and cell towers to provide the best possible coordinate.
- **Cost:** 100% free.

### 2.2 Integration Strategy
We wrap the API in a custom React hook (`useGeolocation`) that:
- Standardizes error handling (Permission Denied vs. Position Unavailable).
- Uses `watchPosition` to subscribe to continuous updates during active navigation.
- Exposes `enableHighAccuracy: true` to force the OS to use the GPS chip rather than just Wi-Fi triangulation.

## 3. Alternatives Considered

| Technology | Why Rejected |
|---|---|
| **Mapbox Location Provider** | Wraps the native API but requires Mapbox dependencies. Unnecessary overhead for our stack. |
| **IP-Based Geolocation APIs** | Services like IPinfo.io determine location via IP address. They only provide city-level accuracy (off by kilometers). Useless for turn-by-turn navigation. |

---

**Previous:** [Routing Tech](./06_routing.md) | **Next:** [Database Future](./08_database_future.md)
