# The OpenStreetMap Ecosystem

> **Document:** `03_MAP_SYSTEM/10_openstreetmap.md`  
> **Purpose:** Explain the role of OpenStreetMap (OSM) as the foundational data layer for the entire application stack.

---

## 1. What is OpenStreetMap?

OpenStreetMap (OSM) is a collaborative project to create a free, editable map of the world. It is built by a community of mappers that contribute and maintain data about roads, trails, cafés, railway stations, and much more, all over the world.

### The Licensing Model
Unlike Google Maps or Mapbox data, OSM data is open-source under the **Open Database License (ODbL)**. This allows anyone to use, copy, and adapt the data, provided that they:
1. Credit OpenStreetMap and its contributors.
2. Share any modifications back to the community under the same license.

---

## 2. The Golden Rule of GIS Architecture: Data Consistency

In our navigation application, we use three distinct services:
1. **Tiles (OpenFreeMap):** Draws the visual map on the screen.
2. **Geocoding (Nominatim):** Turns "Buckingham Palace" into coordinates.
3. **Routing (OSRM):** Calculates the path along roads.

**CRITICAL ARCHITECTURE DECISION:** All three of these services *must* derive their data from the exact same source database. In our case, OpenStreetMap.

### What happens if you mix data sources?
If you use Google Maps for Geocoding, but OSM for Routing, the application will break in subtle ways:

1. **The "Across the Street" Bug:** Google's coordinate for a building might be 5 meters offset from OSM's coordinate. If you ask OSRM (using OSM data) to route to the Google coordinate, OSRM might snap that coordinate to a completely different road (e.g., an alleyway behind the building).
2. **The "Missing Road" Bug:** A newly built neighborhood might be in Google Maps but not yet in OSM. If you geocode the new address with Google, and ask OSRM to route there, OSRM will fail because it cannot find any roads near that coordinate in its database.

By ensuring Nominatim, OSRM, and OpenFreeMap all rely on the OSM database, we guarantee that a geocoded coordinate perfectly snaps to the routing graph, which perfectly aligns with the drawn map tiles.

---

## 3. How OSM Data is Structured

To understand why routing and geocoding work, you must understand how OSM models the world. It uses three basic primitives:

### 3.1 Nodes
A Node is a single point in space, defined by a latitude, longitude, and an ID. 
- E.g., A park bench, a specific tree, or a point along a road.

### 3.2 Ways
A Way is an ordered list of Nodes.
- **Open Ways (Lines):** Roads, rivers, trails. 
- **Closed Ways (Polygons):** Building footprints, lakes, parks.

### 3.3 Tags
Tags are key-value pairs assigned to Nodes or Ways that give them meaning. This is how OSRM knows how fast you can drive on a road.

Example of a Road (Way) in OSM:
```json
{
  "id": 12345,
  "nodes": [847, 848, 849],
  "tags": {
    "highway": "primary",
    "name": "Main Street",
    "maxspeed": "50",
    "oneway": "yes"
  }
}
```

- **Nominatim** indexes the `name` tag so you can search for it.
- **OSRM** reads the `highway` and `maxspeed` tags to calculate travel time, and the `oneway` tag to prevent illegal routing.
- **OpenFreeMap** reads the `highway` tag to decide how thick to draw the line.

---

**Previous:** [MapLibre](./09_maplibre.md) | **Next:** [GPS Accuracy](../04_GPS/03_accuracy.md)
