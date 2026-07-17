# Nominatim Deep Dive

> **Document:** `06_GEOCODING/01_nominatim.md`  
> **Purpose:** Explain what Nominatim is, how it works internally, how to use its API, and what limitations to design around.

---

## 1. What Is Nominatim?

**Nominatim** (from the Latin word for "by name") is an open-source geocoding engine that powers the search feature on the official OpenStreetMap website (openstreetmap.org). It converts between human-readable place descriptions and geographic coordinates.

It was developed as part of the OpenStreetMap ecosystem and is the most widely used free geocoder in the world.

### Key Properties

| Property | Value |
|---|---|
| **License** | GPL v2 (open source) |
| **Language** | C, Python, PostgreSQL |
| **Data Source** | OpenStreetMap |
| **Public API** | `nominatim.openstreetmap.org` |
| **Self-hostable** | Yes (complex, requires OSM import) |
| **API Key** | None required for public instance |
| **Rate Limit** | 1 request per second per IP |

---

## 2. How Nominatim Works Internally

Understanding the internals helps you build more effective search queries and debug unexpected results.

### 2.1 Data Ingestion

Nominatim runs as a PostgreSQL-based system. When set up:

1. **OSM data is imported** using `osm2pgsql` into a PostgreSQL database
2. **Address hierarchy is built** — Every place is linked to its administrative parents (street → suburb → city → county → country)
3. **Search index is created** — Text search tables are built for efficient lookup
4. **Geometry is stored** — Polygons and points are stored in PostGIS-enabled columns

The entire planet's OSM data requires approximately 1 TB of storage after import.

### 2.2 The Address Hierarchy

Nominatim understands a geographic hierarchy:

```
Planet
  └── Country (e.g., United Kingdom)
        └── State/Region (e.g., England)
              └── County (e.g., Greater London)
                    └── City (e.g., London)
                          └── Borough (e.g., City of Westminster)
                                └── Suburb (e.g., Soho)
                                      └── Street (e.g., Oxford Street)
                                            └── House Number (e.g., 150)
```

This hierarchy allows Nominatim to resolve an address from partial information: "Oxford Street, London" matches because it knows Oxford Street is in London, which is in England, which is in the UK.

### 2.3 Forward Geocoding Query Processing

When you search "Buckingham Palace, London":

```
Input: "Buckingham Palace, London"
            │
            ▼
    Tokenize query into
    words and phrases
            │
            ▼
    Look up each token in
    the search index
            │
            ▼
    Score results based on:
    - Exact vs. fuzzy match
    - Importance of place (Wikipedia rank)
    - Geographic scope
    - Proximity of tokens in hierarchy
            │
            ▼
    Return top N results
    ordered by relevance score
```

---

## 3. The API Endpoints

All requests are made to: `https://nominatim.openstreetmap.org`

### 3.1 Search (Forward Geocoding)

**URL:** `GET /search`

**Required Parameters:**

| Parameter | Description |
|---|---|
| `q` | Free-form search query |
| `format` | Response format: `json` (always use this) |

**Optional Parameters:**

| Parameter | Description | Example |
|---|---|---|
| `limit` | Max number of results (1-50, default 10) | `limit=5` |
| `countrycodes` | Restrict to specific countries (ISO 3166-1 alpha-2) | `countrycodes=gb,fr` |
| `viewbox` | Bias results to a bounding box | `viewbox=-0.5,51.0,0.5,51.8` |
| `bounded` | `1` = restrict strictly to viewbox | `bounded=1` |
| `addressdetails` | `1` = include full address breakdown | `addressdetails=1` |
| `dedupe` | `1` = remove duplicate results | `dedupe=1` |
| `language` | Preferred language for results | `accept-language=en` |

**Example Request:**
```
GET https://nominatim.openstreetmap.org/search?q=Buckingham+Palace&format=json&limit=3&addressdetails=1
```

**Required Headers:**
```
User-Agent: NavigationApp/1.0 (contact@example.com)
```
> ⚠️ Nominatim's usage policy requires a valid `User-Agent`. Requests without one may be blocked.

### 3.2 Reverse Geocoding

**URL:** `GET /reverse`

**Parameters:**

| Parameter | Description |
|---|---|
| `lat` | Latitude of the point |
| `lon` | Longitude of the point |
| `format` | `json` |
| `zoom` | Level of detail (0=country, 18=building, default=18) |

**Example Request:**
```
GET https://nominatim.openstreetmap.org/reverse?lat=51.5014&lon=-0.1419&format=json&zoom=18
```

---

## 4. Response Format

### 4.1 Search Response

```json
[
  {
    "place_id": 300000000,
    "licence": "Data © OpenStreetMap contributors, ODbL 1.0",
    "osm_type": "way",
    "osm_id": 123456789,
    "boundingbox": ["51.4999", "51.5030", "-0.1440", "-0.1380"],
    "lat": "51.5014",
    "lon": "-0.1419",
    "display_name": "Buckingham Palace, Buckingham Gate, St. James's, City of Westminster, London, Greater London, England, SW1A 1AA, United Kingdom",
    "class": "tourism",
    "type": "attraction",
    "importance": 0.8925,
    "icon": "https://nominatim.openstreetmap.org/ui/mapicons/tourist_attraction.p.20.png",
    "address": {
      "attraction": "Buckingham Palace",
      "road": "Buckingham Gate",
      "suburb": "St. James's",
      "city_district": "City of Westminster",
      "city": "London",
      "state_district": "Greater London",
      "state": "England",
      "postcode": "SW1A 1AA",
      "country": "United Kingdom",
      "country_code": "gb"
    }
  }
]
```

**Key Fields:**

| Field | Type | Description |
|---|---|---|
| `lat` | string | Latitude (note: this is a string, not number!) |
| `lon` | string | Longitude (note: this is a string, not number!) |
| `display_name` | string | Full human-readable address |
| `importance` | number | Relevance score (0-1), higher = more important |
| `class` | string | OSM feature class (e.g., "amenity", "highway") |
| `type` | string | OSM feature type (e.g., "restaurant", "primary") |
| `boundingbox` | array | `[minLat, maxLat, minLon, maxLon]` |
| `address` | object | Structured address components (with `addressdetails=1`) |

> ⚠️ **Important:** `lat` and `lon` are returned as **strings**, not numbers. Always parse them:
> ```typescript
> const lat = parseFloat(result.lat);
> const lon = parseFloat(result.lon);
> ```

### 4.2 Reverse Response

```json
{
  "place_id": 300000000,
  "lat": "51.5014",
  "lon": "-0.1419",
  "display_name": "Buckingham Palace, Buckingham Gate, ...",
  "address": {
    "attraction": "Buckingham Palace",
    "road": "Buckingham Gate",
    "city": "London",
    "country": "United Kingdom"
  }
}
```

---

## 5. TypeScript Interface Definitions

```typescript
// types/nominatim.ts

export interface NominatimSearchResult {
  place_id: number;
  osm_type: 'node' | 'way' | 'relation';
  osm_id: number;
  lat: string;          // String! Parse to float before use
  lon: string;          // String! Parse to float before use
  display_name: string;
  class: string;
  type: string;
  importance: number;
  boundingbox: [string, string, string, string]; // [minLat, maxLat, minLon, maxLon]
  address?: NominatimAddress;
}

export interface NominatimAddress {
  attraction?: string;
  building?: string;
  house_number?: string;
  road?: string;
  suburb?: string;
  city_district?: string;
  city?: string;
  municipality?: string;
  county?: string;
  state?: string;
  postcode?: string;
  country?: string;
  country_code?: string;
}

// Our normalized type (after parsing Nominatim data)
export interface GeocodedPlace {
  id: string;
  name: string;           // Short place name
  displayName: string;    // Full formatted address
  latitude: number;       // Parsed float
  longitude: number;      // Parsed float
  type: string;
  importance: number;
  bbox?: [number, number, number, number]; // [west, south, east, north]
}
```

---

## 6. Usage Policy and Limitations

The public Nominatim server has strict usage requirements:

| Requirement | Detail |
|---|---|
| **Rate limit** | Maximum 1 request per second |
| **User-Agent** | Must include a valid User-Agent identifying your app |
| **Bulk geocoding** | Prohibited on public server |
| **Attribution** | "© OpenStreetMap contributors" must be displayed |
| **Caching** | Results should be cached client-side |

### How We Comply

Our Express backend acts as a proxy and:
1. Sets the required `User-Agent` header on all requests to Nominatim
2. Implements a simple request queue to stay under 1 req/sec
3. Can add caching (Redis in Phase 3) to reduce repeat requests

### Rate Limiting Implementation

```typescript
// backend/services/nominatimService.ts

class RateLimiter {
  private lastRequestTime = 0;
  private readonly minInterval = 1000; // 1 second minimum between requests
  
  async waitIfNeeded(): Promise<void> {
    const now = Date.now();
    const timeSinceLast = now - this.lastRequestTime;
    
    if (timeSinceLast < this.minInterval) {
      await new Promise(resolve => 
        setTimeout(resolve, this.minInterval - timeSinceLast)
      );
    }
    
    this.lastRequestTime = Date.now();
  }
}

const rateLimiter = new RateLimiter();

async function searchPlaces(query: string): Promise<NominatimSearchResult[]> {
  await rateLimiter.waitIfNeeded();
  
  const response = await fetch(
    `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(query)}&format=json&limit=5`,
    {
      headers: {
        'User-Agent': 'BasicNavigationApp/1.0 (https://github.com/yourorg/nav-app)'
      }
    }
  );
  
  return response.json();
}
```

---

## 7. Common Problems and Solutions

| Problem | Cause | Solution |
|---|---|---|
| No results for valid place | Spelling variation | Use fuzzy search / try multiple queries |
| Wrong country results | No geographic bias | Add `countrycodes` or `viewbox` parameter |
| Results in wrong language | No language preference | Add `Accept-Language` header |
| `lat`/`lon` NaN after parsing | Forgot that they're strings | Always `parseFloat(result.lat)` |
| 429 Too Many Requests | Rate limit exceeded | Implement request throttling in backend |
| Results blocked | Missing User-Agent | Set User-Agent header on backend |
| Inconsistent result quality | OSM data completeness varies by region | Inform users that coverage varies |

---

## 8. Alternatives to Public Nominatim

For high-traffic applications:

| Option | Cost | Notes |
|---|---|---|
| **Self-hosted Nominatim** | Server cost only | Requires 1TB+ disk, 24GB+ RAM for planet |
| **Photon** | Free self-hosted | Elasticsearch-based, faster than Nominatim |
| **Pelias** | Free self-hosted | Modern geocoder, multiple data sources |
| **Maptiler Geocoding** | Free tier limited | API key required |
| **LocationIQ** | Free tier (5000/day) | Nominatim-based, higher rate limits |

For our MVP, the public Nominatim API is sufficient.

---

**Previous:** [Search Pipeline](./04_search_pipeline.md) | **Next:** [Forward Geocoding](./02_forward_geocoding.md)
