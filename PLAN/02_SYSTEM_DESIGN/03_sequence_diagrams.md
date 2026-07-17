# Sequence Diagrams

> **Document:** `02_SYSTEM_DESIGN/03_sequence_diagrams.md`  
> **Purpose:** Visualize the step-by-step communication between the user, frontend, backend, and external APIs for critical application flows.

---

## 1. Initial Load & Map Render

This sequence describes what happens when the user first opens the application.

```mermaid
sequenceDiagram
    participant User
    participant App as React App
    participant Map as MapLibre GL
    participant OFM as OpenFreeMap CDN

    User->>App: Opens application
    App->>Map: Initialize MapLibre (style URL)
    Map->>OFM: GET style.json
    OFM-->>Map: Style JSON
    Map->>OFM: GET tile.pbf (multiple)
    OFM-->>Map: Vector Tiles
    Map->>Map: Parse & Render WebGL
    Map-->>User: Display Map
```

---

## 2. Location Detection Flow

This sequence describes how the application requests and handles the user's GPS position.

```mermaid
sequenceDiagram
    participant User
    participant App as React App
    participant Geo as Geolocation API
    participant Map as MapLibre GL

    User->>App: Clicks "Find My Location"
    App->>Geo: watchPosition()
    Geo->>User: "Allow location access?" (Browser prompt)
    
    alt User Denies
        User->>Geo: Block
        Geo-->>App: PERMISSION_DENIED Error
        App-->>User: Show Error Toast
    else User Allows
        User->>Geo: Allow
        Geo->>Geo: Acquire GPS lock (takes 1-5s)
        Geo-->>App: Position {lat, lon, accuracy}
        App->>Map: add/update source (USER_LOCATION)
        App->>Map: flyTo(lat, lon)
        Map-->>User: Display Blue Dot & Center Map
    end
```

---

## 3. Search and Geocoding Flow

This sequence shows how the search bar debounces input and fetches coordinates.

```mermaid
sequenceDiagram
    participant User
    participant App as React App (useSearch)
    participant Backend as Express Proxy
    participant Nom as Nominatim API

    User->>App: Types "Trafalgar Sq"
    App->>App: Wait 500ms (Debounce)
    App->>Backend: GET /api/geocode?q=Trafalgar Sq
    Backend->>Backend: Enforce Rate Limit (1/sec)
    Backend->>Nom: GET /search?q=Trafalgar Sq
    Nom-->>Backend: JSON Array of Places
    Backend-->>App: Normalized Places Array
    App-->>User: Display Dropdown
    
    User->>App: Selects Result
    App->>Map: add/update source (DESTINATION)
    App->>Map: fitBounds(userLocation, destination)
    Map-->>User: Show Red Pin & Adjust View
```

---

## 4. Route Calculation Flow

This sequence shows what happens when the user asks for directions to their selected destination.

```mermaid
sequenceDiagram
    participant User
    participant App as React App
    participant Backend as Express Proxy
    participant OSRM as OSRM API
    participant Map as MapLibre GL

    User->>App: Clicks "Get Directions"
    App->>App: Set isRouting = true
    App->>Backend: GET /api/route?origin=X&dest=Y
    Backend->>OSRM: GET /route/v1/driving/X;Y?steps=true&geometries=geojson
    OSRM-->>Backend: Route JSON (Distance, Duration, Steps, Geometry)
    Backend-->>App: Route Object
    
    App->>App: Set Route State
    App->>Map: add/update source (ROUTE_LINE, GeoJSON)
    App->>Map: fitBounds(routeGeometry)
    
    App-->>User: Display Route Line, Distance, ETA, Step List
```

---

## 5. Active Navigation Flow (The "Main Loop")

This sequence describes the continuous loop that happens while the user is actively driving.

```mermaid
sequenceDiagram
    participant Geo as Geolocation API
    participant App as useNavigation Hook
    participant Map as MapLibre GL
    participant UI as React UI

    Note over Geo, UI: Active Navigation Mode Started
    
    loop Every GPS Position Change
        Geo-->>App: New Position {lat, lon}
        App->>Map: Update Blue Dot Position
        App->>Map: Update Camera (Center, Bearing, Pitch)
        
        App->>App: calculateDistance(currentPos, nextWaypoint)
        
        alt Distance < 30 meters
            App->>App: currentStepIndex++
            App->>UI: Update NavBanner Text (Next Instruction)
        end
    end
    
    Note over Geo, UI: Reaches Final Destination
    App->>UI: Show "Arrived" State
    App->>Geo: clearWatch()
```

---

**Previous:** [Component Diagram](./02_component_diagram.md) | **Next:** [Data Flow](./04_data_flow.md)
