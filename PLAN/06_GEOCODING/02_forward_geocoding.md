# Forward Geocoding

> **Document:** `06_GEOCODING/02_forward_geocoding.md`  
> **Purpose:** Document how the application translates user text input into geographic coordinates.

---

## 1. The Core Challenge

Forward geocoding is the process of turning a string like `"Eiffel Tower"` into coordinates `[48.8584, 2.2945]`.

The primary challenge in forward geocoding for a consumer application is **ambiguity**.
If a user types `"Springfield"`, there are 34 Springfields in the United States alone. The geocoder must guess which one the user means, usually based on their current location or the viewport of the map.

## 2. Using Nominatim for Search

We use the Nominatim `/search` endpoint to handle free-text search.

### Base Request
```
GET /search?q={query}&format=json
```

### Improving Relevance (Biasing)

To solve the "Springfield" ambiguity problem, we pass additional parameters to Nominatim based on the user's current context.

**1. Viewbox Biasing (`viewbox`)**
We tell Nominatim the coordinates of the current screen bounds. It will still search the whole world, but it will artificially boost the relevance scores of results that fall inside this box.

```
&viewbox=left,top,right,bottom
&viewbox=-0.2,51.6,0.2,51.4 (Approximate London bounding box)
```

**2. Strict Bounding (`bounded=1`)**
If we append `&bounded=1`, Nominatim will **only** return results inside the viewbox, entirely ignoring the rest of the world. (We generally avoid this, as a user in London might legitimately want to search for "Eiffel Tower" to plan a trip).

**3. Address Details (`addressdetails=1`)**
By default, Nominatim returns a single massive string for the address (`display_name`). By passing this parameter, we get a parsed JSON object breaking down the address into `road`, `suburb`, `city`, `country`, which is much easier to format cleanly in a React UI.

## 3. The Transformation Layer

The raw JSON from Nominatim is difficult to use in a strict TypeScript environment. 
- Coordinates are strings.
- Bounding boxes are strings.
- The `type` and `class` fields are OSM-specific jargon (`highway=residential`, `amenity=cafe`).

The backend proxy (`/api/geocode`) is responsible for sanitizing this response before the React frontend ever sees it.

### Example Transformation Function:

```typescript
function transformNominatimResponse(rawResult: any): GeocodedPlace {
  return {
    id: rawResult.place_id.toString(),
    // Parse coordinates to floats safely
    latitude: parseFloat(rawResult.lat),
    longitude: parseFloat(rawResult.lon),
    // Create a concise primary name (e.g., "Eiffel Tower")
    name: extractShortName(rawResult),
    // Keep the full address for the subtitle
    displayName: rawResult.display_name,
    // Safely parse the bounding box (useful for flying the map camera)
    bbox: rawResult.boundingbox.map((str: string) => parseFloat(str))
  };
}

function extractShortName(raw: any): string {
  if (raw.address) {
    if (raw.address.amenity) return raw.address.amenity;
    if (raw.address.tourism) return raw.address.tourism;
    if (raw.address.road) return raw.address.road;
  }
  // Fallback: take the first part of the comma-separated display name
  return raw.display_name.split(',')[0].trim();
}
```

---

**Previous:** [Nominatim](./01_nominatim.md) | **Next:** [Reverse Geocoding](./03_reverse_geocoding.md)
