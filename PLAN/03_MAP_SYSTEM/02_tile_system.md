# The Map Tile System

> **Document:** `03_MAP_SYSTEM/02_tile_system.md`  
> **Purpose:** Explain the concept of map tiles, the XYZ coordinate system, and how web maps load data efficiently.

---

## 1. The Problem: The World is Too Big

OpenStreetMap's global database is roughly 1,400 Gigabytes (uncompressed). You cannot send this file to a user's web browser when they open a navigation app.

Even if you only wanted to show the city of London, downloading the exact boundaries of London on the fly would require the server to run a heavy database query for every single user, which is too slow and expensive.

## 2. The Solution: Map Tiles

To solve this, web maps slice the world into a massive grid of small, pre-rendered squares called **Tiles**. 

Instead of asking the server "give me the data for London," the browser asks "give me the 12 specific square tiles that currently fit on my screen."

### Why this works:
1. **Cacheable:** Because the grid is fixed, everyone looking at London requests the exact same files. These files can be cached on Global CDNs.
2. **Parallel Loading:** The browser can download multiple tiles simultaneously.
3. **Lazy Loading:** The map only downloads data for the area you are currently looking at. When you pan the map, it downloads new tiles just before they enter the screen.

---

## 3. The XYZ Tile Coordinate System

To request a specific tile, the browser must know its address. Almost all web maps use the **Slippy Map / XYZ System** introduced by Google Maps in 2005.

A tile URL looks like this:
```
https://tile.openstreetmap.org/{z}/{x}/{y}.png
```

### 3.1 Z: Zoom Level
The `z` coordinate represents the zoom level, defining how detailed the map is.
- **z = 0:** The entire world is compressed into exactly 1 tile (256x256 pixels).
- **z = 1:** The world is divided into 4 tiles (a 2x2 grid).
- **z = 2:** The world is divided into 16 tiles (a 4x4 grid).
- **z = 19:** Building-level detail. The world is divided into 274 billion tiles!

**Rule:** At zoom level `z`, the world is an grid of `2^z` by `2^z` tiles.

### 3.2 X: Longitude Column
The `x` coordinate represents the column of the grid.
- `0` is the far left (International Date Line, -180° longitude).
- `(2^z) - 1` is the far right.

### 3.3 Y: Latitude Row
The `y` coordinate represents the row of the grid.
- `0` is the very top (North Pole edge, ~85° latitude).
- `(2^z) - 1` is the very bottom (South Pole edge).

### Example
`https://tile.openstreetmap.org/13/4092/2723.png`
- `z=13` (City level zoom)
- `x=4092` 
- `y=2723`
- (This specific tile covers a portion of New York City).

---

## 4. How MapLibre Uses Tiles

When the user opens our navigation app, MapLibre GL JS performs the following internal process in milliseconds:

1. **Check Canvas Size:** "The user's browser window is 1024x768 pixels."
2. **Check Location:** "The map is centered at [0, 51.5] (London) at zoom 14."
3. **Calculate Grid:** MapLibre runs the math to figure out exactly which XYZ tiles are required to fill that 1024x768 screen at that coordinate.
4. **Fetch:** It sends HTTP requests to the CDN for those specific tiles.
5. **Render:** As the tiles arrive over the network, it draws them onto the canvas.

When the user pans the map left:
1. MapLibre calculates the *new* XYZ tiles that will be needed.
2. It fetches them.
3. It throws away (garbage collects) the tiles that are now off-screen to save memory.

---

**Previous:** [How Maps Work](./01_how_maps_work.md) | **Next:** [Vector Tiles](./03_vector_tiles.md)
