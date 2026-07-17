# Nominatim API Reference

> **Document:** `09_API_REFERENCE/02_nominatim.md`  
> **Purpose:** Reference for the public Nominatim API used in this project.

---

## 1. Policies & Limitations
- **Base URL:** `https://nominatim.openstreetmap.org`
- **Rate Limit:** Maximum 1 request per second per IP address.
- **Required Header:** `User-Agent` (Must uniquely identify your application).
- **Data Source:** OpenStreetMap.

---

## 2. Forward Geocoding (Search)

**Endpoint:** `GET /search`

Converts a free-text query into coordinates.

### Query Parameters
| Parameter | Default | Description |
|---|---|---|
| `q` | - | **Required.** The free-text search query (e.g., "Paris"). |
| `format` | `html` | **Always use `json`**. Format of the response. |
| `limit` | `10` | Maximum number of results to return (max 50). |
| `addressdetails` | `0` | If `1`, includes a detailed breakdown of the address hierarchy. |
| `viewbox` | - | `left,top,right,bottom`. Prefers results within this bounding box. |
| `bounded` | `0` | If `1`, strictly restricts results to the `viewbox`. |
| `countrycodes`| - | Comma-separated ISO 3166-1 alpha-2 codes (e.g., `gb,us,fr`) to restrict search. |

### Example Response (abbreviated)
```json
[
  {
    "place_id": 123456,
    "lat": "48.8584", // String
    "lon": "2.2945",  // String
    "display_name": "Eiffel Tower, Avenue Anatole France, Paris...",
    "class": "tourism",
    "type": "attraction",
    "importance": 0.85,
    "boundingbox": ["48.857", "48.859", "2.293", "2.295"],
    "address": {
      "tourism": "Eiffel Tower",
      "road": "Avenue Anatole France",
      "city": "Paris",
      "country": "France"
    }
  }
]
```

---

## 3. Reverse Geocoding

**Endpoint:** `GET /reverse`

Converts latitude and longitude into an address.

### Query Parameters
| Parameter | Default | Description |
|---|---|---|
| `lat` | - | **Required.** Latitude (WGS84). |
| `lon` | - | **Required.** Longitude (WGS84). |
| `format` | `xml` | **Always use `json`**. Format of the response. |
| `zoom` | `18` | Level of detail required (0=Country, 10=City, 18=Building). |
| `addressdetails` | `1` | Include a breakdown of the address. |

### Example Response (abbreviated)
```json
{
  "place_id": 123456,
  "lat": "48.8584",
  "lon": "2.2945",
  "display_name": "Eiffel Tower, Avenue Anatole France, Paris...",
  "address": {
    "tourism": "Eiffel Tower",
    "road": "Avenue Anatole France",
    "city": "Paris",
    "country": "France"
  }
}
```

---

**Previous:** [Browser Geolocation](./01_browser_geolocation.md) | **Next:** [OSRM API](./03_osrm.md)
