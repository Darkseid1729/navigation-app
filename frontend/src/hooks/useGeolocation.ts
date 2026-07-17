import { useState, useEffect, useCallback } from 'react';

export interface GeolocationState {
  position: GeolocationCoordinates | null;
  error: string | null;
  isLoading: boolean;
  hasPermission: boolean;
  isSupported: boolean;
}

export function useGeolocation() {
  const [state, setState] = useState<GeolocationState>({
    position: null,
    error: null,
    isLoading: false,
    hasPermission: false,
    isSupported: 'geolocation' in navigator,
  });

  const [watchId, setWatchId] = useState<number | null>(null);

  const startWatching = useCallback(() => {
    if (!state.isSupported) {
      setState(s => ({ ...s, error: 'Geolocation is not supported by your browser' }));
      return;
    }

    setState(s => ({ ...s, isLoading: true, error: null }));

    const id = navigator.geolocation.watchPosition(
      (position) => {
        setState(s => ({
          ...s,
          position: position.coords,
          isLoading: false,
          hasPermission: true,
          error: null,
        }));
      },
      (error) => {
        let errorMessage = 'An unknown error occurred.';
        if (error.code === error.PERMISSION_DENIED) {
          errorMessage = 'Location access is blocked. Please allow location access in your browser settings.';
        } else if (error.code === error.POSITION_UNAVAILABLE) {
          errorMessage = 'Location information is unavailable.';
        } else if (error.code === error.TIMEOUT) {
          errorMessage = 'The request to get user location timed out.';
        }
        
        setState(s => ({
          ...s,
          error: errorMessage,
          isLoading: false,
          hasPermission: error.code !== error.PERMISSION_DENIED,
        }));
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 0,
      }
    );

    setWatchId(id);
  }, [state.isSupported]);

  const stopWatching = useCallback(() => {
    if (watchId !== null) {
      navigator.geolocation.clearWatch(watchId);
      setWatchId(null);
    }
  }, [watchId]);

  useEffect(() => {
    return () => {
      if (watchId !== null) {
        navigator.geolocation.clearWatch(watchId);
      }
    };
  }, [watchId]);

  return { ...state, startWatching, stopWatching };
}
