# Database Strategy (Future Phase)

> **Document:** `01_TECH_STACK/08_database_future.md`  
> **Purpose:** Outline why the MVP lacks a database and what the database architecture will look like in Phase 4+.

---

## 1. Why No Database in the MVP?

The current MVP does not use a database because **it has no state that needs to persist across sessions**. 
- Search queries are sent to Nominatim and forgotten.
- Routes are calculated by OSRM, displayed, and destroyed when the user closes the tab.
- The user's location is transient and never saved.

Adding a database to the MVP would require building an authentication system, managing schema migrations, and hosting a stateful service—all of which distract from the core goal of building a functional GIS navigation interface.

---

## 2. Phase 4 Target: PostgreSQL + PostGIS

When the application requires persistence (e.g., saving favorite places, route history, offline caching), the stack will adopt **PostgreSQL** with the **PostGIS** extension.

### 2.1 Why PostgreSQL + PostGIS?
PostgreSQL is the undisputed king of open-source relational databases. PostGIS transforms it into a spatial database capable of running complex geographic queries directly in SQL.

- **Spatial Indexing:** Fast lookups for "Find all saved locations within 5 miles of me."
- **Geometry Types:** Native storage for Points, Lines, and Polygons.
- **Industry Standard:** Almost all major GIS applications (including Nominatim) rely on PostGIS.

### 2.2 Why Not MongoDB or Firebase?
While NoSQL databases support basic GeoJSON indexing (like `$near`), they lack the deep spatial analysis functions (intersections, buffering, distance calculations on complex polygons) provided by PostGIS. 

---

## 3. Potential Schema Design

If we implement user accounts and saved routes in the future, the schema will look something like this:

```sql
-- Users Table
CREATE TABLE users (
    id UUID PRIMARY KEY,
    email VARCHAR UNIQUE,
    created_at TIMESTAMP
);

-- Saved Places
CREATE TABLE places (
    id UUID PRIMARY KEY,
    user_id UUID REFERENCES users(id),
    name VARCHAR,
    location GEOMETRY(Point, 4326), -- PostGIS Point in WGS84
    address_data JSONB
);

-- Route History
CREATE TABLE routes (
    id UUID PRIMARY KEY,
    user_id UUID REFERENCES users(id),
    origin GEOMETRY(Point, 4326),
    destination GEOMETRY(Point, 4326),
    route_line GEOMETRY(LineString, 4326), -- Full path geometry
    distance_meters INT,
    created_at TIMESTAMP
);
```

---

## 4. Phase 3 Target: Redis Caching

Before introducing a full relational database, a fast key-value store like **Redis** may be added to the Node.js backend.

### Purpose:
- Cache Nominatim geocoding responses for 24 hours.
- Reduce latency for common searches (e.g., "New York").
- Reduce the load on the public Nominatim API to respect their fair-use policy.

---

**Previous:** [Browser Geolocation Tech](./07_browser_geolocation.md) | **Next:** [Alternative Technologies](./09_alternative_technologies.md)
