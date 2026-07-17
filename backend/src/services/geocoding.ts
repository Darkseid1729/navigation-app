import { Request, Response } from 'express';
import { RateLimit } from 'async-sema';

// Rate limit to 1 request per second as required by Nominatim
const limit = RateLimit(1, { timeUnit: 1000 });

export const geocodeHandler = async (req: Request, res: Response): Promise<void> => {
  const query = req.query.q as string;
  if (!query) {
    res.status(400).json({ error: 'Missing "q" parameter' });
    return;
  }

  await limit();

  try {
    const userAgent = process.env.APP_USER_AGENT || 'BasicNavigationApp/1.0';
    const response = await fetch(`https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(query)}&format=json&addressdetails=1&limit=5`, {
      headers: {
        'User-Agent': userAgent
      }
    });

    if (!response.ok) {
      throw new Error(`Nominatim API error: ${response.status}`);
    }

    const data = await response.json();
    
    // Transform into our normalized GeocodedPlace format
    const transformed = data.map((item: any) => ({
      id: item.place_id.toString(),
      name: extractShortName(item),
      displayName: item.display_name,
      latitude: parseFloat(item.lat),
      longitude: parseFloat(item.lon),
      type: item.type,
      importance: item.importance,
      bbox: item.boundingbox ? item.boundingbox.map((v: string) => parseFloat(v)) : undefined
    }));

    res.json(transformed);
  } catch (error) {
    console.error('Geocoding error:', error);
    res.status(502).json({ error: 'Failed to fetch from geocoding service' });
  }
};

export const reverseGeocodeHandler = async (req: Request, res: Response): Promise<void> => {
  const lat = req.query.lat as string;
  const lon = req.query.lon as string;

  if (!lat || !lon) {
    res.status(400).json({ error: 'Missing "lat" or "lon" parameters' });
    return;
  }

  await limit();

  try {
    const userAgent = process.env.APP_USER_AGENT || 'BasicNavigationApp/1.0';
    const response = await fetch(`https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lon}&format=json&zoom=18&addressdetails=1`, {
      headers: {
        'User-Agent': userAgent
      }
    });

    if (!response.ok) {
      throw new Error(`Nominatim API error: ${response.status}`);
    }

    const data = await response.json();

    if (data.error) {
      res.status(404).json({ error: data.error });
      return;
    }

    const transformed = {
      id: data.place_id?.toString() || 'unknown',
      name: extractShortName(data),
      displayName: data.display_name,
      latitude: parseFloat(data.lat),
      longitude: parseFloat(data.lon),
      type: data.type || 'unknown',
      importance: data.importance || 0
    };

    res.json(transformed);
  } catch (error) {
    console.error('Reverse Geocoding error:', error);
    res.status(502).json({ error: 'Failed to fetch from reverse geocoding service' });
  }
};

function extractShortName(raw: any): string {
  if (raw.address) {
    if (raw.address.amenity) return raw.address.amenity;
    if (raw.address.tourism) return raw.address.tourism;
    if (raw.address.road) return raw.address.road;
  }
  return raw.display_name ? raw.display_name.split(',')[0].trim() : 'Unknown';
}
