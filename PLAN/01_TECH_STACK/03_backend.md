# Backend Technology Stack

> **Document:** `01_TECH_STACK/03_backend.md`  
> **Purpose:** Explain the backend technology choices, the purpose of the API proxy layer, and why it was constructed this way.

---

## 1. Why Do We Need a Backend?

For an MVP, it might seem tempting to call the Nominatim and OSRM APIs directly from the React frontend. However, this is considered an anti-pattern for several reasons, which is why a lightweight backend is required:

### 1.1 CORS (Cross-Origin Resource Sharing)
Many public APIs, including Nominatim, restrict direct access from web browsers to prevent abuse. If the React app (`localhost:5173`) tries to call Nominatim directly via AJAX, the browser will likely block it with a CORS error. The backend circumvents this because server-to-server requests are not subject to CORS.

### 1.2 Rate Limiting and Compliance
Nominatim's public policy strictly mandates a maximum of **1 request per second**. If a user types quickly in the frontend and triggers multiple API calls, the frontend might violate this rule and get your IP banned. The backend acts as a **throttle**, queuing or rate-limiting requests to ensure compliance with the upstream provider.

### 1.3 HTTP Headers (User-Agent)
Nominatim requires a valid `User-Agent` header identifying the application making the request. Browsers automatically set their own `User-Agent` and do not allow JavaScript to override it via `fetch()`. The backend can easily set custom headers.

### 1.4 Hiding API Keys (Future Proofing)
While OSRM and Nominatim are free right now, if you later migrate to a paid service (like Mapbox or Google Maps), your API keys must remain hidden on the server. If you make calls from the frontend, your keys are exposed to the public.

---

## 2. Core Framework: Node.js + Express

### Role in Application
The backend serves as a thin "API Gateway" or "Proxy Server." It receives requests from the React app, applies logic (rate limiting, formatting), makes the request to the external API, and returns the data to React.

### Why Node.js & Express?
- **Language Uniformity:** Both frontend and backend use JavaScript/TypeScript, reducing context switching for the developer.
- **Simplicity:** Express is unopinionated and extremely minimal. For a proxy server, heavy frameworks like NestJS or Spring Boot are overkill.
- **Asynchronous I/O:** Node.js excels at proxying network requests efficiently without blocking threads.

---

## 3. Key Middleware

### 3.1 `cors`
Used to explicitly allow requests *only* from our React frontend URL, preventing other websites from using our backend as a proxy to circumvent their own limits.

### 3.2 `express-rate-limit`
Ensures that malicious or runaway frontend code doesn't overwhelm our backend, which in turn protects our standing with the upstream APIs.

### 3.3 Node Fetch / Axios
Used to make the actual HTTP calls to OSRM and Nominatim.

---

## 4. Backend Architecture Diagram

```
┌─────────────────┐       ┌─────────────────────────────────────┐      ┌───────────────┐
│                 │       │           EXPRESS BACKEND           │      │               │
│  React Client   │ ──1─► │ Route Handler (e.g. /api/geocode)   │ ──2─►│ Upstream API  │
│ (localhost:5173)│       │  - Validates query                  │      │ (Nominatim)   │
│                 │ ◄─4── │  - Checks rate limit status         │ ◄─3──│               │
│                 │       │  - Appends User-Agent header        │      │               │
└─────────────────┘       └─────────────────────────────────────┘      └───────────────┘
```

---

## 5. Future Scalability (Phase 3+)

This thin proxy layer establishes the foundation for adding heavier backend features later without rewriting the architecture:

- **Caching:** Add a Redis instance to cache geocoding results for 24 hours, drastically reducing external API calls.
- **Database:** Add PostgreSQL to save user route histories.
- **Self-Hosting:** If we spin up our own OSRM Docker container, we just change the URL in the Express backend; the frontend never knows the difference.

---

**Previous:** [Frontend Stack](./02_frontend.md) | **Next:** [Mapping Tech](./04_mapping.md)
