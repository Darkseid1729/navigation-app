export interface Coordinates {
  latitude: number;
  longitude: number;
}

export type BoundingBox = [number, number, number, number]; // [west, south, east, north]
