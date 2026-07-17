# OSRM Deep Dive

> **Document:** `05_ROUTING/02_osrm.md`  
> **Purpose:** Thoroughly explain what OSRM is, how it works internally, and how to use its API for our navigation application.

---

## 1. What Is OSRM?

**OSRM (Open Source Routing Machine)** is a high-performance, open-source routing engine designed specifically for calculating shortest paths over large road networks — especially data from OpenStreetMap.

It was originally developed by researchers at the University of Karlsruhe (Germany) and is now maintained by Mapbox (though the codebase remains open source under the BSD license).

### Key Characteristics

| Property | Value |
|---|---|
| **License** | BSD 2-Clause (fully open source) |
| **Language** | C++ (backend), Protocol Buffers |
| **Primary algorithm** | Contraction Hierarchies (CH) |
| **Alternative algorithm** | Multi-Level Dijkstra (MLD) |
| **Data source** | OpenStreetMap (.osm.pbf files) |
| **Query speed** | 1-5 milliseconds for most routes |
| **Public API** | `router.project-osrm.org` |
| **Self-hostable** | Yes (Docker available) |

---

## 2. How OSRM Works Internally

OSRM operates in two distinct phases:

### Phase 1: Preprocessing (Done Once, Before Serving Requests)

The preprocessing phase converts raw OSM data into an optimized routing graph. This is done once when setting up an OSRM server.

```
OpenStreetMap Data (.osm.pbf)
           │
           ▼
    ┌─────────────────┐
    │  osrm-extract   │  Parses OSM data, applies routing profile
    │                 │  (which roads are drivable, speed limits, etc.)
    └────────┬────────┘
             │ .osrm file (graph)
             ▼
    ┌─────────────────┐
    │  osrm-contract  │  Applies Contraction Hierarchies
    │                 │  (ranks nodes, adds shortcut edges)
    └────────┬────────┘
             │ .osrm.hsgr, .osrm.ch files
             ▼
    ┌─────────────────┐
    │   osrm-routed   │  HTTP server, loads graph into RAM
    │                 │  Ready to serve routing queries
    └─────────────────┘
```

### Phase 2: Query Processing (Every Routing Request)

When a request arrives:

```
HTTP Request: /route/v1/driving/2.2945,48.8584;2.3522,48.8566

                    │
                    ▼
         ┌──────────────────┐
         │  Map input       │
         │  coordinates to  │  Find nearest road nodes to
         │  road graph      │  the given lat/lon points
         └────────┬─────────┘
                  │
                  ▼
         ┌──────────────────┐
         │  Bidirectional   │
         │  Dijkstra on     │  Searches "upward" in the
         │  CH graph        │  Contraction Hierarchy
         └────────┬─────────┘
                  │
                  ▼
         ┌──────────────────┐
         │  Unpack path     │  Shortcut edges are expanded
         │  (shortcut       │  back into real road segments
         │  expansion)      │
         └────────┬─────────┘
                  │
                  ▼
         ┌──────────────────┐
         │  Generate steps  │  Creates turn-by-turn
         │  and geometry    │  instructions and GeoJSON
         └────────┬─────────┘
                  │
                  ▼
              JSON Response
```

---

## 3. The Public OSRM API

The public OSRM demo server is hosted at: `https://router.project-osrm.org`

> **Usage Policy:** The public server is for testing only. For production use, self-host OSRM or use a commercial provider. For an MVP/portfolio project, the public server is acceptable.

### 3.1 Route Service

**Purpose:** Calculate the fastest route between two or more coordinates.

**URL Pattern:**
```
GET https://router.project-osrm.org/route/v1/{profile}/{coordinates}
```

| Parameter | Description |
|---|---|
| `profile` | `driving`, `cycling`, or `foot` |
| `coordinates` | Semicolon-separated `longitude,latitude` pairs |

**Query Parameters:**

| Parameter | Default | Values | Description |
|---|---|---|---|
| `steps` | `false` | `true/false` | Include turn-by-turn steps |
| `geometries` | `polyline` | `polyline`, `polyline6`, `geojson` | Route geometry format |
| `overview` | `simplified` | `simplified`, `full`, `false` | Route overview geometry |
| `annotations` | `false` | `true/false` | Additional metadata per segment |

**Example Request:**
```
GET https://router.project-osrm.org/route/v1/driving/2.2945,48.8584;2.3522,48.8566?steps=true&geometries=geojson&overview=full
```

This requests a driving route from `[lon=2.2945, lat=48.8584]` (Eiffel Tower) to `[lon=2.3522, lat=48.8566]` (Notre-Dame Cathedral).

---

## 4. Understanding the OSRM Route Response

The response is a JSON object. Here is the structure with explanations:

```json
{
  "code": "Ok",
  "routes": [
    {
      "distance": 5432.8,
      "duration": 1243.6,
      "geometry": {
        "type": "LineString",
        "coordinates": [
          [2.2945, 48.8584],
          [2.2948, 48.8581],
          ...
        ]
      },
      "legs": [
        {
          "distance": 5432.8,
          "duration": 1243.6,
          "summary": "Avenue Anatole France, Quai d'Orsay",
          "steps": [
            {
              "distance": 92.3,
              "duration": 22.7,
              "geometry": { ... },
              "name": "Avenue Anatole France",
              "mode": "driving",
              "maneuver": {
                "location": [2.2945, 48.8584],
                "bearing_before": 0,
                "bearing_after": 45,
                "type": "depart",
                "modifier": "right"
              },
              "intersections": [ ... ]
            },
            {
              "distance": 210.5,
              "duration": 51.2,
              "name": "Quai d'Orsay",
              "maneuver": {
                "type": "turn",
                "modifier": "left",
                "location": [2.2960, 48.8575]
              }
            }
          ]
        }
      ]
    }
  ],
  "waypoints": [
    { "name": "Avenue Anatole France", "location": [2.29453, 48.85837], "hint": "..." },
    { "name": "Rue du Cloître Notre-Dame", "location": [2.34924, 48.85245], "hint": "..." }
  ]
}
```

### Field Reference

**Top Level:**

| Field | Type | Description |
|---|---|---|
| `code` | string | `"Ok"` on success, error code otherwise |
| `routes` | array | One or more route alternatives |
| `waypoints` | array | Snapped coordinates (nearest road point) |

**Route Object (`routes[0]`):**

| Field | Type | Unit | Description |
|---|---|---|---|
| `distance` | number | meters | Total route distance |
| `duration` | number | seconds | Total estimated travel time |
| `geometry` | GeoJSON | — | Full route path as LineString |
| `legs` | array | — | Segments between waypoints |

**Step Object (`routes[0].legs[0].steps[n]`):**

| Field | Type | Description |
|---|---|---|
| `distance` | number | Distance of this step in meters |
| `duration` | number | Estimated time for this step in seconds |
| `name` | string | Name of the road being traveled |
| `mode` | string | `"driving"`, `"walking"`, etc. |
| `maneuver` | object | Describes the action at the start of this step |
| `geometry` | GeoJSON | Path geometry for this individual step |

**Maneuver Object:**

| Field | Type | Description |
|---|---|---|
| `type` | string | The maneuver type (see table below) |
| `modifier` | string | Direction of the maneuver |
| `location` | array | `[lon, lat]` of the maneuver point |
| `bearing_before` | number | Degrees of travel before the maneuver |
| `bearing_after` | number | Degrees of travel after the maneuver |

**Maneuver Types:**

| Type | Description |
|---|---|
| `depart` | Starting the route |
| `turn` | Make a turn |
| `merge` | Merge onto a road |
| `on ramp` | Take a highway on-ramp |
| `off ramp` | Take a highway off-ramp |
| `fork` | Take a fork in the road |
| `end of road` | Reach a dead end |
| `continue` | Continue straight |
| `roundabout` | Enter a roundabout |
| `exit roundabout` | Exit a roundabout |
| `rotary` | Enter a named rotary |
| `arrive` | Arrive at destination |

**Maneuver Modifiers:**

| Modifier | Visual Direction |
|---|---|
| `uturn` | ↩ U-turn |
| `sharp left` | ↰ Sharp left |
| `left` | ← Left |
| `slight left` | ↖ Slight left |
| `straight` | ↑ Straight |
| `slight right` | ↗ Slight right |
| `right` | → Right |
| `sharp right` | ↱ Sharp right |

---

## 5. Generating Human-Readable Instructions

OSRM returns raw maneuver data. Your application must convert it to readable instructions.

### Simple Instruction Template Engine

```typescript
function buildInstruction(step: OSRMStep): string {
  const { type, modifier } = step.maneuver;
  const roadName = step.name ? `onto ${step.name}` : '';
  
  switch (type) {
    case 'depart':
      return `Head ${modifier} ${roadName}`;
      
    case 'turn':
      return `Turn ${modifier} ${roadName}`;
      
    case 'merge':
      return `Merge ${modifier} ${roadName}`;
      
    case 'on ramp':
      return `Take the ramp ${modifier} ${roadName}`;
      
    case 'off ramp':
      return `Take the exit ${modifier} ${roadName}`;
      
    case 'roundabout':
      return `Enter the roundabout ${roadName}`;
      
    case 'exit roundabout':
      return `Exit the roundabout ${roadName}`;
      
    case 'continue':
      return `Continue straight ${roadName}`;
      
    case 'arrive':
      return modifier === 'left' ? 'Your destination is on the left'
           : modifier === 'right' ? 'Your destination is on the right'
           : 'You have arrived at your destination';
           
    default:
      return `Continue ${roadName}`;
  }
}
```

### Distance Formatting

```typescript
function formatDistance(meters: number): string {
  if (meters < 1000) {
    return `${Math.round(meters)} m`;
  } else {
    return `${(meters / 1000).toFixed(1)} km`;
  }
}
```

### Duration Formatting

```typescript
function formatDuration(seconds: number): string {
  if (seconds < 60) {
    return `${Math.round(seconds)} sec`;
  } else if (seconds < 3600) {
    return `${Math.round(seconds / 60)} min`;
  } else {
    const hours = Math.floor(seconds / 3600);
    const mins = Math.round((seconds % 3600) / 60);
    return mins > 0 ? `${hours} hr ${mins} min` : `${hours} hr`;
  }
}
```

---

## 6. Error Handling

| Error Code | HTTP Status | Meaning | Handling |
|---|---|---|---|
| `Ok` | 200 | Success | Process response |
| `InvalidUrl` | 400 | Malformed request URL | Fix coordinate format |
| `InvalidService` | 400 | Wrong service name | Check URL path |
| `InvalidVersion` | 400 | Wrong API version | Use v1 |
| `NoSegment` | 200 | Input point not near a road | Adjust input coordinates |
| `NotImplemented` | 400 | Feature not supported | Use alternative |
| `NoRoute` | 200 | No route found | Show error to user |

---

## 7. OSRM vs. Alternatives

| Feature | OSRM | Valhalla | GraphHopper |
|---|---|---|---|
| Speed | **Fastest** (CH, ~1ms) | Fast (matrix) | Fast |
| Turn restrictions | Yes | Yes | Yes |
| Custom profiles | Lua scripts | JSON config | Java API |
| Public free API | Yes | Partial | Yes (limited) |
| Self-hosting complexity | Moderate | Moderate | Easy (Java) |
| Traffic support | No (static) | Yes | Yes |
| Walking/cycling | Yes | Yes | Yes |
| Transit routing | No | No | Yes (GTFS) |

**For our MVP:** OSRM is the best choice. Fastest, simplest, best public API.

---

## 8. Self-Hosting OSRM (Future Reference)

When the application grows beyond the public API's fair-use limits, self-hosting OSRM via Docker is straightforward:

```bash
# Download OpenStreetMap data (example: a small region)
wget https://download.geofabrik.de/europe/great-britain-latest.osm.pbf

# Run OSRM preprocessing
docker run -t -v "${PWD}:/data" ghcr.io/project-osrm/osrm-backend osrm-extract \
  -p /opt/car.lua /data/great-britain-latest.osm.pbf

docker run -t -v "${PWD}:/data" ghcr.io/project-osrm/osrm-backend osrm-partition \
  /data/great-britain-latest.osrm

docker run -t -v "${PWD}:/data" ghcr.io/project-osrm/osrm-backend osrm-customize \
  /data/great-britain-latest.osrm

# Start OSRM server
docker run -t -i -p 5000:5000 -v "${PWD}:/data" ghcr.io/project-osrm/osrm-backend \
  osrm-routed --algorithm mld /data/great-britain-latest.osrm
```

Then update the API URL in your backend from `router.project-osrm.org` to `localhost:5000`.

---

**Previous:** [Routing Engine Overview](./01_routing_engine.md) | **Next:** [Route Generation](./03_route_generation.md)
