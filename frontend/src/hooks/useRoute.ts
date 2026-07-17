import { useState, useCallback } from 'react';
import type { RouteInfo } from '../types/routing';
import { routingService } from '../services/routingService';

export function useRoute() {
  const [route, setRoute] = useState<RouteInfo | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const calculateRoute = useCallback(async (
    originLat: number, 
    originLon: number, 
    destLat: number, 
    destLon: number
  ) => {
    setIsLoading(true);
    setError(null);
    
    try {
      const data = await routingService.calculateRoute(originLat, originLon, destLat, destLon);
      setRoute(data);
    } catch (err) {
      setError('Failed to calculate route. Please try again.');
      setRoute(null);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const clearRoute = useCallback(() => {
    setRoute(null);
    setError(null);
  }, []);

  return {
    route,
    isLoading,
    error,
    calculateRoute,
    clearRoute
  };
}
