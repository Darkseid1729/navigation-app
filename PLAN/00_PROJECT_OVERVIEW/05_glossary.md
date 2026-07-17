# Glossary

> **Document:** `00_PROJECT_OVERVIEW/05_glossary.md`  
> **Purpose:** Define every technical term used throughout this documentation so any engineer can read the docs without prior GIS knowledge.

---

## Navigation to Glossary Sections

- [A–C](#a-c)
- [D–F](#d-f)
- [G–I](#g-i)
- [J–L](#j-l)
- [M–O](#m-o)
- [P–R](#p-r)
- [S–V](#s-v)
- [W–Z](#w-z)

---

## A–C

### API (Application Programming Interface)
A defined contract by which two software systems communicate. In this project, we use three external APIs: the Browser Geolocation API (built into browsers), the Nominatim API (geocoding), and the OSRM API (routing).

### A* (A-Star)
A graph search algorithm that finds the shortest path between two nodes. Unlike Dijkstra's algorithm, A* uses a **heuristic** (an estimate of the remaining distance) to guide its search, making it significantly faster. Used in routing engines. See: [A* Algorithm](../05_ROUTING/05_astar.md).

### Bounding Box (bbox)
A rectangular geographic area defined by two coordinate pairs: the southwest corner (minimum latitude, minimum longitude) and the northeast corner (maximum latitude, maximum longitude). Used in API requests to limit search results to a specific region.

```
NE corner (max_lat, max_lon)
        ┌────────┐
        │        │
        │  bbox  │
        │        │
        └────────┘
SW corner (min_lat, min_lon)
```

### Browser Geolocation API
A W3C standard JavaScript API that allows web applications to request the device's current geographic location. Uses GPS, Wi-Fi, cell tower, or IP geolocation depending on hardware availability.

### Bucket (MapLibre)
An internal data structure in MapLibre GL JS that groups map features of the same type (e.g., all road lines) into a single GPU-uploadable buffer for efficient rendering.

### Contraction Hierarchies (CH)
A preprocessing technique for road graphs that dramatically speeds up shortest-path queries. Nodes are ranked by "importance" and contracted (removed) iteratively, with shortcuts added to preserve shortest paths. The primary algorithm used by OSRM. See: [Contraction Hierarchies](../05_ROUTING/06_contraction_hierarchies.md).

### Coordinate
A numeric pair (latitude, longitude) that uniquely identifies a point on Earth's surface. Expressed as `[latitude, longitude]` in most GIS systems but `[longitude, latitude]` in GeoJSON (which follows the mathematical convention).

> ⚠️ **Common mistake:** GeoJSON uses [lon, lat] order. Most navigation APIs expect [lat, lon]. Always check the convention.

### CRS (Coordinate Reference System)
A framework for associating coordinates with positions on the Earth. The most common CRSs used in this project are WGS84 (latitude/longitude) and Web Mercator (meters).

---

## D–F

### Dead Reckoning
A navigation technique that estimates current position based on a previously known position, plus estimated speed and direction of travel. Used as a fallback when GPS signal is temporarily lost.

### Delta Encoding
A compression technique where values are stored as the **difference from the previous value** rather than as absolute values. Used in polyline encoding because coordinate differences along a route are small numbers.

### Dijkstra's Algorithm
A classic graph algorithm that finds the shortest path from a starting node to all other nodes in a weighted graph. Guaranteed to find the optimal path if all edge weights are non-negative. OSRM uses a bidirectional version of this as part of its Contraction Hierarchies approach. See: [Dijkstra](../05_ROUTING/04_dijkstra.md).

### ETA (Estimated Time of Arrival)
The predicted time it will take to complete a journey, calculated from the current time plus the estimated travel duration.

### EPSG:3857
The official identifier for the Web Mercator projection coordinate reference system. Used by OpenStreetMap tile servers. Measures position in meters from the equator/prime meridian.

### EPSG:4326
The official identifier for the WGS84 coordinate reference system. Used by GPS receivers. Measures position in degrees of latitude and longitude.

### Feature (GeoJSON)
A GeoJSON object representing a geographic entity. Contains: a `geometry` (Point, LineString, Polygon, etc.) and `properties` (metadata like name, type, etc.).

### Forward Geocoding
The process of converting a human-readable address or place name into geographic coordinates. Example: "Eiffel Tower, Paris" → `[48.8584, 2.2945]`. See: [Forward Geocoding](../06_GEOCODING/02_forward_geocoding.md).

---

## G–I

### GeoJSON
An open standard format for encoding geographic data using JSON. Used extensively in this project to represent map features, routes, and points. See the [GeoJSON specification](https://geojson.org/).

```json
{
  "type": "Feature",
  "geometry": {
    "type": "Point",
    "coordinates": [2.2945, 48.8584]
  },
  "properties": {
    "name": "Eiffel Tower"
  }
}
```

### Geocoding
The general term for converting between addresses/place names and geographic coordinates. Encompasses both forward geocoding and reverse geocoding.

### GPS (Global Positioning System)
A satellite-based radio navigation system operated by the United States Space Force. Provides location information to any device with a GPS receiver worldwide. Uses trilateration with timing signals from at least 4 satellites. See: [How GPS Works](../04_GPS/01_how_gps_works.md).

### Graph (Road Graph)
In routing, the road network is represented as a mathematical graph where **nodes** are intersections or road endpoints, and **edges** are road segments between them. Each edge has a weight (travel time or distance).

### Heuristic
An educated estimate used in algorithms to guide search direction. In A*, the heuristic estimates the remaining distance from the current node to the goal. A good heuristic (like straight-line distance) makes A* much faster than Dijkstra.

### HMR (Hot Module Replacement)
A Vite development feature that updates changed code in the browser instantly without a full page reload. Critical for fast development iteration.

### HTTP (HyperText Transfer Protocol)
The protocol used for communication between the browser and web servers, and between the frontend backend and external APIs.

### Index (Map Feature Index)
A spatial data structure in MapLibre that allows efficient lookup of which map features appear at a given screen position. Enables click interactions on map features.

---

## J–L

### JSON (JavaScript Object Notation)
A lightweight text format for structured data exchange. Used by all APIs in this project (GeoJSON, Nominatim responses, OSRM responses).

### Lag
In GPS tracking, the delay between the device's actual movement and the map's response. Caused by GPS signal processing time, API round-trip time, and JavaScript rendering.

### Layer (MapLibre)
A visual rendering instruction in MapLibre GL JS that specifies how geographic data from a **source** should be drawn. Layers have types: `background`, `fill`, `line`, `symbol`, `raster`, `circle`, `heatmap`, `fill-extrusion`.

### Latitude
The north-south position of a point on Earth, measured in degrees from the equator (0°) to the poles (±90°). Positive = North, Negative = South.

```
90°N (North Pole)
     │
     │
  0°  ─── equator
     │
     │
90°S (South Pole)
```

### Layer Z-Order
The stacking order of MapLibre layers. Layers defined later in the style are rendered on top. Route lines should appear above tile layers but below markers.

### Leg (OSRM)
A section of a route between two consecutive waypoints. A simple A→B route has one leg. An A→B→C route has two legs. Each leg contains step-by-step instructions.

### Longitude
The east-west position of a point on Earth, measured in degrees from the Prime Meridian (0°) in Greenwich, England. Ranges from -180° to +180°.

---

## M–O

### Maneuver (OSRM)
An action required at a specific point in a route, such as turning left, merging, or entering a roundabout. Described by a `type` (e.g., "turn") and a `modifier` (e.g., "left").

### MapLibre GL JS
An open-source, community-maintained fork of the Mapbox GL JS mapping library. Uses WebGL for hardware-accelerated rendering of vector tiles. See: [MapLibre Deep Dive](../03_MAP_SYSTEM/09_maplibre.md).

### Marker
A visual element placed at a specific geographic coordinate on a map. In this project, markers indicate the user's current location and the selected destination.

### Mercator Projection
A cylindrical map projection created by Gerardus Mercator in 1569. Preserves angles (conformal) but distorts area, especially near the poles. The basis for the Web Mercator projection used in web maps.

### Metadata
Additional information attached to a geographic feature. For a road, metadata might include the road name, speed limit, road type, and access restrictions.

### MVT (Mapbox Vector Tile)
The standard format for encoding vector tile data using Protocol Buffers (PBF). Despite the name, it is an open standard used by MapLibre and other libraries.

### Node (Graph Theory)
A point in a road graph representing an intersection or road endpoint. Also called a "vertex."

### Nominatim
An open-source geocoding engine that indexes OpenStreetMap data and provides a REST API for forward and reverse geocoding. See: [Nominatim Deep Dive](../06_GEOCODING/01_nominatim.md).

### OpenFreeMap
A free, open-source vector tile hosting service based on OpenStreetMap data. Provides a public tile endpoint compatible with MapLibre GL JS, requiring no API key.

### OpenStreetMap (OSM)
A collaborative, volunteer-contributed map of the world. The geographic data source for all features in this project: map tiles, geocoding (Nominatim), and routing (OSRM). See: [OpenStreetMap](../03_MAP_SYSTEM/10_openstreetmap.md).

### OSRM (Open Source Routing Machine)
A high-performance open-source routing engine that processes OpenStreetMap data to compute driving routes. Uses Contraction Hierarchies for millisecond-speed routing. See: [OSRM Deep Dive](../05_ROUTING/02_osrm.md).

---

## P–R

### PBF (Protocol Buffer Format)
A binary serialization format developed by Google. More compact and faster to parse than JSON. Used by vector tiles (MVT format) and by Nominatim/OSRM data dumps.

### Polyline Encoding
A compression algorithm developed by Google that encodes a series of latitude/longitude coordinates as a compact ASCII string. Used in OSRM responses and Google Maps API responses. See: [Polyline Encoding](../05_ROUTING/07_polyline.md).

### Projection
The mathematical transformation used to represent the curved surface of the Earth on a flat 2D map. All projections introduce some distortion. The Web Mercator projection is the industry standard for web maps.

### Raster Tile
A map tile delivered as a pre-rendered image (PNG or JPEG). Tiles are requested by zoom level, X, and Y coordinates. Simple to serve but cannot be restyled on the client. See: [Raster Tiles](../03_MAP_SYSTEM/04_raster_tiles.md).

### Reverse Geocoding
The process of converting geographic coordinates into a human-readable address or place name. Example: `[48.8584, 2.2945]` → "Eiffel Tower, Paris, France". See: [Reverse Geocoding](../06_GEOCODING/03_reverse_geocoding.md).

### Road Graph
See **Graph (Road Graph)**.

### Route
A computed path from an origin to a destination along a road network. Contains: geometry (the path to draw), distance (total meters), duration (total seconds), and step-by-step instructions.

### Route Leg
See **Leg (OSRM)**.

### Route Step
A single instruction in a turn-by-turn navigation sequence. Contains: maneuver type, street name, distance, duration, and geometry.

---

## S–V

### SDK (Software Development Kit)
A collection of libraries, tools, and documentation for building on top of a specific platform. MapLibre GL JS is the SDK used for map rendering.

### Sensor Fusion
The combination of data from multiple sensors (GPS, accelerometer, gyroscope, barometer, Wi-Fi) to produce a more accurate position estimate than any single sensor alone.

### Source (MapLibre)
A data source registered with a MapLibre map. Can be of type: `vector`, `raster`, `geojson`, `image`, `video`. Layers reference sources to render their data.

### Step (OSRM)
See **Route Step**.

### Style (MapLibre)
A JSON document that defines everything about how a MapLibre map looks: which tile sources to use, which layers to render, and how each layer should be styled (colors, widths, fonts, etc.).

### Tile
A 256×256 (or 512×512) pixel square image or data file that represents a specific geographic area at a specific zoom level. Web maps are built from thousands of these tiles assembled into a seamless image.

### Tile Server
A server that serves map tiles in response to HTTP requests following the XYZ scheme: `/{zoom}/{x}/{y}.png` or `/{zoom}/{x}/{y}.pbf`.

### Trilateration
The geometric technique used by GPS to determine position by measuring the distance to at least three known reference points (satellites). Not to be confused with triangulation (which uses angles, not distances).

### Turn-by-Turn Navigation
A navigation mode where specific driving instructions are provided at each decision point (turn, merge, exit, etc.) as the user progresses along the route.

### TypeScript
A statically-typed superset of JavaScript. Adds type annotations that are checked at compile time, catching errors before runtime. All code in this project is written in TypeScript.

### Vector Tile
A map tile delivered as binary-encoded geographic data (not a pre-rendered image). The client renders the tile using its own style rules. Enables smooth zooming, rotation, and dynamic restyling. See: [Vector Tiles](../03_MAP_SYSTEM/03_vector_tiles.md).

---

## W–Z

### Waypoint
A specific geographic coordinate that a route must pass through. A route has at minimum two waypoints (origin and destination). Multi-stop routes have intermediate waypoints.

### WebGL (Web Graphics Library)
A JavaScript API for rendering 2D and 3D graphics using the GPU directly from the browser. MapLibre GL JS uses WebGL to render map tiles and overlays at GPU speeds.

### Web Mercator
A variant of the Mercator projection that treats the Earth as a perfect sphere (not an ellipsoid) for computational simplicity. The standard projection for all web mapping services. Officially EPSG:3857. See: [Projection](../03_MAP_SYSTEM/05_projection.md).

### WGS84 (World Geodetic System 1984)
The standard coordinate reference system used by GPS. Defines Earth as an ellipsoid and uses latitude/longitude in degrees. All GPS devices output coordinates in WGS84. Officially EPSG:4326.

### XYZ Scheme
The standard naming convention for map tiles: `/{zoom}/{x}/{y}`. The `x` and `y` values are tile column and row numbers within the zoom-level grid.

### Zoom Level
A discrete scale step in a tiled map. At zoom 0, the entire world fits in one tile. Each zoom level doubles the number of tiles in each direction. Zoom 18 is street-level detail. See: [Zoom Levels](../03_MAP_SYSTEM/07_zoom_levels.md).

---

*This glossary is maintained throughout the project. If you encounter a term not defined here, add it.*

---

**Previous:** [Non-Goals](./04_non_goals.md) | **Next:** [Tech Stack Overview](../01_TECH_STACK/01_overview.md)
