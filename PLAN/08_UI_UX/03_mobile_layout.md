# Mobile Layout (Bottom Sheet Pattern)

> **Document:** `08_UI_UX/03_mobile_layout.md`  
> **Purpose:** Explain the mobile-first UX paradigm used in the application.

---

## 1. The Mobile-First Approach

Navigation apps are primarily used on mobile devices. Therefore, the UI must be designed for mobile first (small screens, touch targets, one-handed use).

## 2. The Bottom Sheet Pattern

The core interaction paradigm for mobile maps (popularized by Google Maps and Apple Maps) is the **Bottom Sheet**.

Instead of opening new pages, secondary information (Route details, Step lists) slides up from the bottom of the screen.

### Why the Bottom Sheet?
1. **Thumb Reachability:** Users hold phones at the bottom. Core actions ("Start", "Get Directions") must be at the bottom.
2. **Context Preservation:** By sliding up over only part of the screen, the user can still see the map behind the sheet, maintaining their spatial awareness.

## 3. Tailwind Implementation

```tsx
// A simplified Bottom Sheet using Tailwind
<div className="absolute bottom-0 left-0 w-full z-20 pointer-events-none pb-safe">
  {/* The Panel */}
  <div className="bg-white rounded-t-3xl shadow-[0_-10px_40px_rgba(0,0,0,0.1)] pointer-events-auto p-4 transition-transform duration-300">
    
    {/* Drag Handle (Visual only for MVP) */}
    <div className="w-12 h-1.5 bg-gray-300 rounded-full mx-auto mb-4" />
    
    {/* Content */}
    {children}
  </div>
</div>
```

*(Note: In a true production app, this sheet would be draggable via touch gestures using a library like `framer-motion` or `react-use-gesture`. For the MVP, a static CSS slide-up animation is sufficient).*

---

**Previous:** [Screen Design](./02_screen_design.md) | **Next:** [Desktop Layout](./04_desktop_layout.md)
