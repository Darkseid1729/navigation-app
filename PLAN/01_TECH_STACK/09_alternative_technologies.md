# Alternative Technologies Rejected

> **Document:** `01_TECH_STACK/09_alternative_technologies.md`  
> **Purpose:** A summary matrix of tools we evaluated but ultimately rejected for the MVP, and the primary reasons why.

---

## 1. Mapping Alternatives

| Technology | What it is | Why we rejected it |
|---|---|---|
| **Leaflet** | DOM-based 2D mapping library | Cannot render vector tiles smoothly, lacks hardware acceleration (WebGL), poor rotation handling for navigation. |
| **OpenLayers** | Powerful, heavy GIS mapping library | Overly complex API for this use case. MapLibre GL JS offers better performance for consumer-facing navigation. |
| **Google Maps JS API** | Proprietary mapping SDK | Requires a billing account. Violates our "100% Free" principle. Cannot easily swap routing engines. |
| **Mapbox GL JS (v2+)** | Proprietary WebGL library | Requires an API key and billing after free tier. MapLibre is a direct, free alternative. |

## 2. Tile Provider Alternatives

| Technology | What it is | Why we rejected it |
|---|---|---|
| **MapTiler** | Commercial vector tile hosting | Free tier requires an API key and has hard limits (100k requests/month). |
| **Stadia Maps** | Commercial vector tile hosting | Requires API key. Focuses on custom styling, overkill for MVP. |
| **OSM Standard Tile Server** | Free raster tile server | Only provides raster (PNG) tiles, not vector tiles. Very strict usage limits. |

## 3. Routing Alternatives

| Technology | What it is | Why we rejected it |
|---|---|---|
| **Valhalla** | Open-source routing engine | Phenomenal engine, but public demo APIs are less stable than OSRM. Better suited for self-hosting in Phase 4. |
| **GraphHopper** | Open-source routing engine (Java) | Public API requires registration and an API key. |
| **Google Directions API** | Commercial routing | Costs $5 per 1,000 requests. Violates "100% Free" principle. |
| **Mapbox Directions API** | Commercial routing | Requires an API key. Tied closely to Mapbox ecosystem. |

## 4. Geocoding Alternatives

| Technology | What it is | Why we rejected it |
|---|---|---|
| **Pelias** | Open-source geocoding engine | Too heavy to self-host for an MVP (requires Elasticsearch). |
| **Photon** | Open-source geocoding engine | Good alternative to Nominatim, but Nominatim is the official OSM standard. |
| **Google Geocoding API** | Commercial geocoder | Costs money. Coordinates may mismatch slightly with OSM road graphs. |

## 5. Frontend Framework Alternatives

| Technology | What it is | Why we rejected it |
|---|---|---|
| **Vanilla JS** | No framework | UI state (search results, route steps, active navigation mode) becomes spaghetti code quickly. |
| **Angular** | Opinionated TS framework | Too heavy for an MVP. React's ecosystem integrates better with MapLibre hooks. |
| **Next.js** | React SSR framework | SSR (Server-Side Rendering) is useless for this app. The map and GPS require the browser object model (`window`, `navigator`), which breaks SSR. A pure SPA (Vite) is better. |

---

**Previous:** [Database Future](./08_database_future.md) | **Next:** [System Architecture](../02_SYSTEM_DESIGN/01_architecture.md)
