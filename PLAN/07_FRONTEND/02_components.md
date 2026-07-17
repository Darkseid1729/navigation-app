# Component Catalog

> **Document:** `07_FRONTEND/02_components.md`  
> **Purpose:** Detailed breakdown of the purpose and props of every UI component in the application.

---

## 1. Directory Structure

```text
src/components/
├── map/
│   └── MapView.tsx
├── search/
│   ├── SearchBar.tsx
│   └── SearchResults.tsx
├── navigation/
│   ├── NavBanner.tsx
│   ├── RoutePanel.tsx
│   └── StepList.tsx
└── ui/
    ├── FloatingControls.tsx
    ├── LocationButton.tsx
    ├── LoadingSpinner.tsx
    └── ErrorToast.tsx
```

---

## 2. Map Components

### `MapView`
The core WebGL canvas container.
- **Props:**
  - `className?: string` (For Tailwind sizing)
- **Behavior:** Initializes MapLibre exactly once. Provides the DOM ref to the `useMap` hook. Renders underneath all other components (z-index: 0).

---

## 3. Search Components

### `SearchBar`
The primary text input for finding destinations.
- **Props:**
  - `value: string`
  - `onChange: (val: string) => void`
  - `onClear: () => void`
  - `isLoading: boolean`
- **Behavior:** Renders a floating white pill at the top of the screen. Includes a magnifying glass icon and a clear (X) button when text is present.

### `SearchResults`
The dropdown menu appearing below the SearchBar.
- **Props:**
  - `results: GeocodedPlace[]`
  - `onSelect: (place: GeocodedPlace) => void`
- **Behavior:** Renders a list of places. Formats the `displayName` so the primary name (e.g., "Eiffel Tower") is bold, and the rest (e.g., "Paris, France") is smaller subtitle text.

---

## 4. Navigation Components

### `RoutePanel`
The bottom drawer (mobile) or floating card (desktop) summarizing a calculated route.
- **Props:**
  - `route: RouteInfo`
  - `onStartNav: () => void`
  - `onCancel: () => void`
- **Behavior:** Displays formatted distance and duration. Houses the prominent "Start" button. 

### `NavBanner`
The large, highly visible instruction banner at the top of the screen during active navigation.
- **Props:**
  - `instruction: string`
  - `maneuverType: string` (Used to select the correct directional icon)
  - `distanceToNext: number`
- **Behavior:** Features a high-contrast background (usually green or blue). Must be legible at a glance while driving.

### `StepList`
A scrollable list of all turn-by-turn instructions.
- **Props:**
  - `steps: OSRMStep[]`
  - `currentStepIndex: number`
- **Behavior:** Highlights the active step. Auto-scrolls as `currentStepIndex` updates.

---

## 5. Generic UI Components

### `LocationButton`
The "Find Me" button.
- **Props:**
  - `onClick: () => void`
  - `state: 'idle' | 'loading' | 'active' | 'error'`
- **Behavior:** Changes icon and styling based on GPS lock state.

### `ErrorToast`
Transient error message overlay.
- **Props:**
  - `message: string`
  - `onDismiss: () => void`
- **Behavior:** Slides in from the top/bottom. Auto-dismisses after 5 seconds unless critical (like Location Denied).

---

**Previous:** [React Architecture](./01_react_architecture.md) | **Next:** [Pages Layout](./03_pages.md)
