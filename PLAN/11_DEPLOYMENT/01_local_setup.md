# Local Setup Guide

> **Document:** `11_DEPLOYMENT/01_local_setup.md`  
> **Purpose:** Step-by-step instructions for a new developer to get the project running locally.

---

## 1. Prerequisites
- Node.js (v18 or higher)
- npm or pnpm
- Git

## 2. Cloning and Installation

```bash
# Clone the repository
git clone https://github.com/your-org/basic-navigation-app.git
cd basic-navigation-app

# Install Backend Dependencies
cd backend
npm install

# Install Frontend Dependencies
cd ../frontend
npm install
```

## 3. Starting the Development Servers

You need to run two terminal processes simultaneously.

**Terminal 1 (Backend):**
```bash
cd backend
npm run dev
# Server should start on http://localhost:3001
```

**Terminal 2 (Frontend):**
```bash
cd frontend
npm run dev
# Vite server should start on http://localhost:5173
```

## 4. Mobile Testing on Local Area Network (LAN)

Because Geolocation requires HTTPS, you cannot simply open `http://192.168.1.X:5173` on your smartphone to test the app while walking around your house. The browser will block the Geolocation API.

To test on a mobile device locally, you have two options:

### Option A: Local HTTPS (Recommended)
Use a tool like `mkcert` or `ngrok` to tunnel your localhost securely to the web.

```bash
npx ngrok http 5173
```
Open the generated `https://` URL on your phone.

### Option B: Chrome Port Forwarding
1. Connect your Android phone to your computer via USB.
2. Open Chrome on Desktop and navigate to `chrome://inspect/#devices`.
3. Set up Port Forwarding (`5173` to `localhost:5173`).
4. Open Chrome on the phone and navigate to `http://localhost:5173`. Because the phone thinks it is accessing `localhost`, the Geolocation API will function.

---

**Previous:** [Common Problems](../10_IMPLEMENTATION/10_common_problems.md) | **Next:** [Environment Variables](./02_environment.md)
