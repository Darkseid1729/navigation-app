# Non-Goals

> **Document:** `00_PROJECT_OVERVIEW/04_non_goals.md`  
> **Purpose:** Explicitly state what this project will NOT do, and why. This document prevents scope creep.

---

## 1. What Are Non-Goals?

A non-goal is a feature that **could** be built, and might even seem desirable, but is **intentionally excluded** from this project. Non-goals are not the result of laziness — they are the result of deliberate prioritization.

By writing down non-goals explicitly, the team:
- Avoids wasting time building excluded features
- Can push back clearly when stakeholders request excluded features
- Communicates honestly about project limitations

Every non-goal below includes an explanation of **why** it is excluded and what the **future path** looks like if it needs to be added.

---

## 2. Non-Goal: User Authentication

**What:** Login, registration, password management, OAuth (Google/GitHub/etc.)

**Why Excluded:**
Authentication adds significant complexity across the stack: user tables in the database, password hashing, JWT or session management, refresh token rotation, password reset flows, and security hardening. None of these are necessary to demonstrate navigation features. The MVP value is in the map, routing, and location — not account management.

**Future Path:**
If users need to save routes or preferences, add Supabase Auth or Auth0 in a future phase. This integrates cleanly with React without requiring a custom auth server.

---

## 3. Non-Goal: Payment Systems

**What:** Stripe integration, subscription tiers, pay-per-route billing

**Why Excluded:**
This is a free, open-source learning project. All underlying services (OSRM, Nominatim, OpenFreeMap, MapLibre) are free. There is nothing to charge users for in the MVP.

**Future Path:**
If this becomes a commercial product, payments would be added after authentication exists.

---

## 4. Non-Goal: Real-Time Traffic

**What:** Live traffic conditions, traffic-weighted ETAs, incident alerts

**Why Excluded:**
Real-time traffic data requires a commercial feed (TomTom, HERE, Google). There is no free, accurate, real-time traffic API available for open-source projects. OSRM's routing does not incorporate traffic by default.

**Future Path:**
OpenTrafficData and Valhalla with traffic support are potential future integrations. These are complex infrastructure projects.

---

## 5. Non-Goal: Offline Maps

**What:** Downloading map tiles for offline use, routing without internet

**Why Excluded:**
Offline maps require: local tile storage (hundreds of MB to GB), a service worker with cache strategies, a local routing graph, and complex cache invalidation logic. This is a full-scale infrastructure project, not an MVP feature.

**Future Path:**
MapLibre supports offline via a "tile pack" concept. OSRM can run entirely locally. A future phase could enable offline mode for a specific city/region.

---

## 6. Non-Goal: Multi-Modal Routing

**What:** Walking, cycling, public transit, mixed-mode routes

**Why Excluded:**
OSRM supports different routing profiles (driving, cycling, foot), but serving multiple profiles requires separate preprocessed data files or API endpoints. The MVP focuses exclusively on driving navigation.

**Future Path:**
Add cycling/walking profiles as a Phase 2 feature. Transit routing requires GTFS data and a specialized engine like OpenTripPlanner.

---

## 7. Non-Goal: Multiple Waypoints

**What:** A-B-C-D routing with intermediate stops

**Why Excluded:**
Multi-waypoint routing complicates the UI (reordering, adding/removing stops), state management (ordered list of waypoints), and API calls (OSRM can handle it, but the UX design is more complex).

**Future Path:**
OSRM's Route API natively supports multiple coordinates in a single call. UI work is the main investment needed.

---

## 8. Non-Goal: AI Features

**What:** AI-suggested destinations, natural language routing instructions, AI voice, predictive search

**Why Excluded:**
AI features add API cost, latency, and complexity that are out of scope for a navigation MVP. The goal is to master the fundamentals before layering AI on top.

**Future Path:**
After the MVP is solid, AI could enhance: search autocomplete (vector search), ETA prediction, and personalized routing suggestions.

---

## 9. Non-Goal: Voice Navigation

**What:** Spoken turn-by-turn instructions via text-to-speech

**Why Excluded:**
The Web Speech API provides TTS for free in modern browsers, but implementing robust voice navigation (timing, trigger logic, volume management, edge cases) is a significant feature.

**Future Path:**
Can use `window.speechSynthesis.speak()` with the instruction text from OSRM step data. A future phase could add this as a one-day sprint.

---

## 10. Non-Goal: 3D Map Visualization

**What:** 3D building extrusion, terrain elevation, map tilt

**Why Excluded:**
MapLibre GL JS supports 3D buildings natively, but configuring it requires elevation data, appropriate tile layers, and performance tuning. It is a visual enhancement, not a functional requirement.

**Future Path:**
OpenFreeMap tiles include building height data in some regions. Adding `fill-extrusion` layers to the MapLibre style enables 3D buildings with minimal code.

---

## 11. Non-Goal: Custom Map Themes

**What:** Dark mode maps, satellite view, terrain view, style switcher

**Why Excluded:**
The MVP will use a single high-quality map style (OpenFreeMap "bright" or "liberty"). Style switcher adds UI surface without adding navigation value.

**Future Path:**
OpenFreeMap offers multiple styles. Implementing a style switcher is a simple state change in MapLibre.

---

## 12. Non-Goal: Self-Hosted Infrastructure

**What:** Running your own OSRM server, Nominatim server, or tile server

**Why Excluded:**
Self-hosting OSRM requires: downloading a 1-60GB OSM data file, preprocessing it (which takes hours), running a C++ server, and managing server infrastructure. Nominatim self-hosting requires a PostgreSQL database loaded with all OSM data. For an MVP and portfolio project, the public APIs are entirely appropriate.

**Future Path:**
Detailed self-hosting instructions are planned for `11_DEPLOYMENT/05_future_scaling.md`. Using public APIs now with clear architecture means swapping to self-hosted requires changing only one URL.

---

## 13. Non-Goal: Native Mobile Application

**What:** iOS or Android apps via React Native, Expo, Flutter, etc.

**Why Excluded:**
The MVP is a web application. Mobile is a separate distribution channel requiring app store submission, native SDKs, and different rendering approaches.

**Future Path:**
The web app is designed mobile-first (responsive layout), so it functions well as a PWA on mobile. A native app would be a separate project.

---

## 14. Non-Goal: Analytics and Monitoring

**What:** Google Analytics, Mixpanel, Sentry error tracking, performance monitoring

**Why Excluded:**
Not needed for an MVP or portfolio project. No traffic to analyze.

**Future Path:**
Sentry (free tier) for error tracking, and Plausible or Umami (open-source, free self-hosted) for analytics.

---

## 15. Summary Table

| Non-Goal | Category | Future Phase |
|---|---|---|
| Authentication | Platform | Phase 5 |
| Payments | Business | Future |
| Real-time traffic | Data | Phase 4 |
| Offline maps | Infrastructure | Phase 4 |
| Multi-modal routing | Feature | Phase 2 |
| Multiple waypoints | Feature | Phase 2 |
| AI features | Platform | Future |
| Voice navigation | Feature | Phase 2 |
| 3D visualization | Visual | Phase 3 |
| Custom map themes | Visual | Phase 3 |
| Self-hosted infra | Infrastructure | Phase 4 |
| Native mobile app | Platform | Future |
| Analytics | Ops | Phase 3 |

---

**Previous:** [Features](./03_features.md) | **Next:** [Glossary](./05_glossary.md)
