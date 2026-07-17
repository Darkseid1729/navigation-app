# Desktop Layout (Floating Panels)

> **Document:** `08_UI_UX/04_desktop_layout.md`  
> **Purpose:** Explain how the mobile-first layout scales up for desktop browsers.

---

## 1. Responsive Scaling

If a user opens the application on a 27-inch monitor, stretching the Search Bar across the entire width of the screen, or anchoring the Route Panel to the entire bottom edge, looks ridiculous and breaks UX principles (too much eye travel).

## 2. The Floating Panel Pattern

On screens larger than mobile (defined by Tailwind's `md:` breakpoint), the layout elements detach from the edges and become floating cards.

### Search Bar
- **Mobile:** Full width, anchored to the top with slight padding.
- **Desktop:** Max-width of `400px` (or `max-w-md`), floating in the top-left corner.

### Route Panel (The "Bottom Sheet")
- **Mobile:** Anchored to the bottom, full width, rounded top corners only.
- **Desktop:** Transitions from `absolute bottom-0` to a floating card below the search bar. Rounded corners on all sides (`rounded-lg`).

## 3. Tailwind Implementation

We use Tailwind's responsive prefixes to handle this transition cleanly within the same React component.

```tsx
<div className={`
  /* Base (Mobile): Full width bottom sheet */
  absolute bottom-0 left-0 w-full z-20 pointer-events-none pb-safe
  
  /* Medium (Tablet/Desktop): Floating card on the left side */
  md:top-20 md:bottom-auto md:left-4 md:w-96
`}>
  <div className={`
    /* Base (Mobile): Flat bottom, rounded top */
    bg-white rounded-t-3xl shadow-lg pointer-events-auto p-4
    
    /* Medium (Tablet/Desktop): Fully rounded floating card */
    md:rounded-xl md:shadow-2xl
  `}>
    {/* Content */}
  </div>
</div>
```

---

**Previous:** [Mobile Layout](./03_mobile_layout.md) | **Next:** [Color System](./05_color_system.md)
