# Environment Variables

> **Document:** `11_DEPLOYMENT/02_environment.md`  
> **Purpose:** Document required environment configuration for different deployment stages.

---

## 1. Frontend Configuration (`frontend/.env`)

Vite uses `.env` files. Variables must be prefixed with `VITE_` to be exposed to the client-side bundle.

```env
# Development (default)
VITE_API_BASE_URL=http://localhost:3001
VITE_MAP_STYLE_URL=https://tiles.openfreemap.org/styles/liberty

# Production (Must be set in CI/CD or hosting provider)
VITE_API_BASE_URL=https://api.yourdomain.com
```

## 2. Backend Configuration (`backend/.env`)

The Express backend does not expose these to the client.

```env
# Server Port
PORT=3001

# CORS Configuration (Must match the frontend URL exactly)
# Dev: http://localhost:5173
# Prod: https://app.yourdomain.com
CORS_ORIGIN=http://localhost:5173

# Nominatim Requirements
# Nominatim strictly requires a valid User-Agent identifying your app.
# If you leave this blank or generic, your server's IP will be banned.
APP_USER_AGENT=BasicNavigationApp/1.0 (contact@yourdomain.com)

# Optional Overrides for future scaling (Phase 2+)
# OSRM_URL=http://your-internal-osrm-server:5000
# NOMINATIM_URL=http://your-internal-nominatim-server:8080
```

---

**Previous:** [Local Setup](./01_local_setup.md) | **Next:** [Build Process](./03_build.md)
