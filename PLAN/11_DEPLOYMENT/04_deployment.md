# Deployment Options (MVP)

> **Document:** `11_DEPLOYMENT/04_deployment.md`  
> **Purpose:** Outline the simplest path to getting the MVP live on the internet.

---

## 1. The Deployment Architecture

Because the MVP relies on public third-party APIs for mapping, geocoding, and routing, the deployment architecture is incredibly lightweight. You only need to host:
1. The static Frontend files (HTML/CSS/JS).
2. The Node.js Backend proxy server.

There is no database to provision in the MVP phase.

## 2. Frontend Hosting (Vercel / Netlify)

Platforms like Vercel or Netlify are the industry standard for hosting React/Vite SPAs. They are free, incredibly fast, and provide Global CDNs out of the box.

### Steps:
1. Push your code to GitHub.
2. Link the repository to Vercel/Netlify.
3. Configure the Root Directory to `frontend`.
4. The Build Command is `npm run build`.
5. The Output Directory is `dist`.
6. **Crucial:** Set the Environment Variable `VITE_API_BASE_URL` to point to your live Backend URL.

## 3. Backend Hosting (Render / Railway / Heroku)

Because the backend requires a running Node.js process, you need a Platform as a Service (PaaS).

### Steps (Render example):
1. Create a "Web Service" in Render linked to your GitHub repo.
2. Configure the Root Directory to `backend`.
3. The Build Command is `npm install && npm run build` (if using TypeScript).
4. The Start Command is `node dist/index.js` (or `node index.js`).
5. **Crucial:** Set the Environment Variable `CORS_ORIGIN` to exactly match your live Vercel/Netlify Frontend URL (e.g., `https://my-nav-app.vercel.app`).
6. Set the `APP_USER_AGENT` environment variable to comply with Nominatim's rules.

## 4. HTTPS Requirement

Remember that the Geolocation API **only** works over HTTPS. Both Vercel and Render provide free, automatic SSL certificates. You do not need to manually configure Let's Encrypt for the MVP.

---

**Previous:** [Build Process](./03_build.md) | **Next:** [Future Scaling & Self-Hosting](./05_future_scaling.md)
