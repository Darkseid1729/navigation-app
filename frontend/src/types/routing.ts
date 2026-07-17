import type { LineString } from 'geojson';

export interface Maneuver {
  type: string;
  modifier?: string;
  location: [number, number]; // [lon, lat]
}

export interface RouteStep {
  distance: number;
  duration: number;
  name: string;
  maneuver: Maneuver;
  geometry: any;
  instruction: string;
}

export interface RouteInfo {
  distance: number;
  duration: number;
  geometry: LineString;
  steps: RouteStep[];
}
