# Basic Navigation App — Engineering Blueprint

> **Version:** 1.0.0  
> **Created:** 2026-07-17  
> **Status:** Planning Phase  
> **Author:** Engineering Team

---

## What Is This Document?

This `PLAN` folder is the complete **engineering blueprint** for the Basic Navigation Application. It contains every design decision, architectural diagram, technology evaluation, API reference, and implementation guide needed to build, test, deploy, and maintain this project.

A developer who has never built a navigation application before should be able to read only the contents of this folder and emerge with enough knowledge to implement the entire system from scratch.

---

## Who Should Read This?

| Reader | What to Read |
|---|---|
| **New Developer** | Start at `00_PROJECT_OVERVIEW/`, then `01_TECH_STACK/`, then all theory sections |
| **Implementer** | Focus on `10_IMPLEMENTATION/` after reading architecture |
| **Reviewer / Architect** | Read `02_SYSTEM_DESIGN/` and `01_TECH_STACK/` |
| **Frontend Dev** | Read `07_FRONTEND/`, `03_MAP_SYSTEM/`, `09_API_REFERENCE/` |
| **GIS Engineer** | Read `03_MAP_SYSTEM/`, `04_GPS/`, `05_ROUTING/`, `06_GEOCODING/` |
| **DevOps** | Read `11_DEPLOYMENT/` |

---

## Folder Structure

```
PLAN/
│
├── README.md                          ← You are here
│
├── 00_PROJECT_OVERVIEW/
│   ├── 01_goal.md                     ← What we are building and why
│   ├── 02_scope.md                    ← What is in and out of scope
│   ├── 03_features.md                 ← Feature list with detail
│   ├── 04_non_goals.md                ← Explicit exclusions
│   └── 05_glossary.md                 ← Terminology dictionary
│
├── 01_TECH_STACK/
│   ├── 01_overview.md                 ← Full stack summary
│   ├── 02_frontend.md                 ← React, Vite, TypeScript, TailwindCSS
│   ├── 03_backend.md                  ← Node.js, Express
│   ├── 04_mapping.md                  ← MapLibre GL JS, OpenFreeMap
│   ├── 05_geocoding.md                ← Nominatim
│   ├── 06_routing.md                  ← OSRM
│   ├── 07_browser_geolocation.md      ← Web Geolocation API
│   ├── 08_database_future.md          ← PostgreSQL + PostGIS roadmap
│   └── 09_alternative_technologies.md ← Why alternatives were rejected
│
├── 02_SYSTEM_DESIGN/
│   ├── 01_architecture.md             ← Complete system architecture
│   ├── 02_component_diagram.md        ← Component relationships
│   ├── 03_sequence_diagrams.md        ← Request/response flows
│   ├── 04_data_flow.md                ← How data moves through the system
│   ├── 05_navigation_flow.md          ← Navigation lifecycle
│   ├── 06_rendering_pipeline.md       ← Map rendering steps
│   ├── 07_api_calls.md                ← All external API calls
│   └── 08_state_management.md         ← Application state design
│
├── 03_MAP_SYSTEM/
│   ├── 01_how_maps_work.md            ← Maps 101 for developers
│   ├── 02_tile_system.md              ← Tile pyramid and XYZ scheme
│   ├── 03_vector_tiles.md             ← Vector tiles deep dive
│   ├── 04_raster_tiles.md             ← Raster tiles explained
│   ├── 05_projection.md               ← Web Mercator projection
│   ├── 06_coordinate_system.md        ← Lat/Lng, WGS84, EPSG:3857
│   ├── 07_zoom_levels.md              ← Zoom levels and scale
│   ├── 08_rendering.md                ← WebGL rendering in MapLibre
│   ├── 09_maplibre.md                 ← MapLibre GL JS deep dive
│   └── 10_openstreetmap.md            ← OpenStreetMap data model
│
├── 04_GPS/
│   ├── 01_how_gps_works.md            ← GPS satellites and trilateration
│   ├── 02_browser_geolocation.md      ← Browser Geolocation API
│   ├── 03_accuracy.md                 ← Accuracy factors and measurement
│   ├── 04_permissions.md              ← Permission model and UX
│   ├── 05_location_updates.md         ← Watching position changes
│   └── 06_sensor_fusion.md            ← GPS + WiFi + Cell tower fusion
│
├── 05_ROUTING/
│   ├── 01_routing_engine.md           ← What routing engines do
│   ├── 02_osrm.md                     ← OSRM deep dive
│   ├── 03_route_generation.md         ← How routes are computed
│   ├── 04_dijkstra.md                 ← Dijkstra's algorithm
│   ├── 05_astar.md                    ← A* algorithm
│   ├── 06_contraction_hierarchies.md  ← CH speed-up technique
│   ├── 07_polyline.md                 ← Polyline encoding/decoding
│   └── 08_turn_by_turn.md             ← Turn-by-turn navigation logic
│
├── 06_GEOCODING/
│   ├── 01_nominatim.md                ← Nominatim deep dive
│   ├── 02_forward_geocoding.md        ← Address to coordinates
│   ├── 03_reverse_geocoding.md        ← Coordinates to address
│   └── 04_search_pipeline.md          ← Full search flow
│
├── 07_FRONTEND/
│   ├── 01_react_architecture.md       ← React patterns used
│   ├── 02_components.md               ← Component catalog
│   ├── 03_pages.md                    ← Page structure
│   ├── 04_hooks.md                    ← Custom React hooks
│   ├── 05_services.md                 ← API service layer
│   ├── 06_types.md                    ← TypeScript type system
│   └── 07_state.md                    ← State management design
│
├── 08_UI_UX/
│   ├── 01_wireframes.md               ← ASCII wireframes
│   ├── 02_screen_design.md            ← Detailed screen specs
│   ├── 03_mobile_layout.md            ← Mobile-first design
│   ├── 04_desktop_layout.md           ← Desktop layout
│   ├── 05_color_system.md             ← Color palette and tokens
│   └── 06_icons.md                    ← Icon strategy
│
├── 09_API_REFERENCE/
│   ├── 01_browser_geolocation.md      ← Geolocation API reference
│   ├── 02_nominatim.md                ← Nominatim API reference
│   ├── 03_osrm.md                     ← OSRM API reference
│   ├── 04_maplibre.md                 ← MapLibre GL JS API reference
│   ├── 05_request_examples.md         ← Real request examples
│   └── 06_response_examples.md        ← Real response examples
│
├── 10_IMPLEMENTATION/
│   ├── 01_phase1.md                   ← Project setup
│   ├── 02_phase2.md                   ← Map display
│   ├── 03_phase3.md                   ← Location detection
│   ├── 04_phase4.md                   ← Search and geocoding
│   ├── 05_phase5.md                   ← Routing and directions
│   ├── 06_phase6.md                   ← Turn-by-turn navigation
│   ├── 07_checklists.md               ← Implementation checklists
│   ├── 08_testing.md                  ← Testing strategy
│   ├── 09_debugging.md                ← Debugging guide
│   └── 10_common_problems.md          ← Known issues and fixes
│
└── 11_DEPLOYMENT/
    ├── 01_local_setup.md              ← Local development setup
    ├── 02_environment.md              ← Environment variables
    ├── 03_build.md                    ← Production build process
    ├── 04_deployment.md               ← Deployment guide
    └── 05_future_scaling.md           ← Scaling roadmap
```

---

## Reading Order for New Developers

If you are new to navigation applications, follow this reading order:

1. `00_PROJECT_OVERVIEW/01_goal.md` — Understand what we're building
2. `00_PROJECT_OVERVIEW/05_glossary.md` — Learn the vocabulary
3. `03_MAP_SYSTEM/01_how_maps_work.md` — Understand digital maps
4. `04_GPS/01_how_gps_works.md` — Understand GPS
5. `05_ROUTING/01_routing_engine.md` — Understand routing
6. `01_TECH_STACK/01_overview.md` — Understand our chosen tools
7. `02_SYSTEM_DESIGN/01_architecture.md` — See the full picture
8. `10_IMPLEMENTATION/01_phase1.md` — Start building

---

## Technology Summary

| Category | Technology | Why |
|---|---|---|
| **Frontend Framework** | React 18 + TypeScript | Component model, strong typing |
| **Build Tool** | Vite | Fast HMR, modern ESM |
| **Styling** | TailwindCSS | Utility-first, rapid development |
| **Map Library** | MapLibre GL JS | Free, open-source, WebGL performance |
| **Map Tiles** | OpenFreeMap | Free, no API key, OSM-based |
| **Routing Engine** | OSRM (public API) | Free, fast, open-source |
| **Geocoding** | Nominatim (public API) | Free, OSM-based, no API key |
| **Backend** | Node.js + Express | Request proxying, rate limiting |
| **GPS** | Browser Geolocation API | Built-in, no dependencies |

---

## Core Principles

1. **Everything is free** — No paid APIs, no payment walls
2. **No authentication** — Zero friction for the MVP
3. **Open source only** — Every tool can be self-hosted
4. **Educational clarity** — Code should teach, not just work
5. **Mobile first** — Navigation is primarily a mobile use case

---

## Quick Links

- [Project Goal](./00_PROJECT_OVERVIEW/01_goal.md)
- [Full Tech Stack](./01_TECH_STACK/01_overview.md)
- [System Architecture](./02_SYSTEM_DESIGN/01_architecture.md)
- [Implementation Phase 1](./10_IMPLEMENTATION/01_phase1.md)
- [OSRM API Reference](./09_API_REFERENCE/03_osrm.md)
- [Nominatim API Reference](./09_API_REFERENCE/02_nominatim.md)

---

*This document was generated as part of the engineering planning phase. It represents the intended design and may evolve during implementation.*
