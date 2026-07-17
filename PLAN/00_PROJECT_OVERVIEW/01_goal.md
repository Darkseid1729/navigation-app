# Project Goal

> **Document:** `00_PROJECT_OVERVIEW/01_goal.md`  
> **Purpose:** Define what we are building, why we are building it, and what success looks like.

---

## 1. Purpose of This Document

Before writing a single line of code, every engineer on the team must deeply understand **why** this project exists. This document answers three questions:

1. What problem does this application solve?
2. What does the application do?
3. What does success look like?

---

## 2. The Problem

Navigation is one of the most universally needed capabilities in modern life. Despite the existence of commercial navigation products like Google Maps and Apple Maps, developers who want to:

- Build navigation into their own applications
- Learn how navigation systems work internally
- Create a portfolio-quality GIS project
- Understand the open-source geospatial ecosystem

...have very few educational, free, and fully documented starting points. Most tutorials either use paid APIs, skip architectural depth, or build toy examples that cannot be extended.

**This project solves that gap.**

---

## 3. The Goal

Build a **production-quality MVP navigation application** that:

1. **Is completely free to run** — Uses only open-source, zero-cost APIs and tools
2. **Is educationally transparent** — Every system is documented deeply enough to teach
3. **Is architecturally sound** — Follows patterns that scale beyond the MVP
4. **Is portfolio-ready** — Demonstrates real engineering skills to potential employers
5. **Is technically correct** — GPS, routing, and maps behave as they would in a commercial app

---

## 4. What the Application Does

The application is a **browser-based navigation tool** that provides:

### 4.1 Interactive Map
The user sees a full-screen interactive map rendered using real OpenStreetMap data. The map supports:
- Panning (drag to move)
- Zooming (scroll wheel / pinch)
- Rotation (optional)
- Smooth tile loading

### 4.2 Current Location Detection
Using the browser's built-in Geolocation API, the application:
- Requests the user's permission to access their location
- Shows a pulsing marker at their current position
- Centers the map on their location on first detection
- Continuously updates as the user moves

### 4.3 Place Search
A search input allows users to type place names, addresses, or landmarks:
- Queries the Nominatim geocoding API
- Shows a dropdown of results
- Each result shows a human-readable address and coordinates

### 4.4 Destination Selection
When a user selects a search result:
- A destination marker is placed on the map
- The map pans and zooms to show both the user location and the destination
- A "Get Directions" button becomes available

### 4.5 Route Generation
When the user requests directions:
- The application sends the origin and destination to the OSRM routing API
- OSRM returns a full route with geometry, distance, duration, and turn-by-turn steps
- The route is displayed as a colored line drawn on the map

### 4.6 Distance and ETA Display
A panel shows:
- Total distance (formatted as km or miles)
- Estimated time of arrival (formatted as minutes or hours)
- These values are derived directly from the OSRM response

### 4.7 Turn-by-Turn Navigation
When the user starts navigation:
- The current instruction is displayed prominently at the top of the screen
- Instructions advance automatically as the user passes through waypoints
- The map follows the user's position

---

## 5. Target User

The primary users of this application are:

| User Type | Use Case |
|---|---|
| **General public** | Navigate from current location to a destination |
| **Developers** | Learn how navigation applications are built |
| **Portfolio reviewer** | Evaluate the builder's GIS engineering skills |

---

## 6. What Success Looks Like

### 6.1 Functional Success

- [ ] User can open the application and see a fully loaded interactive map
- [ ] User can allow location access and see their position on the map
- [ ] User can search for any place in the world and get geocoded results
- [ ] User can select a destination and see a route drawn on the map
- [ ] User can see distance and ETA for the calculated route
- [ ] User can follow turn-by-turn instructions as they travel

### 6.2 Technical Success

- [ ] Application loads in under 3 seconds on a modern broadband connection
- [ ] Map renders smoothly at 60fps during pan and zoom
- [ ] Search results appear within 1 second of user input
- [ ] Route is calculated and displayed within 2 seconds
- [ ] No crashes or unhandled errors under normal operation

### 6.3 Quality Success

- [ ] All source code is typed with TypeScript
- [ ] All components have clear, readable structure
- [ ] All API calls have error handling
- [ ] The application works on both mobile and desktop
- [ ] The UI is visually professional and usable

---

## 7. Why This Matters

Building a navigation application from scratch teaches the following engineering disciplines:

| Discipline | What You Learn |
|---|---|
| **GIS Engineering** | How geographic data is stored, projected, and rendered |
| **API Design** | How to integrate multiple external services cleanly |
| **Real-time Systems** | How to handle continuous location updates |
| **Graph Algorithms** | How routing uses Dijkstra, A*, and Contraction Hierarchies |
| **WebGL Rendering** | How maps are drawn using GPU acceleration |
| **System Architecture** | How to design clean, layered frontend/backend systems |
| **Data Encoding** | How coordinates are compressed using polyline encoding |

---

## 8. References

- [OpenStreetMap Foundation](https://wiki.openstreetmap.org/)
- [OSRM Project](http://project-osrm.org/)
- [Nominatim Documentation](https://nominatim.org/release-docs/develop/)
- [MapLibre GL JS](https://maplibre.org/maplibre-gl-js/docs/)
- [OpenFreeMap](https://openfreemap.org/)
- [Browser Geolocation API — MDN](https://developer.mozilla.org/en-US/docs/Web/API/Geolocation_API)

---

**Next:** [Scope](./02_scope.md)
