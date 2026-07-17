# Frontend Technology Stack

> **Document:** `01_TECH_STACK/02_frontend.md`  
> **Purpose:** Explain the frontend technology choices, their roles, and why they were selected over alternatives.

---

## 1. Core Framework: React (v18+)

React is a declarative, component-based library for building user interfaces.

### Role in Application
React manages all UI rendering, user interactions, search input debouncing, and state synchronization. It wraps the imperative MapLibre GL JS library using refs.

### Why It Was Chosen
- **Component Reusability:** Navigation UIs have repeating patterns (e.g., search results, navigation steps) that map perfectly to React components.
- **Ecosystem:** Enormous ecosystem of hooks and patterns.
- **State Management:** React's built-in hooks (`useState`, `useReducer`) are sufficient for our MVP state, avoiding the need for heavy libraries like Redux.
- **Industry Standard:** It is the most requested frontend skill in the job market, making this an ideal portfolio choice.

### Why Not Vue or Svelte?
Vue and Svelte are excellent, but React's integration with complex, imperative WebGL libraries (like Mapbox/MapLibre) has the most community precedent and documentation available.

---

## 2. Language: TypeScript (v5+)

TypeScript is a strongly typed superset of JavaScript that compiles to plain JavaScript.

### Role in Application
TypeScript provides interfaces for all data structures (Coordinates, OSRM Responses, Nominatim Responses) and ensures prop types are validated at compile time.

### Why It Was Chosen
- **API Safety:** Navigation relies on complex JSON responses from OSRM and Nominatim. TypeScript interfaces ensure we don't try to access `route.legs[0].steps[0].duration` if `legs` might be undefined.
- **Coordinate Mix-ups:** Prevents passing `[latitude, longitude]` when a function expects `[longitude, latitude]` through strictly typed tuples.
- **Refactoring:** Makes structural changes safe and predictable.

---

## 3. Build Tool: Vite (v5+)

Vite is a modern frontend build tool that significantly improves the developer experience.

### Role in Application
Vite serves the code locally during development, handles Hot Module Replacement (HMR), and bundles the final application for production deployment.

### Why It Was Chosen
- **Speed:** Uses native ES modules in development, meaning server start time is near-instant, regardless of app size.
- **Out-of-the-box TS:** Supports TypeScript immediately without complex Webpack configuration.
- **Small Config:** `vite.config.ts` is usually 10 lines, compared to hundreds for Webpack.

### Why Not Create React App (CRA)?
CRA is officially deprecated by the React team. It is slow, uses Webpack under the hood, and obscures configuration. Vite is the modern standard for SPAs.

---

## 4. Styling: TailwindCSS (v3+)

Tailwind is a utility-first CSS framework.

### Role in Application
All styling for UI overlays (search bar, route panel, buttons) is done using Tailwind utility classes directly in the TSX files.

### Why It Was Chosen
- **Velocity:** Styling is done simultaneously with markup. No switching files.
- **Consistency:** Enforces a consistent design system (spacing, colors, typography) via its default theme.
- **Bundle Size:** Only the classes actually used in the codebase are included in the final CSS bundle.
- **Responsive Design:** Mobile-first layout is trivial with prefixes like `md:`, `lg:`.

### Why Not CSS Modules or Styled Components?
CSS Modules require context switching. Styled Components add runtime overhead and complicate the React tree. Tailwind provides the best DX and performance balance for an MVP.

---

## 5. Map Rendering: MapLibre GL JS

MapLibre is a WebGL-based library for rendering interactive maps from vector tiles.

### Role in Application
MapLibre holds the WebGL canvas, loads OpenFreeMap tiles, renders the GeoJSON route polyline, and handles all panning, zooming, and camera animations.

### Why It Was Chosen
- **WebGL Performance:** Handles thousands of vectors (routes, markers) at 60fps.
- **Vector Tiles:** Required for modern, smooth map experiences.
- **Open Source:** Forked from Mapbox GL JS v1 (before Mapbox went proprietary). Completely free.

### Why Not Leaflet?
Leaflet uses DOM/Canvas rendering, which is too slow for complex vector data and smooth rotation/tilting required for a modern navigation experience.

---

## 6. Icons: Lucide React

Lucide is an open-source icon library, a community-maintained fork of Feather Icons.

### Role in Application
Provides SVGs for UI elements (search icon, back arrow, navigation direction arrows).

### Why It Was Chosen
- **Tree-shaking:** Imports only the exact icons used.
- **Clean Design:** Consistent, modern stroke-based design.
- **React Native:** Exports React components directly (`<Search size={24} />`).

---

**Previous:** [Tech Stack Overview](./01_overview.md) | **Next:** [Backend Stack](./03_backend.md)
