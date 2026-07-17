# Iconography

> **Document:** `08_UI_UX/06_icons.md`  
> **Purpose:** Outline the specific icons used in the UI and how directional maneuvers are mapped to visual arrows.

---

## 1. Icon Library: Lucide React

We use `lucide-react` for all UI icons. It is a lightweight, tree-shakeable SVG icon library.

### Standard UI Icons

| Purpose | Lucide Icon | Component |
|---|---|---|
| Search Bar | `<Search />` | `SearchBar` |
| Clear Input | `<X />` | `SearchBar` |
| Close Route | `<X />` | `RoutePanel` |
| Find Location | `<Locate />` | `LocationButton` |
| Loading GPS | `<Loader2 />` (spin) | `LocationButton` |
| Loading Search | `<Loader2 />` (spin) | `SearchBar` |

---

## 2. Navigational Icons (The Maneuver Map)

OSRM returns a `maneuver.modifier` string (e.g., `left`, `slight right`, `uturn`). The UI must map this string to a specific directional arrow icon.

During active navigation in a moving vehicle, this arrow is often the *only* thing the user looks at. It must be massive and instantly recognizable.

### The Maneuver Mapping Function

```tsx
import { 
  ArrowUp, 
  ArrowRight, 
  ArrowLeft, 
  ArrowUpRight, 
  ArrowUpLeft, 
  CornerUpRight, 
  CornerUpLeft, 
  Undo2 
} from 'lucide-react';

export function getManeuverIcon(modifier?: string) {
  switch (modifier) {
    case 'straight':
      return <ArrowUp className="w-12 h-12" />;
      
    case 'right':
      return <ArrowRight className="w-12 h-12" />;
      
    case 'left':
      return <ArrowLeft className="w-12 h-12" />;
      
    case 'slight right':
      return <ArrowUpRight className="w-12 h-12" />;
      
    case 'slight left':
      return <ArrowUpLeft className="w-12 h-12" />;
      
    case 'sharp right':
      return <CornerUpRight className="w-12 h-12" />;
      
    case 'sharp left':
      return <CornerUpLeft className="w-12 h-12" />;
      
    case 'uturn':
      return <Undo2 className="w-12 h-12" />;
      
    default:
      // Default to straight ahead if unknown
      return <ArrowUp className="w-12 h-12" />;
  }
}
```

---

## 3. Map Markers (GeoJSON)

Rather than using complex HTML markers overlaying the map, we draw simple GeoJSON points.

- **User Location:** Not an icon, but a drawn circle (`circle` layer type) rendered by MapLibre.
- **Destination Pin:** Can be a `symbol` layer type using a standard MapLibre sprite, or simply a red `circle` layer with a white outline for simplicity in the MVP.

---

**Previous:** [Color System](./05_color_system.md) | **Next:** [Browser Geolocation API Reference](../09_API_REFERENCE/01_browser_geolocation.md)
