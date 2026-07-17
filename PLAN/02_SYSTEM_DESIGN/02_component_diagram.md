# Component Diagram

> **Document:** `02_SYSTEM_DESIGN/02_component_diagram.md`  
> **Purpose:** Detail the React component tree, showing parent-child relationships and state boundaries.

---

## 1. React Component Tree

This diagram shows the structural relationship of the React components in the application.

```
App (Root Container)
 │
 ├── MapView (Background, full screen)
 │   └── MapLibre GL JS Instance
 │
 ├── OverlayContainer (Absolute positioned, z-index: 10)
 │   │
 │   ├── TopBar
 │   │   ├── SearchBar
 │   │   │   ├── SearchInput
 │   │   │   └── ClearButton
 │   │   └── SearchResultsDropdown (Conditional)
 │   │       └── SearchResultItem[]
 │   │
 │   ├── NavBanner (Conditional: Active Navigation)
 │   │   ├── DirectionIcon
 │   │   ├── PrimaryInstruction
 │   │   └── SecondaryInstruction
 │   │
 │   ├── FloatingControls (Right edge)
 │   │   ├── LocationButton (Find Me)
 │   │   ├── ZoomControls (+ / -)
 │   │   └── MapStyleToggle (Future)
 │   │
 │   ├── BottomPanel
 │   │   ├── DestinationSummary (Conditional: Dest selected, no route)
 │   │   │   ├── PlaceName
 │   │   │   └── GetDirectionsButton
 │   │   │
 │   │   ├── RouteSummary (Conditional: Route calculated)
 │   │   │   ├── DistanceDuration
 │   │   │   ├── StartNavigationButton
 │   │   │   └── ClearRouteButton
 │   │   │
 │   │   └── StepList (Conditional: Route calculated, drawer open)
 │   │       └── StepItem[]
 │   │
 │   └── ToastManager
 │       └── ErrorToast[]
```

---

## 2. Component Responsibilities

### 2.1 Core Components

| Component | Responsibility |
|---|---|
| `App` | Orchestrates hooks, holds global state (active mode), renders the main layout grid. |
| `MapView` | Initializes and holds the `mapRef`. Passes the ref down to `useMap` hook. Renders the actual `<div>` for the WebGL canvas. |
| `OverlayContainer` | Manages z-indexes and layout structure over the map (Tailwind absolute positioning). |

### 2.2 Search Components

| Component | Responsibility |
|---|---|
| `SearchBar` | Handles user text input. Triggers debounce. Displays loading spinner. |
| `SearchResultsDropdown` | Renders the array of `GeocodedPlace` objects. Handles keyboard navigation (up/down/enter). |
| `SearchResultItem` | Displays place name and formatted address. Emits `onSelect` event. |

### 2.3 Navigation Components

| Component | Responsibility |
|---|---|
| `NavBanner` | The large green/blue banner at the top during active navigation. Shows the immediate next turn. |
| `BottomPanel` | A sliding drawer (mobile) or floating card (desktop) containing route details. |
| `RouteSummary` | Displays total distance (km/mi) and ETA (hrs/mins). |
| `StepList` | Scrollable list of all future steps. Highlights the current step. |
| `StepItem` | Single turn instruction (e.g., "Turn left onto Main St, 200m"). |

### 2.4 UI Controls

| Component | Responsibility |
|---|---|
| `LocationButton` | Triggers the Geolocation API. Shows active/loading/error states via icons. |
| `ErrorToast` | Transient error messages (e.g., "Network offline", "Location denied"). Auto-dismisses. |

---

## 3. Component Modes

The UI layout changes dramatically based on the application's "Mode". This is controlled at the `App` level.

### Mode 1: Default (Exploration)
- **Visible:** MapView, SearchBar, LocationButton
- **Hidden:** RouteSummary, NavBanner, StepList
- **Map state:** Free panning/zooming

### Mode 2: Destination Selected
- **Visible:** MapView, SearchBar, DestinationSummary (with "Get Directions" button)
- **Hidden:** RouteSummary, NavBanner
- **Map state:** Bounding box fitted to show User Location and Destination

### Mode 3: Route Overview
- **Visible:** MapView, SearchBar, RouteSummary, StepList (collapsible)
- **Hidden:** NavBanner, DestinationSummary
- **Map state:** Route polyline drawn. Bounding box fitted to show entire route.

### Mode 4: Active Navigation
- **Visible:** MapView, NavBanner, RouteSummary (minimal version)
- **Hidden:** SearchBar, LocationButton, StepList
- **Map state:** Map camera locked to user's GPS position, tilted 45 degrees, bearing matches travel direction.

---

**Previous:** [System Architecture](./01_architecture.md) | **Next:** [Sequence Diagrams](./03_sequence_diagrams.md)
