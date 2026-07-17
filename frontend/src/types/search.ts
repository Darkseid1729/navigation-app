import type { BoundingBox } from './map';

export interface GeocodedPlace {
  id: string;
  name: string;
  displayName: string;
  latitude: number;
  longitude: number;
  type: string;
  importance: number;
  bbox?: BoundingBox;
}
