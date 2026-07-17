# OSRM API Reference

> **Document:** `09_API_REFERENCE/03_osrm.md`  
> **Purpose:** Quick reference for the public OSRM Routing API.

---

## 1. Policies & Limitations
- **Base URL:** `https://router.project-osrm.org`
- **Usage Policy:** Strictly for testing, development, and portfolio use. Production use requires self-hosting.
- **Data Source:** OpenStreetMap.

---

## 2. Route Service

**Endpoint:** `GET /route/v1/{profile}/{coordinates}`

Calculates the shortest path between two or more points.

### Path Parameters
| Parameter | Description |
|---|---|
| `profile` | Usually `driving`, `walking`, or `cycling`. |
| `coordinates` | Semicolon-separated list of `{longitude},{latitude}` pairs. (e.g., `-74.0,40.7;-73.9,40.8`). Note the Lon/Lat order! |

### Query Parameters
| Parameter | Default | Values | Description |
|---|---|---|---|
| `alternatives` | `false` | `true/false/number` | Search for alternative routes. |
| `steps` | `false` | `true/false` | **Required for navigation.** Returns turn-by-turn instructions. |
| `annotations` | `false` | `true/false/string` | Returns additional metadata per edge (speed, duration, distance). |
| `geometries` | `polyline` | `polyline/polyline6/geojson` | Format of the returned route geometry. Use `geojson` for easy MapLibre integration. |
| `overview` | `simplified` | `simplified/full/false` | Add overview geometry either full, simplified or not at all. Use `full` for smooth rendering on map. |

### Example Request
```
GET /route/v1/driving/-0.1419,51.5014;-0.1276,51.5074?steps=true&geometries=geojson&overview=full
```

### Example Response (abbreviated)
```json
{
  "code": "Ok",
  "routes": [
    {
      "distance": 2154.2,
      "duration": 542.1,
      "geometry": {
        "type": "LineString",
        "coordinates": [
          [-0.1419, 51.5014],
          [-0.1418, 51.5015]
        ]
      },
      "legs": [
        {
          "distance": 2154.2,
          "duration": 542.1,
          "steps": [
            {
              "distance": 150.0,
              "duration": 35.0,
              "name": "Buckingham Gate",
              "maneuver": {
                "type": "depart",
                "modifier": "right",
                "location": [-0.1419, 51.5014]
              },
              "geometry": { ... }
            }
          ]
        }
      ]
    }
  ],
  "waypoints": [
    {
      "name": "Buckingham Gate",
      "location": [-0.1419, 51.5014]
    }
  ]
}
```

---

## 3. Nearest Service (Optional)

**Endpoint:** `GET /nearest/v1/{profile}/{coordinates}`

Snaps a coordinate to the nearest road network node.

*Use Case: Verifying if a user's GPS coordinate is actually on a road before starting navigation.*

### Query Parameters
| Parameter | Default | Description |
|---|---|---|
| `number` | `1` | Number of nearest segments returns (max 100). |

---

**Previous:** [Nominatim API](./02_nominatim.md) | **Next:** [MapLibre API](./04_maplibre.md)
