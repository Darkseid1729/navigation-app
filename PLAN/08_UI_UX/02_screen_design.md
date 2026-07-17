# Screen Design Principles

> **Document:** `08_UI_UX/02_screen_design.md`  
> **Purpose:** Outline the core UX principles that govern the visual design of the application.

---

## 1. The "Map First" Principle

The map is the hero of the application. 
- UI elements must float *over* the map, never push the map out of the way.
- Use heavy drop shadows on UI elements to clearly separate them from the map canvas.
- UI elements should have slight transparency (`bg-white/95` in Tailwind) to allow the map to bleed through slightly, maintaining spatial context.

## 2. Glanceability (The 1-Second Rule)

During active navigation, a user driving a car should not need to look at the screen for more than 1 second to understand what they need to do.

- **High Contrast:** The Nav Banner uses bold white text on a solid, dark background (green or blue).
- **Iconography over Text:** A massive "Turn Left" arrow is processed by the brain faster than the word "Left".
- **Distraction Reduction:** During active navigation, hide all non-essential UI (Search Bar, Find Me button). 

## 3. Clear Hierarchy

When displaying a route summary or a search result, the visual weight must match the importance of the data.

### Example: Search Result
* **Primary:** `Eiffel Tower` (Large, font-semibold, text-gray-900)
* **Secondary:** `Avenue Anatole France, Paris` (Smaller, font-normal, text-gray-500)

### Example: Route Summary
* **Primary:** `25 min` (Very large, font-bold, text-green-600)
* **Secondary:** `9.2 km` (Medium, text-gray-700)

---

**Previous:** [Wireframes](./01_wireframes.md) | **Next:** [Mobile Layout](./03_mobile_layout.md)
