# Pages and Layout

> **Document:** `07_FRONTEND/03_pages.md`  
> **Purpose:** Explain the single-page architecture and the Z-index layout strategy.

---

## 1. Single Page Application (SPA)

This application has exactly **one route** (`/`). There is no react-router. 
Navigation apps do not conceptually transition between "Pages" (like moving from a Homepage to an About Page). The Map is a constant presence, and the UI elements simply slide in and out of the viewport over the map.

## 2. The Z-Index Strategy

Proper layer management is critical. The UI must sit on top of the Map, and dropdowns must sit on top of the UI.

We use a simple, structured z-index scale using Tailwind utilities.

| Element | Z-Index | Tailwind Class | Description |
|---|---|---|---|
| MapLibre Canvas | 0 | `z-0` | The base layer. Takes up 100% width/height. |
| Floating Controls | 10 | `z-10` | "Find Me", Zoom in/out buttons. |
| Bottom Panel | 20 | `z-20` | The route summary drawer (slides up from bottom). |
| Top Bar / Nav Banner | 30 | `z-30` | The search bar or the active navigation instruction banner. |
| Search Dropdown | 40 | `z-40` | Must overlap the map and potentially other UI elements. |
| Toasts / Errors | 50 | `z-50` | Error messages always appear on top of everything. |

## 3. Tailwind Grid/Flex Layout (App.tsx)

The root component uses absolute positioning to float elements over the map.

```tsx
<div className="relative w-screen h-screen overflow-hidden">
  
  {/* Base Layer: Map */}
  <div className="absolute inset-0 z-0">
    <MapView />
  </div>

  {/* Top UI Layer */}
  <div className="absolute top-0 left-0 w-full p-4 z-30 pointer-events-none">
    <div className="max-w-md mx-auto pointer-events-auto">
      <SearchBar />
    </div>
  </div>

  {/* Floating Controls Layer */}
  <div className="absolute right-4 bottom-24 flex flex-col gap-2 z-10 pointer-events-none">
    <div className="pointer-events-auto">
      <LocationButton />
    </div>
  </div>

  {/* Bottom Panel Layer */}
  <div className="absolute bottom-0 left-0 w-full z-20 pointer-events-none">
    <div className="pointer-events-auto max-w-md mx-auto pb-4 px-4">
      <RoutePanel />
    </div>
  </div>

</div>
```

### Critical CSS Note: `pointer-events-none`
When absolutely positioning full-width or full-height containers over the map, the invisible parts of the container will block the user from clicking or dragging the map underneath. 

**Solution:** Give the container `pointer-events-none` so clicks pass through it, and give the actual interactive child components (like the search bar) `pointer-events-auto` so they can still be clicked.

---

**Previous:** [Component Catalog](./02_components.md) | **Next:** [Custom Hooks](./04_hooks.md)
