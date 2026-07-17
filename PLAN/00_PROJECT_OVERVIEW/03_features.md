# Features

> **Document:** `00_PROJECT_OVERVIEW/03_features.md`  
> **Purpose:** Detailed description of every feature — what it does, how it works at a high level, and what the user experiences.

---

## 1. Feature 1 — Interactive Map Display

### What It Is
A full-screen interactive map that renders real-world geographic data using MapLibre GL JS and vector tiles from OpenFreeMap (backed by OpenStreetMap data).

### User Experience
- The application opens with a full-screen map
- The map shows streets, buildings, parks, water bodies, and labels
- The user can pan by clicking and dragging
- The user can zoom by scrolling or using pinch gestures on mobile
- Map renders smoothly without visible "pop" or "flash" during tile load

### Technical Implementation Summary
- MapLibre GL JS renders vector tiles using WebGL (GPU acceleration)
- Tiles are fetched from OpenFreeMap's CDN
- The map style (colors, fonts, layer order) is defined in a JSON style document
- Tiles are cached by the browser after first load

### Acceptance Criteria
- Map loads within 3 seconds on a 20Mbps connection
- Map renders at 60fps during pan and zoom
- Attribution (© OpenStreetMap contributors) is visible

---

## 2. Feature 2 — Current Location Detection

### What It Is
The application detects the user's geographic position using the browser's built-in Geolocation API and displays it as a marker on the map.

### User Experience
1. On first load, the application shows a "Find My Location" button
2. Clicking triggers a browser permission dialog
3. If the user allows, a blue pulsing dot appears at their location
4. The map smoothly pans and zooms to center on the user
5. If the user denies, a friendly error message explains what happened
6. The dot updates as the user moves

### Technical Implementation Summary
- Uses `navigator.geolocation.watchPosition()` for continuous updates
- Position data includes latitude, longitude, and accuracy radius
- The blue dot is rendered as a MapLibre GeoJSON layer with custom styling
- An accuracy circle shows the GPS uncertainty radius

### Acceptance Criteria
- Location appears within 5 seconds of permission grant
- Map centers on user location automatically
- Clear, actionable error messages appear when permission is denied
- Location updates at least once every 5 seconds during movement

---

## 3. Feature 3 — Place Search

### What It Is
A search input that allows the user to type any place name, address, or landmark and see a list of matching results.

### User Experience
1. User clicks the search bar at the top of the screen
2. User types a query (e.g., "Eiffel Tower" or "123 Main Street, London")
3. After a short debounce (500ms), the application queries Nominatim
4. A dropdown appears below the search bar showing up to 5 results
5. Each result shows a formatted address and place type
6. User clicks a result to select it as the destination

### Technical Implementation Summary
- Search input has a 500ms debounce to limit API calls
- Query is sent to Nominatim's `/search` endpoint
- Response is a JSON array of geocoded places with coordinates
- Results are displayed in a styled dropdown component
- Selecting a result triggers the destination-setting flow

### Acceptance Criteria
- Results appear within 1 second of typing stopping
- At least 5 results displayed for common queries
- Empty state shown for no-results queries
- Loading indicator shown during API call

---

## 4. Feature 4 — Destination Selection

### What It Is
After selecting a search result, the user's destination is marked on the map and a "Get Directions" action becomes available.

### User Experience
1. User selects a place from the search dropdown
2. A red pin marker appears at the destination coordinates
3. The map animates to show both the user's location and the destination
4. A panel slides up from the bottom showing the destination name
5. A "Get Directions" button appears

### Technical Implementation Summary
- Destination coordinates are stored in application state
- A MapLibre marker is added at the destination coordinates
- `fitBounds()` is called to show both origin and destination
- The UI conditionally renders the "Get Directions" button when both points are available

### Acceptance Criteria
- Destination marker appears immediately on selection
- Map bounds adjusted within 1 second
- "Get Directions" button is only visible when both location and destination are set

---

## 5. Feature 5 — Route Generation

### What It Is
The application calculates a driving route between the user's current location and their selected destination using the OSRM routing engine.

### User Experience
1. User clicks "Get Directions"
2. A loading indicator appears (route calculation in progress)
3. Within 1-2 seconds, a blue polyline appears on the map connecting the two points
4. The map adjusts to show the entire route

### Technical Implementation Summary
- A request is sent to OSRM's Route API: `/route/v1/driving/{lon1,lat1};{lon2,lat2}`
- Parameters include: `steps=true`, `geometries=geojson`, `overview=full`
- Response includes: route geometry, total distance, total duration, step-by-step instructions
- The route geometry (GeoJSON LineString) is added as a MapLibre source and rendered as a line layer

### Acceptance Criteria
- Route appears within 2 seconds for most locations
- Route accurately follows drivable roads (not straight lines)
- Route is clearly visible against the map background

---

## 6. Feature 6 — Distance and ETA Display

### What It Is
A summary panel showing the total driving distance and estimated time of arrival for the calculated route.

### User Experience
- Shows: "14.2 km · 22 min"
- Distance formats: meters (<1km), kilometers (≥1km)
- Duration formats: minutes (<60min), hours + minutes (≥60min)

### Technical Implementation Summary
- `routes[0].distance` from OSRM response (in meters, convert to km)
- `routes[0].duration` from OSRM response (in seconds, convert to minutes)
- Formatted using utility functions in the services layer

### Acceptance Criteria
- Values displayed immediately after route is calculated
- Units are correct and human-readable
- Panel is visible and does not obstruct the route on the map

---

## 7. Feature 7 — Draw Route on Map

### What It Is
The calculated route geometry is drawn as a visible colored line on the map.

### User Experience
- A smooth blue line follows the roads from origin to destination
- The line is styled to be clearly visible without obscuring road labels
- Origin and destination markers remain visible above the route line

### Technical Implementation Summary
- OSRM returns route geometry as a GeoJSON LineString
- The geometry is added as a MapLibre `geojson` source
- A `line` layer is configured with: color (#4285F4), width (5px), opacity (0.8)
- Layer ordering ensures the route appears above tile data but below markers

### Acceptance Criteria
- Route line follows real roads precisely
- Route is visible at all zoom levels (line width scales slightly)
- Route disappears cleanly when user resets

---

## 8. Feature 8 — Turn-by-Turn Navigation Display

### What It Is
A step-by-step list of driving instructions derived from the OSRM step data, displayed in a scrollable panel. When navigation mode is active, the current instruction is shown prominently.

### User Experience

#### Step List (pre-navigation)
- A collapsible panel shows all navigation steps
- Each step shows: turn direction icon, street name, distance
- Steps scroll vertically

#### Active Navigation Mode
1. User clicks "Start Navigation"
2. The UI switches to navigation mode
3. A large banner at the top shows: turn direction + instruction text
4. E.g., "Turn left onto High Street — in 200m"
5. As the user's GPS position advances past waypoints, the instruction updates

### Technical Implementation Summary
- OSRM returns `routes[0].legs[0].steps` — an array of step objects
- Each step contains: `maneuver.type`, `maneuver.modifier`, `name`, `distance`, `duration`, `geometry`
- The current step index is tracked in state
- User position is compared to each step's maneuver location
- When the user is within 30 meters of the next waypoint, advance to the next step

### Acceptance Criteria
- All steps visible in pre-navigation panel
- Active navigation mode shows prominent current instruction
- Step auto-advances when user reaches the waypoint
- "End Navigation" button returns to standard mode

---

## 9. Feature 9 — Error Handling

### What It Is
Friendly, informative error messages for every failure mode.

### Error Scenarios

| Error | User Message | Action |
|---|---|---|
| Location permission denied | "Location access was denied. Please enable it in your browser settings." | Show instructions |
| Location unavailable | "Unable to detect your location. Please try again." | Retry button |
| Location timeout | "Location detection timed out. Are you indoors?" | Retry button |
| No search results | "No places found for '{query}'" | Clear and retry |
| Nominatim API error | "Search is temporarily unavailable. Please try again." | Retry button |
| OSRM no route found | "No route found between these locations." | Change destination |
| OSRM API error | "Routing is temporarily unavailable. Please try again." | Retry button |
| Network offline | "You appear to be offline. Check your connection." | Auto-retry |

---

## 10. Feature 10 — Reset / Clear Route

### What It Is
A button that resets the application back to its default state.

### User Experience
- A "×" or "Clear" button is visible when a route or destination is active
- Clicking it removes: route line, destination marker, route summary, navigation instructions
- The map remains at the current position

### Acceptance Criteria
- Reset removes all route data immediately
- User's current location marker remains visible after reset
- Search input is cleared

---

**Previous:** [Scope](./02_scope.md) | **Next:** [Non-Goals](./04_non_goals.md)
