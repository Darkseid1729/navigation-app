# Vector Tiles vs. Raster Tiles

> **Document:** `03_MAP_SYSTEM/03_vector_tiles.md`  
> **Purpose:** Explain what Vector Tiles are, why they replaced Raster Tiles, and why they are strictly required for navigation applications.

---

## 1. The Era of Raster Tiles (2005 - 2015)

When Google Maps first launched, and for the first decade of web mapping, tiles were **Raster Images** (PNG or JPEG files).

If a server received a request for a map tile, the server would:
1. Query its geographic database.
2. Draw the roads, parks, and text labels onto a 256x256 pixel image using server-side rendering software (like Mapnik).
3. Save that image as a PNG.
4. Send the PNG to the browser.

The browser simply stitched these images together like a mosaic. Libraries like **Leaflet.js** were built for this era.

### The Fatal Flaw for Navigation
If you are navigating in a car, the map usually rotates so that "up" on the screen is the direction your car is moving. 

If you rotate a raster map, **the text labels rotate upside down**, making them unreadable. Because the text is "baked" into the PNG pixels, it cannot be separated from the roads. Furthermore, zooming between zoom levels causes the PNGs to become pixelated and blurry until the new tiles load.

---

## 2. The Era of Vector Tiles (2015 - Present)

To solve these problems, the industry shifted to **Vector Tiles** (primarily the Mapbox Vector Tile or MVT specification).

Instead of the server drawing an image, the server sends **raw geometry data** to the browser in a highly compressed binary format (Protocol Buffers).

A Vector Tile says:
* "There is a road line from [x1, y1] to [x2, y2]."
* "There is a polygon here representing a park."
* "There is a label here that says 'Main St'."

The *client* (the user's browser, using MapLibre GL JS) uses the device's Graphics Processing Unit (GPU / WebGL) to draw that data onto the screen in real-time.

---

## 3. Why Vector Tiles Are Required for Our App

Vector tiles enable features that are impossible with raster tiles:

### 3.1 Dynamic Rotation and Pitch
Because the text labels are rendered separately from the roads by the client, MapLibre can rotate the map to face your direction of travel, while dynamically keeping the text labels perfectly upright and readable. It also allows 3D tilting (pitch).

### 3.2 Infinite Zoom Resolution
Because the data is math (vectors) rather than pixels, the client can zoom in infinitely smoothly. Lines don't get pixelated; they are just redrawn mathematically at the new scale.

### 3.3 Dynamic Styling
With raster tiles, if you want a "Dark Mode", the server has to generate and host a second set of millions of PNGs. With vector tiles, the data is just data. You simply tell MapLibre, "draw the roads dark grey instead of white," and the map instantly turns into Dark Mode without downloading any new data.

### 3.4 Bandwidth Efficiency
Vector tiles compress incredibly well. A vector tile is often 70-80% smaller in file size than an equivalent high-resolution PNG, making the map load much faster on mobile networks.

---

## 4. How They Work Together in Our App

1. **The Source:** We point MapLibre to OpenFreeMap's `style.json`. This JSON file tells MapLibre where the Vector Tile `.pbf` (Protocol Buffer) files are hosted.
2. **The Data:** The `.pbf` files contain vector geometries grouped by layer (e.g., a `transportation` layer for roads, a `water` layer for rivers).
3. **The Styling:** The `style.json` also contains rules (e.g., "if a line in the transportation layer is a highway, draw it 4 pixels wide and yellow").
4. **The Render:** MapLibre combines the vector math and the style rules, ships them to the GPU via WebGL, and draws the map.

---

**Previous:** [Tile System](./02_tile_system.md) | **Next:** [Raster Tiles](./04_raster_tiles.md)
