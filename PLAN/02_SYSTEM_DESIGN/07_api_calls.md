# Internal API Contract

> **Document:** `02_SYSTEM_DESIGN/07_api_calls.md`  
> **Purpose:** Document the API contract between the React Frontend and the Express Backend.

---

## 1. Overview

The Express backend exposes a RESTful API to the frontend. All endpoints are prefixed with `/api`. All endpoints return JSON.

**Base URL (Development):** `http://localhost:3001`

---

## 2. Geocoding Endpoints

### 2.1 Forward Geocoding (Search)
Converts a text string into geographic coordinates.

**Endpoint:** `GET /api/geocode`

**Query Parameters:**
| Parameter | Type | Required | Description |
|---|---|---|---|
| `q` | string | Yes | The search query (e.g., "Eiffel Tower") |
| `limit` | number | No | Max results to return (default: 5, max: 10) |

**Response (200 OK):**
```json
[
  {
    "id": "nom-300000",
    "name": "Eiffel Tower",
    "displayName": "Eiffel Tower, Avenue Anatole France, Paris, France",
    "latitude": 48.8584,
    "longitude": 2.2945,
    "type": "attraction",
    "importance": 0.95
  }
]
```
*(Note: The backend normalizes the raw Nominatim response into this cleaner format, parsing string coordinates into numbers).*

**Error Responses:**
- `400 Bad Request`: Missing `q` parameter.
- `429 Too Many Requests`: Exceeded rate limit.
- `502 Bad Gateway`: Upstream Nominatim server failed.

---

### 2.2 Reverse Geocoding (Identify)
Converts geographic coordinates into a human-readable address.

**Endpoint:** `GET /api/reverse`

**Query Parameters:**
| Parameter | Type | Required | Description |
|---|---|---|---|
| `lat` | number | Yes | Latitude |
| `lon` | number | Yes | Longitude |

**Response (200 OK):**
```json
{
  "id": "nom-300000",
  "name": "Eiffel Tower",
  "displayName": "Eiffel Tower, Avenue Anatole France, Paris, France",
  "latitude": 48.8584,
  "longitude": 2.2945,
  "type": "attraction",
  "importance": 0.95
}
```

---

## 3. Routing Endpoints

### 3.1 Get Route
Calculates a driving route between two points.

**Endpoint:** `GET /api/route`

**Query Parameters:**
| Parameter | Type | Required | Description |
|---|---|---|---|
| `originLat` | number | Yes | Starting latitude |
| `originLon` | number | Yes | Starting longitude |
| `destLat` | number | Yes | Ending latitude |
| `destLon` | number | Yes | Ending longitude |

**Response (200 OK):**
```json
{
  "distance": 5432.8,
  "duration": 1243.6,
  "geometry": {
    "type": "LineString",
    "coordinates": [
      [2.2945, 48.8584],
      [2.2948, 48.8581]
    ]
  },
  "steps": [
    {
      "distance": 92.3,
      "duration": 22.7,
      "name": "Avenue Anatole France",
      "instruction": "Head right onto Avenue Anatole France",
      "maneuver": {
        "location": [2.2945, 48.8584],
        "type": "depart",
        "modifier": "right"
      }
    }
  ]
}
```
*(Note: The backend parses the raw OSRM response, builds the human-readable `instruction` string, and flattens the `legs` array into a single `steps` array for easier frontend consumption).*

**Error Responses:**
- `400 Bad Request`: Missing or invalid coordinate parameters.
- `404 Not Found`: No valid road route found between points.
- `502 Bad Gateway`: Upstream OSRM server failed.

---

## 4. System Endpoints

### 4.1 Health Check
Used for monitoring and verifying backend connectivity.

**Endpoint:** `GET /health`

**Response (200 OK):**
```json
{
  "status": "ok",
  "timestamp": "2023-10-27T12:00:00Z"
}
```

---

**Previous:** [Rendering Pipeline](./06_rendering_pipeline.md) | **Next:** [State Management](./08_state_management.md)
