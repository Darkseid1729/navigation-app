# Build Process

> **Document:** `11_DEPLOYMENT/03_build.md`  
> **Purpose:** Document how to build the application for production deployment.

---

## 1. Frontend Build (Vite/React)

The frontend must be compiled from TypeScript/React into static HTML, CSS, and optimized JavaScript bundles.

```bash
cd frontend
npm run build
```

This command executes `vite build`. The output is placed in the `frontend/dist` directory. This entire directory contains only static assets. It can be served by any static web server (Nginx, Apache, AWS S3, Vercel, Netlify).

## 2. Backend Build (Express/TypeScript)

If the backend is written in TypeScript, it must also be compiled to JavaScript before running in production.

```bash
cd backend
npm run build
```

This command runs `tsc` (TypeScript compiler) and outputs standard JavaScript files to the `backend/dist` (or `build`) directory.

To run the production backend:
```bash
NODE_ENV=production node dist/index.js
```

## 3. The Unified Build (Optional Monorepo Strategy)

For simplicity in MVP deployment, you can configure the Express server to also act as the static file server for the frontend.

1. Build the frontend.
2. Copy the contents of `frontend/dist` to a `backend/public` directory.
3. In `backend/index.js`, add a catch-all route to serve the React application:

```javascript
// Serve static frontend files
app.use(express.static(path.join(__dirname, 'public')));

// API Routes
app.use('/api', apiRoutes);

// Catch-all route to serve index.html for React SPA routing
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});
```

*Note: While convenient, this unified approach is less performant than hosting the static frontend on a dedicated Global CDN (like Vercel or Cloudflare).*

---

**Previous:** [Environment Variables](./02_environment.md) | **Next:** [Deployment Options](./04_deployment.md)
