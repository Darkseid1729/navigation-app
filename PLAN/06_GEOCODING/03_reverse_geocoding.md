# Reverse Geocoding

> **Document:** `06_GEOCODING/03_reverse_geocoding.md`  
> **Purpose:** Explain reverse geocoding, its use cases in a navigation app, and how Nominatim resolves coordinates to addresses.

---

## 1. The Core Challenge

Reverse geocoding is the process of turning coordinates `[48.8584, 2.2945]` into a human-readable string like `"Eiffel Tower, Paris"`.

In a navigation application, this is typically triggered when:
1. The user "long-presses" or clicks directly on the map.
2. The app wants to display the user's current starting location as text (e.g., "Current Location (123 Main St)").

The primary challenge here is **Zoom Level resolution**. If you click on a building, do you want the name of the building, the street address, the neighborhood, or the city?

## 2. Using Nominatim for Reverse Geocoding

We use the Nominatim `/reverse` endpoint to handle coordinate lookups.

### Base Request
```
GET /reverse?lat={latitude}&lon={longitude}&format=json
```

### The Zoom Parameter

Nominatim requires a `zoom` parameter (integer from 0 to 18) to determine how specific the answer should be. This matches the standard map zoom levels perfectly.

- `zoom=3` (Country level) → Returns "France"
- `zoom=10` (City level) → Returns "Paris"
- `zoom=16` (Street level) → Returns "Avenue Anatole France"
- `zoom=18` (Building level) → Returns "Eiffel Tower"

In our application, if a user clicks the map, we should generally request `zoom=18` to get the most specific detail possible, then format the address upwards.

## 3. How Nominatim Computes It

When Nominatim receives a `[lat, lon]`, it doesn't just do a simple nearest-neighbor search. 

1. **Polygon Inclusion:** It first checks if the point falls *inside* any known building footprints or park boundaries.
2. **Nearest Road:** If it's not inside a building, it finds the mathematically nearest road.
3. **Hierarchy Traversal:** Once it identifies the specific node (e.g., the Eiffel Tower node), it looks up that node's parent relations in the database.
   - Parent = City of Westminster
   - Grandparent = London
   - Great-Grandparent = England

This hierarchy traversal is what populates the detailed `address` JSON object in the response.

## 4. Edge Cases & UX Handling

### Clicking in the Middle of the Ocean
If the user clicks in the ocean, Nominatim will return a `404 Not Found` or an error object `{ "error": "Unable to geocode" }`. 
- **UX Fix:** The app must catch this gracefully and perhaps display "Unknown Location" or the raw coordinates instead of crashing.

### Dropping Pins on Highways
If a user drops a pin on an interstate highway, there is no "street address." Nominatim will return the highway name (e.g., "I-95").
- **UX Fix:** The frontend formatter must not blindly try to append a house number to everything. It must gracefully degrade to just showing the road name and city.

---

**Previous:** [Forward Geocoding](./02_forward_geocoding.md) | **Next:** [Search Pipeline](./04_search_pipeline.md)
