import { calculateHeading } from './geometry';
import type { LineString } from 'geojson';

let simulationTimer: ReturnType<typeof setTimeout> | null = null;

export function startSimulation(
  routeGeometry: LineString,
  onPositionUpdate: (pos: GeolocationCoordinates) => void,
  onComplete: () => void
) {
  const coords = routeGeometry.coordinates;
  let index = 0;

  if (simulationTimer) clearInterval(simulationTimer);

  simulationTimer = setInterval(() => {
    if (index >= coords.length - 1) {
      stopSimulation();
      onComplete();
      return;
    }

    const currentCoord = coords[index] as [number, number];
    const nextCoord = coords[index + 1] as [number, number];
    
    const heading = calculateHeading(currentCoord, nextCoord);

    // Construct a fake GeolocationCoordinates object
    const syntheticPosition: GeolocationCoordinates = {
      latitude: currentCoord[1],
      longitude: currentCoord[0],
      accuracy: 5,
      altitude: null,
      altitudeAccuracy: null,
      heading: heading,
      speed: 15,
      toJSON: () => {}
    };

    onPositionUpdate(syntheticPosition);
    index++;
  }, 1000);
}

export function stopSimulation() {
  if (simulationTimer) {
    clearInterval(simulationTimer);
    simulationTimer = null;
  }
}
