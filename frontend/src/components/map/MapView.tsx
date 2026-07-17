import React, { useRef } from 'react';
import { useMap } from '../../hooks/useMap';

interface MapViewProps {
  className?: string;
  onMapLoaded?: (map: maplibregl.Map) => void;
}

export const MapView: React.FC<MapViewProps> = ({ className, onMapLoaded }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const { mapRef, isLoaded } = useMap(containerRef);

  // Expose the map object back to the parent once it's loaded if needed
  React.useEffect(() => {
    if (isLoaded && mapRef.current && onMapLoaded) {
      onMapLoaded(mapRef.current);
    }
  }, [isLoaded, mapRef, onMapLoaded]);

  return (
    <div ref={containerRef} className={`w-full h-full ${className || ''}`} />
  );
};
