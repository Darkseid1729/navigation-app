# Scope

> **Document:** `00_PROJECT_OVERVIEW/02_scope.md`  
> **Purpose:** Define precise boundaries of the MVP — what is built and what is intentionally excluded.

---

## 1. Why Scope Matters

Scope creep is one of the most common causes of project failure. By explicitly defining what is **in scope** and what is **out of scope** before development begins, the team can:

- Make clear implementation decisions without second-guessing
- Avoid building features that complicate the MVP unnecessarily
- Communicate clearly with stakeholders about what to expect
- Establish a baseline for future feature additions

---

## 2. In Scope (MVP)

The following features are confirmed for the MVP version of this application.

### 2.1 Core Map Features

| Feature | Description | Priority |
|---|---|---|
| Interactive map display | Full-screen map using MapLibre + OpenFreeMap vector tiles | **P0** |
| Pan and zoom | Standard map navigation controls | **P0** |
| Map attribution | OpenStreetMap and OpenFreeMap attribution display | **P0** |
| Default view | Opens centered on a default location (e.g., world view or city center) | **P0** |

### 2.2 Location Features

| Feature | Description | Priority |
|---|---|---|
| Location permission request | Browser asks user for location access | **P0** |
| Show current position | Pulsing blue dot at user's GPS location | **P0** |
| Auto-center on location | Map centers on user when location first detected | **P0** |
| Live location updates | Position updates as user moves | **P1** |

### 2.3 Search Features

| Feature | Description | Priority |
|---|---|---|
| Search input | Text field with placeholder | **P0** |
| Geocoding via Nominatim | Forward geocoding to convert query to coordinates | **P0** |
| Search results dropdown | List of matching places with addresses | **P0** |
| Select search result | Click to place destination marker and center map | **P0** |

### 2.4 Routing Features

| Feature | Description | Priority |
|---|---|---|
| Route calculation | POST to OSRM API with origin + destination | **P0** |
| Route display | Polyline drawn on map showing the route | **P0** |
| Distance display | Total route distance in km | **P0** |
| Duration display | Total estimated travel time in minutes | **P0** |
| Turn-by-turn step list | Scrollable list of navigation instructions | **P1** |

### 2.5 Navigation Features

| Feature | Description | Priority |
|---|---|---|
| Active navigation mode | "Start Navigation" button activates following mode | **P1** |
| Current instruction display | Shows the next maneuver prominently | **P1** |
| Step auto-advance | Advances instruction when user reaches waypoint | **P1** |
| Map auto-follow | Map centers on user position during navigation | **P1** |

### 2.6 UI/UX

| Feature | Description | Priority |
|---|---|---|
| Mobile-responsive layout | Works on 320px to 1920px screens | **P0** |
| Loading states | Spinner/skeleton during API calls | **P0** |
| Error messages | Human-readable errors for location denial, no results, routing failure | **P0** |
| Clear route button | Reset back to default state | **P0** |

---

## 3. Out of Scope (Not MVP)

The following features are intentionally excluded from the MVP. They are documented here to prevent scope creep, not because they are unimportant.

### 3.1 Authentication and User Accounts

| Excluded Feature | Reason for Exclusion |
|---|---|
| Login / Sign-up | Adds complexity, unrelated to navigation MVP |
| Saved routes | Requires backend persistence |
| User profiles | Requires authentication system |
| Route history | Requires database and account system |

### 3.2 Advanced Routing

| Excluded Feature | Reason for Exclusion |
|---|---|
| Real-time traffic | Requires paid data source or complex integration |
| Traffic-aware ETAs | Depends on traffic data |
| Route alternatives | Can be added as Phase 2 |
| Multiple waypoints | Increases UI and routing complexity |
| Avoid highways / tolls | Routing profile customization |
| Bicycle / pedestrian routing | Can be added as Phase 2 |

### 3.3 Advanced Maps

| Excluded Feature | Reason for Exclusion |
|---|---|
| 3D buildings | Increases rendering complexity |
| Indoor maps | Not supported by OSM data well |
| Offline maps | Requires large local tile storage |
| Custom map styles | Can be added as visual polish phase |
| Satellite imagery | Requires paid tile service |

### 3.4 Advanced Location

| Excluded Feature | Reason for Exclusion |
|---|---|
| Heading / compass direction | Requires device orientation API |
| Speed display | Can be computed from GPS deltas but not MVP |
| Altitude display | GPS altitude is unreliable without barometer |

### 3.5 Backend Features

| Excluded Feature | Reason for Exclusion |
|---|---|
| Database persistence | No accounts, no data to persist |
| Caching layer (Redis) | Not needed at MVP scale |
| Analytics | Not an MVP requirement |
| Rate limiting (advanced) | Basic proxying is sufficient for MVP |
| Self-hosted OSRM | Complex infrastructure; public API is sufficient for MVP |
| Self-hosted Nominatim | Complex infrastructure; public API is sufficient for MVP |

### 3.6 Payments and Monetization

| Excluded Feature | Reason for Exclusion |
|---|---|
| Premium features | MVP is completely free |
| Subscription tiers | No accounts exist |

---

## 4. Priority Legend

| Priority | Meaning |
|---|---|
| **P0** | Must have — application is broken without it |
| **P1** | Should have — significantly reduces value if missing |
| **P2** | Nice to have — adds polish but app works without it |

---

## 5. MVP Boundaries Diagram

```
┌─────────────────────────────────────────────────────────────┐
│                          MVP BOUNDARY                        │
│                                                             │
│  ┌──────────┐    ┌──────────┐    ┌──────────┐              │
│  │ Map      │    │ Location │    │ Search   │              │
│  │ Display  │    │ Detection│    │ Geocoding│              │
│  └──────────┘    └──────────┘    └──────────┘              │
│                                                             │
│  ┌──────────┐    ┌──────────┐    ┌──────────┐              │
│  │ Routing  │    │ Distance │    │ Turn by  │              │
│  │ Display  │    │ + ETA    │    │ Turn     │              │
│  └──────────┘    └──────────┘    └──────────┘              │
│                                                             │
└─────────────────────────────────────────────────────────────┘

         OUT OF SCOPE (Future Phases)
         ──────────────────────────────
         Traffic | Offline | 3D | Auth | Payments
         Multi-waypoint | Bike/Walk routing | Satellite
```

---

## 6. What Changes in Future Phases

| Phase | Additions |
|---|---|
| **Phase 2 (Post-MVP)** | Bicycle routing, walking routing, multiple waypoints |
| **Phase 3** | Route alternatives, real-time location sharing |
| **Phase 4** | Self-hosted OSRM, self-hosted Nominatim, PostgreSQL |
| **Phase 5** | User accounts, saved routes, route history |
| **Phase 6** | Traffic integration, turn-by-turn audio |

---

**Previous:** [Goal](./01_goal.md) | **Next:** [Features](./03_features.md)
