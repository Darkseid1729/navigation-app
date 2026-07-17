# Internal API Request Examples

> **Document:** `09_API_REFERENCE/05_request_examples.md`  
> **Purpose:** Provide `curl` and `fetch` examples for interacting with our Express Backend API.

---

## 1. Geocode Search (Forward Geocoding)

Converts text to coordinates.

**cURL:**
```bash
curl "http://localhost:3001/api/geocode?q=eiffel+tower"
```

**JavaScript (Fetch):**
```javascript
const response = await fetch('/api/geocode?q=eiffel+tower');
const data = await response.json();
console.log(data); // Array of GeocodedPlace objects
```

---

## 2. Reverse Geocode (Identify)

Converts coordinates to text.

**cURL:**
```bash
curl "http://localhost:3001/api/reverse?lat=48.8584&lon=2.2945"
```

**JavaScript (Fetch):**
```javascript
const response = await fetch('/api/reverse?lat=48.8584&lon=2.2945');
const data = await response.json();
console.log(data); // Single GeocodedPlace object
```

---

## 3. Calculate Route

Calculates driving directions between two points.

**cURL:**
```bash
# Origin: Eiffel Tower (48.8584, 2.2945)
# Destination: Louvre Museum (48.8606, 2.3376)
curl "http://localhost:3001/api/route?originLat=48.8584&originLon=2.2945&destLat=48.8606&destLon=2.3376"
```

**JavaScript (Fetch):**
```javascript
const params = new URLSearchParams({
  originLat: 48.8584,
  originLon: 2.2945,
  destLat: 48.8606,
  destLon: 2.3376
});

const response = await fetch(`/api/route?${params.toString()}`);
const data = await response.json();
console.log(data); // RouteInfo object (distance, duration, geometry, steps)
```

---

**Previous:** [MapLibre API](./04_maplibre.md) | **Next:** [Response Examples](./06_response_examples.md)
