import type { GeocodedPlace } from '../types/search';

const API_BASE_URL = '/api';

export const geocodingService = {
  searchPlaces: async (query: string, signal?: AbortSignal): Promise<GeocodedPlace[]> => {
    if (!query.trim()) return [];
    
    try {
      const response = await fetch(`${API_BASE_URL}/geocode?q=${encodeURIComponent(query)}`, {
        signal
      });
      
      if (!response.ok) {
        throw new Error('Network response was not ok');
      }
      
      return await response.json();
    } catch (error: any) {
      if (error.name === 'AbortError') {
        // Ignored, request was cancelled
        return [];
      }
      console.error('Search error:', error);
      throw error;
    }
  },

  reverseGeocode: async (lat: number, lon: number, signal?: AbortSignal): Promise<GeocodedPlace | null> => {
    try {
      const response = await fetch(`${API_BASE_URL}/reverse?lat=${lat}&lon=${lon}`, {
        signal
      });
      
      if (!response.ok) {
        if (response.status === 404) return null;
        throw new Error('Network response was not ok');
      }
      
      return await response.json();
    } catch (error: any) {
      if (error.name === 'AbortError') {
        return null;
      }
      console.error('Reverse geocode error:', error);
      throw error;
    }
  }
};
