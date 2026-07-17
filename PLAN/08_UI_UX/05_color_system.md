# Color System & Styling

> **Document:** `08_UI_UX/05_color_system.md`  
> **Purpose:** Define the standard colors used for UI elements, map markers, and route lines.

---

## 1. The Tailwind Palette

We rely on the standard Tailwind CSS color palette for consistency.

### Primary Brand (Blue)
Used for primary actions, the route line, and the user's location dot.
- `bg-blue-600` (`#2563eb`) — Primary buttons
- `bg-blue-500` (`#3b82f6`) — Button hover states
- `text-blue-600` — Primary text highlights

### Navigation Status (Green)
Used to indicate success or active navigation. Green universally means "Go".
- `bg-green-600` (`#16a34a`) — Background of the active NavBanner
- `text-green-600` — Estimated time of arrival (ETA) text

### Errors (Red)
Used for location failures, routing failures, or destructive actions.
- `bg-red-500` (`#ef4444`) — Error banners
- `text-red-500` — Error text

### Neutrals (Gray/White)
Used for all panels, cards, and secondary text.
- `bg-white` (`#ffffff`) — Base background for all panels
- `text-gray-900` (`#111827`) — Primary headings
- `text-gray-500` (`#6b7280`) — Secondary text / subtitles
- `border-gray-200` (`#e5e7eb`) — Subtle dividers

---

## 2. MapLibre Color Constants

Because MapLibre requires colors to be passed via JavaScript configuration rather than CSS classes, we export these exact colors in our `config.ts`.

```typescript
// src/constants/config.ts

export const CONFIG = {
  // Matches Tailwind's blue-600
  ROUTE_COLOR: '#2563eb',
  
  // The user's live location dot
  LOCATION_COLOR: '#2563eb',
  
  // A semi-transparent blue for the GPS accuracy radius
  ACCURACY_CIRCLE_COLOR: 'rgba(37, 99, 235, 0.15)',
  
  // A distinct color for the destination pin (Tailwind red-500)
  DESTINATION_COLOR: '#ef4444'
};
```

---

## 3. Map Style Theme

The application uses the `liberty` style from OpenFreeMap.

```
https://tiles.openfreemap.org/styles/liberty
```

This is a clean, bright, high-contrast map style designed for general purpose and navigation use. It features:
- White/light grey landmasses
- Light blue water
- High contrast yellow/orange for major highways
- Clean, highly legible typography for street names

*Dark Mode is out of scope for the MVP, but would be implemented by passing a different style URL to MapLibre.*

---

**Previous:** [Desktop Layout](./04_desktop_layout.md) | **Next:** [Iconography](./06_icons.md)
