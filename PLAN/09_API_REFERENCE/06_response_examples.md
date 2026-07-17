# Internal API Response Examples

> **Document:** `09_API_REFERENCE/06_response_examples.md`  
> **Purpose:** Provide complete, sanitized JSON response examples from the Express backend to aid in frontend type generation and mocking.

---

## 1. GeocodedPlace (`/api/geocode`, `/api/reverse`)

This represents the normalized output from Nominatim. Notice that strings have been parsed to numbers where appropriate.

```json
{
  "id": "123456789",
  "name": "Eiffel Tower",
  "displayName": "Eiffel Tower, Avenue Anatole France, Gros-Caillou, 7th Arrondissement, Paris, Ile-de-France, Metropolitan France, 75007, France",
  "latitude": 48.8583736,
  "longitude": 2.29447447,
  "type": "attraction",
  "importance": 0.85234234,
  "bbox": [
    48.857,
    48.859,
    2.293,
    2.295
  ]
}
```

---

## 2. RouteInfo (`/api/route`)

This represents the normalized output from OSRM. Notice that `legs` have been flattened, and instructions have been generated.

```json
{
  "distance": 3450.5,
  "duration": 480.2,
  "geometry": {
    "type": "LineString",
    "coordinates": [
      [2.2945, 48.8584],
      [2.2950, 48.8581],
      [2.2960, 48.8575]
    ]
  },
  "steps": [
    {
      "distance": 150.0,
      "duration": 30.5,
      "name": "Avenue Anatole France",
      "instruction": "Head right onto Avenue Anatole France",
      "maneuver": {
        "type": "depart",
        "modifier": "right",
        "location": [2.2945, 48.8584]
      }
    },
    {
      "distance": 800.5,
      "duration": 120.0,
      "name": "Quai d'Orsay",
      "instruction": "Turn left onto Quai d'Orsay",
      "maneuver": {
        "type": "turn",
        "modifier": "left",
        "location": [2.2950, 48.8581]
      }
    },
    {
      "distance": 0,
      "duration": 0,
      "name": "",
      "instruction": "You have arrived at your destination.",
      "maneuver": {
        "type": "arrive",
        "location": [2.2960, 48.8575]
      }
    }
  ]
}
```

---

**Previous:** [Request Examples](./05_request_examples.md) | **Next:** [Phase 3: Search Implementation](../10_IMPLEMENTATION/03_phase3.md)
