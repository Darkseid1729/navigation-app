# Browser Geolocation API Reference

> **Document:** `09_API_REFERENCE/01_browser_geolocation.md`  
> **Purpose:** Quick reference for the W3C Geolocation API used in this project.

---

## `navigator.geolocation`

Available globally in modern browser environments. Requires HTTPS.

### 1. `getCurrentPosition(success, error, options)`
Fetches the device's location once.

**Parameters:**
- `success`: Callback function receiving a `GeolocationPosition`.
- `error` (Optional): Callback function receiving a `GeolocationPositionError`.
- `options` (Optional): A `PositionOptions` object.

### 2. `watchPosition(success, error, options)`
Registers a handler to be called automatically every time the device location changes.

**Returns:**
- `watchId` (number): A unique ID needed to cancel the watch.

### 3. `clearWatch(watchId)`
Unregisters the location/error monitoring handlers previously installed using `watchPosition`.

---

## Data Structures

### `PositionOptions`
| Property | Type | Default | Description |
|---|---|---|---|
| `enableHighAccuracy` | boolean | `false` | If true, instructs OS to use GPS chip (consumes battery). Essential for navigation. |
| `timeout` | number | `Infinity` | Max time (ms) allowed to wait for a position. |
| `maximumAge` | number | `0` | Max age (ms) of a cached position the browser is allowed to return. `0` forces a fresh hardware reading. |

### `GeolocationPosition`
| Property | Type | Description |
|---|---|---|
| `coords` | `GeolocationCoordinates` | The actual geographic data. |
| `timestamp` | number | Unix timestamp (ms) when the data was acquired. |

### `GeolocationCoordinates`
| Property | Type | Description |
|---|---|---|
| `latitude` | number | Decimal degrees (WGS84). |
| `longitude` | number | Decimal degrees (WGS84). |
| `accuracy` | number | 95% confidence radius in meters. |
| `altitude` | number / null | Meters above the WGS84 ellipsoid. Often null. |
| `altitudeAccuracy`| number / null | Accuracy of altitude in meters. Often null. |
| `heading` | number / null | Direction of travel in degrees (0-360). Null if stationary. |
| `speed` | number / null | Speed in meters per second. Null if stationary. |

### `GeolocationPositionError`
| Property | Type | Constant Value | Description |
|---|---|---|---|
| `code` | number | `1` | `PERMISSION_DENIED`: User blocked location access. |
| `code` | number | `2` | `POSITION_UNAVAILABLE`: OS could not determine location (e.g., no GPS signal). |
| `code` | number | `3` | `TIMEOUT`: The `timeout` option time was exceeded. |
| `message` | string | - | Developer-facing error description (not for UI). |

---

**Previous:** [Iconography](../08_UI_UX/06_icons.md) | **Next:** [Nominatim API](./02_nominatim.md)
