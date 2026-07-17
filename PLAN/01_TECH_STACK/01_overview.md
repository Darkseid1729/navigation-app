# Tech Stack Overview

> **Document:** `01_TECH_STACK/01_overview.md`  
> **Purpose:** Provide a high-level view of every technology used in this project, why it was chosen, and how the pieces fit together.

---

## 1. The Philosophy Behind the Stack

Every technology in this stack was selected by applying the following filter criteria:

| Criterion | Why It Matters |
|---|---|
| **Free** | No credit card required, no hidden costs |
| **Open Source** | Code is auditable, self-hostable, and community-supported |
| **Actively Maintained** | Security patches, bug fixes, and new features |
| **Beginner Friendly** | Good documentation, large community, many tutorials |
| **Portfolio-Appropriate** | Technologies that employers recognize and value |
| **Scalable** | The same tech can grow from MVP to production |

If a technology fails any one of these criteria without a compelling reason, it was rejected.

---

## 2. Full Stack Diagram

```
┌─────────────────────────────────────────────────────────────────┐
│                        USER'S BROWSER                           │
│                                                                 │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │                     REACT APPLICATION                    │  │
│  │                                                          │  │
│  │  ┌─────────────┐  ┌──────────────┐  ┌───────────────┐  │  │
│  │  │ MapLibre    │  │  React       │  │  TailwindCSS  │  │  │
│  │  │ GL JS       │  │  Components  │  │  Styling      │  │  │
│  │  │ (WebGL Map) │  │  (UI)        │  │               │  │  │
│  │  └──────┬──────┘  └──────┬───────┘  └───────────────┘  │  │
│  │         │                │                               │  │
│  │  ┌──────▼────────────────▼──────────────────────────┐   │  │
│  │  │              TYPESCRIPT SERVICES LAYER            │   │  │
│  │  │  geocodingService | routingService | locationSvc  │   │  │
│  │  └──────────────────────────────────────────────────┘   │  │
│  └──────────────────────────────────────────────────────────┘  │
│                                                                 │
│         GPS Sensor ──► Browser Geolocation API                  │
└─────────────────────────────────────────────────────────────────┘
                              │
                              │ HTTP
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                   NODE.JS / EXPRESS BACKEND                      │
│                                                                 │
│          (Proxy layer for rate limiting + CORS)                  │
│                                                                 │
│    /api/geocode ──► Nominatim proxy                             │
│    /api/route   ──► OSRM proxy                                  │
│    /api/reverse ──► Nominatim reverse proxy                     │
└─────────────────────────────────────────────────────────────────┘
          │                              │
          ▼                              ▼
┌──────────────────┐         ┌──────────────────────┐
│   NOMINATIM      │         │   OSRM               │
│   PUBLIC API     │         │   PUBLIC API          │
│   (Geocoding)    │         │   (Routing)           │
│   nominatim.     │         │   router.project-     │
│   openstreetmap  │         │   osrm.org            │
│   .org           │         │                       │
└──────────────────┘         └──────────────────────┘

          │ (Map Tiles — no backend involvement)
          ▼
┌──────────────────────────────────────────────────────┐
│   OPENFREEMAP CDN (tiles.openfreemap.org)            │
│   Serves vector tiles directly to MapLibre in browser│
│   Data source: OpenStreetMap                         │
└──────────────────────────────────────────────────────┘
```

---

## 3. Technology Stack Table

### 3.1 Frontend

| Technology | Version | Role | Why Chosen |
|---|---|---|---|
| **React** | 18.x | UI Component Framework | Industry standard, component model, hooks ecosystem |
| **TypeScript** | 5.x | Type-safe JavaScript | Catches errors at compile time, better DX |
| **Vite** | 5.x | Build Tool + Dev Server | Fastest HMR, native ESM, simple config |
| **TailwindCSS** | 3.x | Utility-First CSS | Rapid styling, consistent design tokens |
| **MapLibre GL JS** | 4.x | Map Rendering | Free, WebGL-accelerated, open-source fork of Mapbox |

### 3.2 Backend

| Technology | Version | Role | Why Chosen |
|---|---|---|---|
| **Node.js** | 20.x LTS | Runtime | JavaScript everywhere, huge ecosystem |
| **Express** | 4.x | HTTP Server | Minimal, well-understood, beginner-friendly |
| **cors** | 2.x | CORS Middleware | Handles cross-origin requests from frontend |
| **axios** or **node-fetch** | Latest | HTTP Client | Makes requests to external APIs |

### 3.3 External APIs (Free, No Key Required)

| Service | Provider | Role | Rate Limits |
|---|---|---|---|
| **Nominatim** | OpenStreetMap Foundation | Forward/Reverse Geocoding | 1 req/sec |
| **OSRM** | Project OSRM team | Route Calculation | Fair use (no hard limit) |
| **OpenFreeMap** | hyperknot/openfreemap | Vector Map Tiles | No limits (free forever) |

### 3.4 Device APIs

| API | Role | Notes |
|---|---|---|
| **Browser Geolocation API** | Location Detection | W3C standard, built into all browsers |

### 3.5 Future (Phase 4+)

| Technology | Role |
|---|---|
| **PostgreSQL** | Persistent storage for routes, favorites |
| **PostGIS** | Geospatial extensions for PostgreSQL |
| **Redis** | Caching geocoding results |

---

## 4. Why These Technologies, Not Alternatives

### 4.1 Why MapLibre, not Leaflet?

| Criterion | MapLibre GL JS | Leaflet |
|---|---|---|
| Rendering engine | WebGL (GPU) | DOM + Canvas (CPU) |
| Vector tile support | Native, first-class | Via plugins only |
| Smooth rotation | Yes (GPU handles it) | No |
| Style flexibility | Full JSON style spec | Limited |
| Performance (large data) | Excellent | Degrades |
| Bundle size | ~800KB | ~42KB |
| **Verdict** | **Better for navigation** | Better for simple markers |

For a navigation app, MapLibre's WebGL rendering is essential. The map needs to rotate as the user moves, render route lines smoothly, and handle vector tile data efficiently. Leaflet cannot do this without significant performance compromise.

### 4.2 Why OpenFreeMap, not MapTiler or Mapbox?

| Provider | Cost | API Key | Privacy |
|---|---|---|---|
| OpenFreeMap | **Free forever** | **None** | No tracking |
| MapTiler Free | 100k tile requests/month | Required | Analytics logged |
| Mapbox | $200/month after 50k loads | Required | Proprietary |
| OSM tile server | Free | None | Rate limited |

OpenFreeMap is the clear winner for an MVP that needs to be truly free with no configuration friction.

### 4.3 Why OSRM, not Valhalla or GraphHopper?

| Engine | Speed | Customization | Public API | Setup |
|---|---|---|---|---|
| **OSRM** | Milliseconds (CH) | Low (Lua profiles) | Yes | Simple |
| **Valhalla** | Moderate | High (dynamic costing) | Some | Moderate |
| **GraphHopper** | Fast | High | Free tier available | Moderate |

OSRM is chosen because:
1. Its public API is free and stable
2. It returns results in milliseconds using Contraction Hierarchies
3. The response format is clean and well-documented
4. It integrates directly with MapLibre via GeoJSON geometry

### 4.4 Why Nominatim, not Google Geocoding or MapTiler Geocoding?

| Service | Cost | Data Source | Rate Limits |
|---|---|---|---|
| **Nominatim** | **Free** | OpenStreetMap | 1 req/sec |
| Google Geocoding API | $5 per 1000 requests | Google proprietary | Requires billing |
| MapTiler Geocoding | Limited free tier | Various | API key required |

Nominatim is chosen because it is completely free, uses OSM data (consistent with our map tiles), and has no API key requirement.

### 4.5 Why Vite, not Create React App or Webpack?

| Tool | Build Speed | HMR Speed | Configuration |
|---|---|---|---|
| **Vite** | Very fast (ESBuild) | Instant | Minimal |
| Create React App | Slow | Moderate | Opaque |
| Webpack | Configurable | Slow | Complex |

Vite's HMR (Hot Module Replacement) updates changed components in milliseconds during development. This dramatically improves developer experience when iterating on UI components.

---

## 5. Development Environment Requirements

| Tool | Version | Purpose |
|---|---|---|
| **Node.js** | 20.x LTS | Run backend + build tools |
| **npm** | 10.x | Package management |
| **Git** | 2.x | Version control |
| **Modern Browser** | Chrome 90+ / Firefox 90+ | WebGL support required |

---

## 6. Network Flow Summary

```
User Action                  Browser                    External Services
─────────────────────────────────────────────────────────────────────────
Open app         ──► Load index.html                (Vite/static server)
                 ──► Load MapLibre GL JS             (bundle)
                 ──► Fetch map style JSON  ──────────► OpenFreeMap CDN
                 ──► Fetch map tiles       ──────────► OpenFreeMap CDN

Allow location   ──► navigator.geolocation           (device GPS/WiFi)
                 ◄── {latitude, longitude}

Type search      ──► /api/geocode?q=...  ──────────► Express backend
                                         ──────────► Nominatim API
                 ◄── [{display_name, lat, lon}]

Select + route   ──► /api/route          ──────────► Express backend
                                         ──────────► OSRM API
                 ◄── {routes: [{geometry, distance, duration, steps}]}

Draw route       ──► MapLibre addLayer                (WebGL render)
```

---

## 7. Further Reading

- [Frontend Stack Detail](./02_frontend.md)
- [Backend Stack Detail](./03_backend.md)
- [Mapping Technology Detail](./04_mapping.md)
- [Geocoding Detail](./05_geocoding.md)
- [Routing Detail](./06_routing.md)
- [Alternative Technologies Rejected](./09_alternative_technologies.md)

---

**Previous:** [Glossary](../00_PROJECT_OVERVIEW/05_glossary.md) | **Next:** [Frontend Stack](./02_frontend.md)
