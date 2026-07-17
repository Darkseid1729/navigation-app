# Route Generation & Snap to Grid

> **Document:** `05_ROUTING/03_route_generation.md`  
> **Purpose:** Explain the concept of "snapping" and how raw GPS coordinates are mapped to the routing graph.

---

## 1. The Disconnect Between Reality and the Graph

If a user requests a route from their current location, the Geolocation API might return:
`[48.85837, 2.29448]` (Standing in the grass near the Eiffel Tower).

The OSRM routing engine only knows about **roads**. It cannot route you across grass, through a building, or over water because there are no mathematical edges (lines) there in its database.

## 2. Snapping to the Grid

When OSRM receives a coordinate, the very first thing it must do is find the closest valid node on the road network. This process is called **Snapping**.

```
  User GPS Point ◉
                 │
                 │ (Snapping distance)
                 ▼
═════════════════X══════════════════ Road Segment (Graph Edge)
```

OSRM finds point `X` and uses it as the actual starting point for the routing algorithm.

## 3. The `waypoints` Response

Because the route actually starts at `X`, not at `◉`, OSRM returns a `waypoints` array in its JSON response. 

This tells the frontend exactly where the route *actually* starts and ends, and the distance between the user's raw coordinate and the snapped coordinate.

```json
"waypoints": [
  {
    "name": "Avenue Anatole France",
    "location": [2.29453, 48.85837], // The SNAPPED coordinate (X)
    "distance": 14.5 // Meters from original GPS point (◉)
  },
  {
    "name": "Rue de Rivoli",
    "location": [2.35222, 48.85661],
    "distance": 5.2
  }
]
```

## 4. Why Snapping Causes Bugs (The Highway Problem)

Snapping is purely mathematical. OSRM looks for the physically closest road edge to the GPS coordinate. 

**The Problem:** What if you are standing on a local road directly *underneath* a massive highway overpass?

Mathematically, the highway edge (30 meters above you in the Z-axis, but 0 meters away in the X/Y axis) is closer than the local road edge (5 meters away horizontally). OSRM will snap your starting point to the highway. 

Your route will begin on the highway, and the first instruction will make no sense ("Continue on I-95" when you are on Main St).

### Mitigation: The Radius Parameter
In advanced OSRM usage, you can pass a `radiuses` parameter and a `bearings` parameter. If you know the user is traveling at 45 degrees, OSRM will only snap to roads heading roughly 45 degrees, preventing the "snapped to the bridge above me" problem.

For our MVP, we rely on standard nearest-neighbor snapping, but it is important to understand why errors occur.

---

**Previous:** [OSRM Deep Dive](./02_osrm.md) | **Next:** [Dijkstra Algorithm](./04_dijkstra.md)
