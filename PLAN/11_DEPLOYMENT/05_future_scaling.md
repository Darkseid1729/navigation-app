# Future Scaling & Self-Hosting

> **Document:** `11_DEPLOYMENT/05_future_scaling.md`  
> **Purpose:** Outline the architectural path forward when the application outgrows the public API limits.

---

## 1. The Bottleneck: Public API Limits

The MVP architecture relies on public APIs (Nominatim and OSRM demo servers). These servers have strict limits (e.g., 1 request per second). 

If the application gets 100 simultaneous users, the backend proxy will choke, and users will experience massive delays or total failure.

## 2. Phase 2: Self-Hosting OSRM

OSRM is the easiest service to self-host and provides the biggest performance gain.

1. **Provision a Server:** You need a Linux VPS (Virtual Private Server). For a single country (e.g., France), 4GB of RAM is sufficient. For North America, you need 32GB+. For the whole world, you need 128GB+.
2. **Download Data:** Download the `.pbf` map data from Geofabrik.
3. **Compile the Graph:** Run the `osrm-extract`, `osrm-partition`, and `osrm-customize` Docker containers to build the routing graph.
4. **Run the Server:** Run the `osrm-routed` Docker container on port 5000.
5. **Update `.env`:** Change `OSRM_URL` in your Express backend to point to your new VPS.

You now have a routing engine that can handle thousands of requests per second with sub-10ms latency.

## 3. Phase 3: Self-Hosting Nominatim

Self-hosting Nominatim (Geocoding) is significantly more difficult than OSRM. It requires importing global map data into a massive PostgreSQL/PostGIS database.

- **Hardware:** A global Nominatim server requires at least 64GB of RAM and 1TB of NVMe SSD storage.
- **Alternative:** Before self-hosting Nominatim, consider using a commercial (but cheap) geocoding provider like Mapbox Geocoding, Google Places API, or Radar.io.

## 4. Phase 4: Self-Hosting Map Tiles

The MVP uses OpenFreeMap, which provides free global vector tiles. This is incredibly generous and rarely needs to be replaced.

However, if you want total control (or want to run the app entirely offline on an intranet), you can self-host the vector tiles using **Planetiler**.

Planetiler can take an OpenStreetMap `.pbf` file and generate a `.mbtiles` archive containing the vector tiles, which can then be served using a lightweight tile server like **Martin** (written in Rust).

---

**End of Documentation Plan.**
