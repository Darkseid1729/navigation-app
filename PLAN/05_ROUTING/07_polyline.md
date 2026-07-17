# Polyline Encoding

> **Document:** `05_ROUTING/07_polyline.md`  
> **Purpose:** Explain Google's Polyline Encoding algorithm — how route coordinates are compressed into compact ASCII strings and decoded back to coordinate arrays.

---

## 1. The Problem Polyline Encoding Solves

When OSRM returns a route, the route geometry consists of hundreds or thousands of `[longitude, latitude]` coordinate pairs. Consider a route with 500 points:

**As raw JSON array:**
```json
[
  [-0.1276, 51.5074],
  [-0.1278, 51.5072],
  [-0.1280, 51.5071],
  ...500 pairs...
]
```
This JSON representation weighs approximately **16 KB** (500 × 32 bytes per pair).

**As an encoded polyline:**
```
_p~iF~ps|U_ulLnnqC_mqNvxq`@...
```
The same 500 coordinates weigh approximately **800 bytes** — a **95% compression ratio**.

This matters because:
- Smaller response = faster API call = better user experience
- API providers (OSRM, Google Maps) transmit polylines in their responses
- Understanding encoding is necessary to decode routes in our application

---

## 2. When Is Polyline Encoding Used?

In our application, polyline encoding appears in two contexts:

1. **OSRM response with `geometries=polyline`** — The route geometry is returned as an encoded polyline string
2. **OSRM response with `geometries=geojson`** — GeoJSON is used instead (no polyline decoding needed)

We will use `geometries=geojson` for simplicity. However, understanding polyline encoding is essential because:
- Many other APIs use it (Google Maps, Here Maps, Valhalla)
- Debugging route data often requires decoding
- The `polyline6` variant (higher precision) is commonly used in step geometries

---

## 3. The Algorithm — Encoding

The encoding process has 4 steps. Let's encode a simple coordinate: `[-120.2, 38.5]`

### Step 1: Multiply by 1e5 and Round

```
Latitude:   38.5    × 100000 = 3850000  → round → 3850000
Longitude: -120.2   × 100000 = -12020000 → round → -12020000
```

This converts floating-point degrees to integers, preserving 5 decimal places of precision (≈1.1 meter resolution at the equator).

### Step 2: Delta Encode

Instead of encoding each coordinate as an absolute value, encode the **difference from the previous coordinate**.

For the first point in a route, the "previous" coordinate is assumed to be `[0, 0]`, so the delta equals the coordinate itself.

For subsequent points:
```
Previous: [3850000, -12020000]
Current:  [3700000, -12100000]
Delta:    [-150000, -80000]
```

This works because consecutive coordinates along a route are close to each other, producing small deltas.

### Step 3: Left-Shift and Invert Negative Values

Encode each integer (absolute or delta) using "zigzag" encoding to handle negative numbers:
- Left-shift by 1 bit (`value << 1`)
- If the original value was negative, invert all bits (`~value`)

```python
# For latitude 3850000:
3850000 << 1 = 7700000 (positive, no inversion needed)

# For longitude -12020000:
-12020000 << 1 = -24040000
~(-24040000) = 24040000 - 1 = 24039999 (invert because original was negative)
```

This transforms the signed integer space into an unsigned space where both positive and negative numbers are represented compactly.

### Step 4: Convert to 5-Bit Chunks and ASCII

Take the resulting unsigned integer in binary, split into 5-bit groups (right to left), set the continuation bit on all but the last chunk, then add 63 to get a printable ASCII character.

```
Example: 7700000

Binary:              0111 0101 1010 0010 1000 0
Split into 5-bit:    0 | 01110 | 10110 | 10001 | 01000
(right to left)

Reverse: 01000 | 10001 | 10110 | 01110 | 00000 | 0

Set continuation bits (all but last):
11000 | 110001 | 110110 | 101110 | 00000

Add 63:
11000+63=88 (letter 'X')
...etc
```

The final result is a string of printable ASCII characters.

---

## 4. The Full Algorithm — Pseudocode

```typescript
function encodePolyline(coordinates: [number, number][]): string {
  let result = '';
  let prevLat = 0;
  let prevLon = 0;
  
  for (const [lat, lon] of coordinates) {
    const latInt = Math.round(lat * 1e5);
    const lonInt = Math.round(lon * 1e5);
    
    const dLat = latInt - prevLat;
    const dLon = lonInt - prevLon;
    
    result += encodeValue(dLat);
    result += encodeValue(dLon);
    
    prevLat = latInt;
    prevLon = lonInt;
  }
  
  return result;
}

function encodeValue(value: number): string {
  // Zigzag encoding
  let v = value < 0 ? ~(value << 1) : (value << 1);
  let result = '';
  
  while (v >= 0x20) {
    result += String.fromCharCode((0x20 | (v & 0x1f)) + 63);
    v >>= 5;
  }
  result += String.fromCharCode(v + 63);
  
  return result;
}
```

---

## 5. Decoding — What Our Application Needs

Since we use `geometries=geojson` in our OSRM request, we generally don't need to decode polylines ourselves. However, the standard implementation is useful to understand and may be needed for step geometries.

```typescript
function decodePolyline(encoded: string): [number, number][] {
  const coordinates: [number, number][] = [];
  let index = 0;
  let lat = 0;
  let lon = 0;
  
  while (index < encoded.length) {
    // Decode latitude delta
    let b: number;
    let shift = 0;
    let result = 0;
    
    do {
      b = encoded.charCodeAt(index++) - 63;
      result |= (b & 0x1f) << shift;
      shift += 5;
    } while (b >= 0x20);
    
    const dLat = (result & 1) ? ~(result >> 1) : (result >> 1);
    lat += dLat;
    
    // Decode longitude delta
    shift = 0;
    result = 0;
    
    do {
      b = encoded.charCodeAt(index++) - 63;
      result |= (b & 0x1f) << shift;
      shift += 5;
    } while (b >= 0x20);
    
    const dLon = (result & 1) ? ~(result >> 1) : (result >> 1);
    lon += dLon;
    
    coordinates.push([lat / 1e5, lon / 1e5]);
  }
  
  return coordinates;
}
```

---

## 6. Polyline5 vs. Polyline6

| Variant | Precision | Factor |
|---|---|---|
| **Polyline5** | 5 decimal places (~1.1m) | 1e5 |
| **Polyline6** | 6 decimal places (~0.11m) | 1e6 |

OSRM supports both. Use `geometries=polyline` for 5-decimal precision, `geometries=polyline6` for 6-decimal precision.

For navigation purposes, polyline5 is sufficient.

---

## 7. Existing Libraries (Use These, Don't Reinvent)

You should use a tested library rather than implementing this yourself:

```bash
npm install @mapbox/polyline
```

```typescript
import polyline from '@mapbox/polyline';

// Decode OSRM polyline string to array of [lat, lon]
const coordinates = polyline.decode(encodedString);

// Convert to GeoJSON [lon, lat] format for MapLibre:
const geoJsonCoords = coordinates.map(([lat, lon]) => [lon, lat]);
```

---

## 8. Summary

| Concept | Key Point |
|---|---|
| Purpose | Compress route coordinates by 90-95% |
| Algorithm | Zigzag + delta encoding + 5-bit chunking |
| Precision | ±1.1 meters (5 decimal places) |
| Character range | Printable ASCII (63-126) |
| Usage in our app | OSRM supports GeoJSON too, which we prefer |
| Library | `@mapbox/polyline` for decoding if needed |

---

**Previous:** [Contraction Hierarchies](./06_contraction_hierarchies.md) | **Next:** [Turn-by-Turn Navigation](./08_turn_by_turn.md)
