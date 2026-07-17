# Common Problems & Solutions

> **Document:** `10_IMPLEMENTATION/10_common_problems.md`  
> **Purpose:** A troubleshooting guide for the most frequent issues encountered when building GIS web apps.

---

## 1. "The map is completely blank / grey"

**Cause A: Zero Height Container**
MapLibre requires its container `<div>` to have a defined height. If you use relative sizing without setting the parents to `h-full`, the height collapses to 0.
**Solution:** Ensure the container has `className="w-full h-full"` and all parent divs up to `<body>` also have `h-full` or `h-screen`.

**Cause B: Missing CSS**
**Solution:** Ensure you imported `import 'maplibre-gl/dist/maplibre-gl.css';` at the top of your React component.

## 2. "The map zooms to the middle of the ocean"

**Cause: The Lon/Lat Trap**
You passed a `[latitude, longitude]` array to a function expecting `[longitude, latitude]`.
**Solution:** Check `03_MAP_SYSTEM/06_coordinate_system.md`. The coordinate `[40, -74]` is Antarctica. `[-74, 40]` is New York.

## 3. "Error: Source already exists"

**Cause: React Double Render**
React Strict Mode in development causes components to mount, unmount, and remount instantly. If your `useEffect` adds a source, it will fire twice.
**Solution:** 
1. Use the "Add or Update" pattern (check `map.getSource(id)` before adding).
2. Ensure you have a cleanup function in your `useEffect` that calls `map.removeSource()`.

## 4. "Search results are randomly replaced by older queries"

**Cause: Network Race Condition**
You searched for "New York", then deleted it and searched for "Paris". The "New York" network request was slow, finished *after* the "Paris" request, and overwrote your state.
**Solution:** Implement the `AbortController` pattern in your geocoding service to cancel pending requests when a new one fires (See `06_GEOCODING/04_search_pipeline.md`).

## 5. "Geolocation timeout / never fires"

**Cause A: HTTP Environment**
The Geolocation API fails silently on non-secure origins.
**Solution:** Ensure you are accessing via `http://localhost` (not an IP address) or a valid `https://` domain.

**Cause B: enableHighAccuracy Indoors**
If you have `enableHighAccuracy: true` and are in a concrete building, the GPS chip cannot get a lock, and the request will hang until the timeout is reached.
**Solution:** Provide a `timeout` option (e.g., 5000ms). If it times out, fall back to `enableHighAccuracy: false` to get a Wi-Fi location.

---

**Previous:** [Debugging Tools](./09_debugging.md) | **Next:** [Local Setup](../11_DEPLOYMENT/01_local_setup.md)
