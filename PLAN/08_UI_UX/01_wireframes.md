# UI Wireframes

> **Document:** `08_UI_UX/01_wireframes.md`  
> **Purpose:** ASCII representations of the primary application states.

---

## 1. Explore Mode (Default)

```text
┌───────────────────────────────────────────┐
│                                           │
│  ┌─────────────────────────────────────┐  │
│  │ 🔍 Search for places...         [x] │  │
│  └─────────────────────────────────────┘  │
│                                           │
│                                           │
│                                           │
│                                           │
│                                           │
│                                      ┌─┐  │
│                                      │+│  │
│                                      ├─┤  │
│                                      │-│  │
│                                      └─┘  │
│                                           │
│                                  ┌─────┐  │
│                                  │ 🎯  │  │
│                                  └─────┘  │
│                                           │
└───────────────────────────────────────────┘
```

---

## 2. Route Preview Mode

```text
┌───────────────────────────────────────────┐
│                                           │
│  ┌─────────────────────────────────────┐  │
│  │ 📍 Eiffel Tower                 [x] │  │
│  └─────────────────────────────────────┘  │
│                                           │
│           (Map centers on route)          │
│                                           │
│                                           │
│                                           │
│ ┌───────────────────────────────────────┐ │
│ │                                       │ │
│ │  Eiffel Tower                         │ │
│ │  9.2 km · 25 min drive                │ │
│ │                                       │ │
│ │  [    Start Navigation    ]  [Exit]   │ │
│ │                                       │ │
│ │  ───────────────────────────────────  │ │
│ │  ↑ Head right on Ave Anatole France   │ │
│ │  ↰ Turn left onto Quai d'Orsay        │ │
│ │                                       │ │
│ └───────────────────────────────────────┘ │
└───────────────────────────────────────────┘
```

---

## 3. Active Navigation Mode

```text
┌───────────────────────────────────────────┐
│ █████████████████████████████████████████ │
│ ██                                     ██ │
│ ██   ↰    Turn left onto               ██ │
│ ██        Quai d'Orsay                 ██ │
│ ██                                     ██ │
│ ██        200 m                        ██ │
│ ██                                     ██ │
│ █████████████████████████████████████████ │
│                                           │
│          (Map tilted 60 degrees,          │
│          centered on user,                │
│          rotated to face forward)         │
│                                           │
│                                           │
│                                           │
│ ┌───────────────────────────────────────┐ │
│ │                                       │ │
│ │  22 min          [       Exit       ] │ │
│ │  8.5 km remaining                     │ │
│ │                                       │ │
│ └───────────────────────────────────────┘ │
└───────────────────────────────────────────┘
```

---

**Previous:** [State Management](../07_FRONTEND/07_state.md) | **Next:** [Screen Design Principles](./02_screen_design.md)
