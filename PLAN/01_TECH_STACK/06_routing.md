# Routing Technology Stack

> **Document:** `01_TECH_STACK/06_routing.md`  
> **Purpose:** Explain the choice of OSRM for routing, its capabilities, and why it fits this architecture.

---

## 1. The Routing Requirement

The application needs to take two coordinates (Origin and Destination) and return:
1. The fastest physical path along the road network.
2. The total distance.
3. The estimated travel time.
4. Turn-by-turn navigation instructions.
5. The geometric shape of the route so it can be drawn on the map.

---

## 2. The Chosen Solution: OSRM (Open Source Routing Machine)

OSRM is a C++ routing engine designed for OpenStreetMap data. We are using the public API hosted by the OSRM project team.

### 2.1 Why OSRM?
- **Speed:** OSRM uses an algorithm called Contraction Hierarchies (CH). It preprocesses the entire road network into a hierarchy, allowing it to calculate continental-scale routes in milliseconds.
- **Data Consistency:** Like our map tiles and geocoder, OSRM uses OpenStreetMap data. This ensures the route geometry exactly matches the roads drawn on the map.
- **Comprehensive Response:** The API returns everything we need in a single call: distance, duration, turn-by-turn steps, and GeoJSON geometry.
- **Cost and Friction:** The public API is free and requires no API key.

### 2.2 How We Integrate It
When a user requests directions, the frontend asks the backend proxy, which calls the OSRM Route service:

```
/route/v1/driving/{lon1},{lat1};{lon2},{lat2}?steps=true&geometries=geojson&overview=full
```

- `driving`: We use the car profile (OSRM also supports `foot` and `bike`).
- `steps=true`: Forces OSRM to generate the turn-by-turn instruction objects.
- `geometries=geojson`: Returns the route shape in a format that MapLibre GL JS can immediately consume as a source, bypassing the need for client-side polyline decoding.
- `overview=full`: Returns the detailed, unsimplified geometry for drawing the line smoothly on the map.

---

## 3. Alternatives Considered and Rejected

| Engine | Why Rejected |
|---|---|
| **Google Directions API** | Costs money, requires billing setup. |
| **Valhalla** | Excellent open-source engine (used by Mapbox/Tesla), highly dynamic (supports traffic better than OSRM). However, public APIs are harder to find without keys, making OSRM easier for a zero-config MVP. |
| **GraphHopper** | Great Java-based engine. Free tier requires an API key. |

For this MVP, OSRM's public demo server provides the absolute easiest path to a working, high-performance routing backend.

---

**Previous:** [Geocoding Tech](./05_geocoding.md) | **Next:** [Browser Geolocation Tech](./07_browser_geolocation.md)
