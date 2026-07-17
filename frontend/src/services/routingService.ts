import type { RouteInfo } from '../types/routing';

const API_BASE_URL = '/api';

export const routingService = {
  calculateRoute: async (
    originLat: number, 
    originLon: number, 
    destLat: number, 
    destLon: number
  ): Promise<RouteInfo> => {
    try {
      const response = await fetch(
        `${API_BASE_URL}/route?originLat=${originLat}&originLon=${originLon}&destLat=${destLat}&destLon=${destLon}`
      );
      
      if (!response.ok) {
        throw new Error('Failed to calculate route');
      }
      
      return await response.json();
    } catch (error) {
      console.error('Routing error:', error);
      throw error;
    }
  }
};
