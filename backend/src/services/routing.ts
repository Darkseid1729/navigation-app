import { Request, Response } from 'express';

export const routeHandler = async (req: Request, res: Response): Promise<void> => {
  const { originLat, originLon, destLat, destLon } = req.query;

  if (!originLat || !originLon || !destLat || !destLon) {
    res.status(400).json({ error: 'Missing origin or destination coordinates' });
    return;
  }

  try {
    // OSRM requires Lon,Lat order
    const osrmUrl = `https://router.project-osrm.org/route/v1/driving/${originLon},${originLat};${destLon},${destLat}?steps=true&geometries=geojson&overview=full`;
    
    const response = await fetch(osrmUrl);

    if (!response.ok) {
      throw new Error(`OSRM API error: ${response.status}`);
    }

    const data = await response.json();

    if (data.code !== 'Ok' || !data.routes || data.routes.length === 0) {
      res.status(404).json({ error: 'Route not found' });
      return;
    }

    const route = data.routes[0];
    
    // Flatten steps from legs
    let allSteps: any[] = [];
    if (route.legs) {
      route.legs.forEach((leg: any) => {
        if (leg.steps) {
          allSteps = allSteps.concat(leg.steps);
        }
      });
    }

    // Map over steps to add human readable instructions
    const processedSteps = allSteps.map((step: any) => ({
      distance: step.distance,
      duration: step.duration,
      name: step.name,
      maneuver: step.maneuver,
      geometry: step.geometry,
      instruction: buildInstruction(step)
    }));

    const routeInfo = {
      distance: route.distance,
      duration: route.duration,
      geometry: route.geometry,
      steps: processedSteps
    };

    res.json(routeInfo);
  } catch (error) {
    console.error('Routing error:', error);
    res.status(502).json({ error: 'Failed to fetch from routing service' });
  }
};

// Instruction Builder
function buildInstruction(step: any): string {
  const maneuver = step.maneuver;
  if (!maneuver) return 'Continue';

  const name = step.name ? `onto ${step.name}` : '';
  
  const typeMap: Record<string, string> = {
    'turn': 'Turn',
    'new name': 'Continue',
    'depart': 'Head',
    'arrive': 'Arrive at destination',
    'merge': 'Merge',
    'on ramp': 'Take the ramp',
    'off ramp': 'Take the exit',
    'fork': 'Keep',
    'end of road': 'At the end of the road, turn',
    'continue': 'Continue',
    'roundabout': 'Enter the roundabout',
    'exit roundabout': 'Exit the roundabout',
    'rotary': 'Enter the rotary'
  };

  const modifierMap: Record<string, string> = {
    'uturn': 'Make a U-turn',
    'sharp right': 'sharp right',
    'right': 'right',
    'slight right': 'slight right',
    'straight': 'straight',
    'slight left': 'slight left',
    'left': 'left',
    'sharp left': 'sharp left'
  };

  if (maneuver.type === 'arrive') {
    if (maneuver.modifier === 'left') return 'Your destination is on the left.';
    if (maneuver.modifier === 'right') return 'Your destination is on the right.';
    return 'You have arrived at your destination.';
  }

  if (maneuver.type === 'roundabout' || maneuver.type === 'rotary') {
    if (maneuver.exit) {
      return `Take the ${formatOrdinal(maneuver.exit)} exit ${name}`.trim();
    }
  }

  const action = typeMap[maneuver.type] || 'Continue';
  const direction = modifierMap[maneuver.modifier || ''] || '';
  
  if (action === 'Turn' || action === 'Head' || action === 'Keep' || action === 'Merge') {
    return `${action} ${direction} ${name}`.trim();
  }

  if (maneuver.modifier === 'uturn') {
    return `Make a U-turn ${name}`.trim();
  }

  return `${action} ${name}`.trim();
}

function formatOrdinal(n: number): string {
  const s = ["th", "st", "nd", "rd"];
  const v = n % 100;
  return n + (s[(v - 20) % 10] || s[v] || s[0]);
}
