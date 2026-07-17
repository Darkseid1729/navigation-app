import { useEffect, useState, useRef } from 'react';
import { useGeolocation } from './hooks/useGeolocation';
import { useMap } from './hooks/useMap';
import { useSearch } from './hooks/useSearch';
import { useRoute } from './hooks/useRoute';
import { useNavigation } from './hooks/useNavigation';
import { LocationButton } from './components/ui/LocationButton';
import { SearchBar } from './components/search/SearchBar';
import { SearchResults } from './components/search/SearchResults';
import { RoutePanel } from './components/navigation/RoutePanel';
import { NavBanner } from './components/navigation/NavBanner';
import type { GeocodedPlace } from './types/search';
import { startSimulation, stopSimulation } from './utils/simulator';

type AppMode = 'IDLE' | 'ROUTE_PREVIEW' | 'NAVIGATING';

function App() {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  
  const [appMode, setAppMode] = useState<AppMode>('IDLE');
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  // Manual origin set by tapping the map when no GPS is available
  const [manualOrigin, setManualOrigin] = useState<{ lat: number; lon: number } | null>(null);

  // Real GPS Position
  const { position: realPosition, isLoading: isLocating, hasPermission, error: locationError, startWatching } = useGeolocation();
  
  // Synthetic Simulator Position (overrides real position if active)
  const [simPosition, setSimPosition] = useState<GeolocationCoordinates | null>(null);
  const position = simPosition || realPosition;
  // Effective origin: real GPS > simulator > manual map tap
  const origin = position
    ? { lat: position.latitude, lon: position.longitude }
    : manualOrigin;

  // We use a ref so the stable callback passed to useMap always has fresh state access
  const mapClickHandlerRef = useRef<(lat: number, lon: number) => void>();

  const { isLoaded, drawUserLocation, drawDestinationMarker, drawRoute, clearRoute, flyTo, easeTo, fitBounds } = useMap(
    mapContainerRef,
    (lat, lon) => mapClickHandlerRef.current?.(lat, lon)
  );

  // Define the actual click logic (has access to drawUserLocation now)
  mapClickHandlerRef.current = (lat: number, lon: number) => {
    if (!position && appMode === 'IDLE') {
      setManualOrigin({ lat, lon });
      drawUserLocation(lat, lon, 15);
    }
  };
  const { query, setQuery, results, isLoading: isSearching, clearSearch } = useSearch();
  const { route, error: routeError, calculateRoute, clearRoute: clearRouteData } = useRoute();
  
  const { currentStep, distanceToNextManeuver, resetNavigation } = useNavigation(
    route, 
    position?.latitude || 0, 
    position?.longitude || 0, 
    appMode === 'NAVIGATING'
  );

  // Update user location dot on map
  useEffect(() => {
    if (position && isLoaded) {
      drawUserLocation(position.latitude, position.longitude, position.accuracy);
      
      if (appMode === 'NAVIGATING') {
        const bearing = position.heading || 0;
        easeTo(position.latitude, position.longitude, bearing, 60);
      }
    }
  }, [position, isLoaded, appMode, drawUserLocation, easeTo]);

  const handleLocateMe = () => {
    if (!hasPermission && !isLocating) {
      startWatching();
    } else if (position) {
      flyTo(position.latitude, position.longitude, 15);
    }
  };

  const handleSelectDestination = async (place: GeocodedPlace) => {
    clearSearch();
    setIsSearchFocused(false);
    
    if (isLoaded) {
      drawDestinationMarker(place.latitude, place.longitude);
      
      if (origin) {
        setAppMode('ROUTE_PREVIEW');
        await calculateRoute(origin.lat, origin.lon, place.latitude, place.longitude);
      } else {
        // No GPS and no manual origin — fly to the place and prompt the user
        if (place.bbox) {
          fitBounds(place.bbox);
        } else {
          flyTo(place.latitude, place.longitude, 15);
        }
      }
    }
  };

  useEffect(() => {
    if (route && isLoaded) {
      drawRoute(route.geometry);
      // Fit map to route
      const coords = route.geometry.coordinates;
      let minLon = coords[0][0], maxLon = coords[0][0], minLat = coords[0][1], maxLat = coords[0][1];
      for (const [lon, lat] of coords) {
        if (lon < minLon) minLon = lon;
        if (lon > maxLon) maxLon = lon;
        if (lat < minLat) minLat = lat;
        if (lat > maxLat) maxLat = lat;
      }
      fitBounds([minLon, minLat, maxLon, maxLat]);
    }
  }, [route, isLoaded, drawRoute, fitBounds]);

  const handleStartNavigation = () => {
    setAppMode('NAVIGATING');
    if (position) {
      const bearing = position.heading || 0;
      easeTo(position.latitude, position.longitude, bearing, 60);
    }
  };

  const handleCancelNavigation = () => {
    setAppMode('IDLE');
    clearRouteData();
    clearRoute();
    resetNavigation();
    stopSimulation();
    setSimPosition(null);
    
    if (position) {
      flyTo(position.latitude, position.longitude, 15);
    }
  };

  const handleSimulate = () => {
    if (!route) return;
    setAppMode('NAVIGATING');
    startSimulation(route.geometry, setSimPosition, () => {
      handleCancelNavigation();
    });
  };

  return (
    <div className="relative w-screen h-screen overflow-hidden">
      {/* Base Layer: Map — inline style ensures it renders even if Tailwind classes fail */}
      <div
        ref={mapContainerRef}
        style={{ position: 'absolute', inset: 0, zIndex: 0, width: '100%', height: '100%' }}
      />

      {/* Top Search UI Overlay (Hidden during Navigation) */}
      {appMode !== 'NAVIGATING' && (
        <div className="absolute top-6 left-1/2 transform -translate-x-1/2 z-10 w-full max-w-md px-4 flex flex-col space-y-2">
          <div className="relative w-full">
            <SearchBar 
              value={query}
              onChange={setQuery}
              onClear={clearSearch}
              isLoading={isSearching}
              onFocus={() => setIsSearchFocused(true)}
              onBlur={() => setTimeout(() => setIsSearchFocused(false), 200)}
            />
            <SearchResults 
              results={results}
              isVisible={isSearchFocused && results.length > 0}
              onSelect={handleSelectDestination}
            />
          </div>
          {routeError && (
            <div className="bg-red-100 text-red-700 px-4 py-2 rounded-lg shadow-lg text-sm w-full">
              {routeError}
            </div>
          )}
        </div>
      )}

      {/* No-GPS hint banner — shown only when there's no origin at all */}
      {!origin && appMode === 'IDLE' && !isLocating && (
        <div className="absolute top-24 left-1/2 transform -translate-x-1/2 z-10 bg-blue-600 text-white text-sm font-medium px-5 py-2.5 rounded-full shadow-lg pointer-events-none">
          📍 Tap the map to set your starting point
        </div>
      )}

      {/* Navigation Banner */}
      {appMode === 'NAVIGATING' && (
        <NavBanner step={currentStep} distanceToNextManeuver={distanceToNextManeuver} />
      )}

      {/* Bottom Route Panel */}
      {appMode === 'ROUTE_PREVIEW' && route && (
        <div className="absolute bottom-6 left-1/2 transform -translate-x-1/2 w-full max-w-sm flex flex-col space-y-4 px-4 z-10">
           {/* Simulate button for development */}
           <button onClick={handleSimulate} className="bg-orange-500 hover:bg-orange-600 text-white font-bold py-2 px-4 rounded-xl shadow-lg w-full">
             Simulate Drive
           </button>
           <RoutePanel route={route} onStart={handleStartNavigation} onCancel={handleCancelNavigation} />
        </div>
      )}

      {/* Cancel Navigation Button */}
      {appMode === 'NAVIGATING' && (
        <button 
          onClick={handleCancelNavigation}
          className="absolute bottom-6 left-1/2 transform -translate-x-1/2 bg-red-500 hover:bg-red-600 text-white font-bold py-3 px-8 rounded-full shadow-lg z-20"
        >
          Exit
        </button>
      )}

      {/* Bottom Right UI Overlay */}
      {appMode !== 'NAVIGATING' && (
        <div className="absolute bottom-6 right-6 z-10 flex flex-col items-end space-y-4">
          {locationError && (
            <div className="bg-red-100 text-red-700 px-4 py-2 rounded-lg shadow-lg text-sm max-w-xs">
              {locationError}
            </div>
          )}
          <LocationButton 
            onClick={handleLocateMe}
            isLoading={isLocating}
            hasPermission={hasPermission}
          />
        </div>
      )}
    </div>
  );
}

export default App;
