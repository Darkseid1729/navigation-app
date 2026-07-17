# Geocoding Technology Stack

> **Document:** `01_TECH_STACK/05_geocoding.md`  
> **Purpose:** Explain the choice of Nominatim for geocoding and the design considerations surrounding it.

---

## 1. The Geocoding Requirement

A navigation application requires two types of geocoding:
1. **Forward Geocoding:** The user types "Eiffel Tower" (text). The app needs `[48.8584, 2.2945]` (coordinates) to place a marker and calculate a route.
2. **Reverse Geocoding (Optional but useful):** The user drops a pin at `[48.8584, 2.2945]`. The app needs to display "Eiffel Tower, Paris" to the user.

---

## 2. The Chosen Solution: Nominatim

Nominatim is the primary geocoding engine for OpenStreetMap.

### 2.1 Why Nominatim?
- **Data Consistency:** Because our map tiles (OpenFreeMap) and routing engine (OSRM) both use OpenStreetMap data, it is critical that our geocoder uses the same data. If we used Google's geocoder, it might return a coordinate that doesn't align with the roads on our OSM map.
- **Cost:** Completely free.
- **Accessibility:** Public API available at `nominatim.openstreetmap.org` without requiring an API key.

### 2.2 The Limitations
The public Nominatim server is a shared community resource, which introduces strict limitations:
1. **Rate Limit:** Maximum 1 request per second per IP address.
2. **Volume:** Not suitable for bulk geocoding.
3. **Identification:** Requires a valid `User-Agent` HTTP header.

### 2.3 How We Mitigate the Limitations
To ensure our application functions smoothly without being banned by the Nominatim servers:

1. **Frontend Debouncing:** The React `useSearch` hook implements a 500ms debounce. If the user types "L - o - n - d - o - n" rapidly, we do not send 6 API requests. We wait until they stop typing for 500ms, then send exactly 1 request.
2. **Backend Proxy:** The Express backend intercepts all geocoding requests. It guarantees the `User-Agent` header is set correctly and can enforce a strict 1-second queue if multiple users trigger searches simultaneously.

---

## 3. Alternatives Considered and Rejected

| Service | Why Rejected |
|---|---|
| **Google Maps Geocoding API** | Costs money ($5 per 1,000 requests), requires billing setup, coordinates might not align with OSM road graph. |
| **Mapbox Geocoding** | Proprietary, requires API key, costs money after free tier. |
| **LocationIQ** | Excellent service (based on Nominatim), but requires an API key. We want zero-friction setup. |
| **Pelias** | Open source and powerful, but requires complex self-hosting (Elasticsearch). Too heavy for an MVP. |

---

**Previous:** [Mapping Tech](./04_mapping.md) | **Next:** [Routing Tech](./06_routing.md)
