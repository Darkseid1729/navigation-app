import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { geocodeHandler, reverseGeocodeHandler } from './services/geocoding';
import { routeHandler } from './services/routing';

dotenv.config();

const app = express();
const port = process.env.PORT || 3001;
const corsOrigin = process.env.CORS_ORIGIN || 'http://localhost:5173';

app.use(cors({
  origin: corsOrigin
}));

app.use(express.json());

// Routes
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.get('/api/geocode', geocodeHandler);
app.get('/api/reverse', reverseGeocodeHandler);
app.get('/api/route', routeHandler);

app.listen(port, () => {
  console.log(`Backend server running on http://localhost:${port}`);
});
