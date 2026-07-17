import { useState, useEffect } from 'react';
import type { RouteInfo, RouteStep } from '../types/routing';
import { calculateDistance } from '../utils/geometry';

export function useNavigation(route: RouteInfo | null, currentLat: number, currentLon: number, isActive: boolean) {
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [distanceToNextManeuver, setDistanceToNextManeuver] = useState(0);

  useEffect(() => {
    if (!isActive || !route || currentStepIndex >= route.steps.length) return;

    const currentStep = route.steps[currentStepIndex];
    if (!currentStep || !currentStep.maneuver) return;

    const [maneuverLon, maneuverLat] = currentStep.maneuver.location;
    const distance = calculateDistance(currentLat, currentLon, maneuverLat, maneuverLon);

    setDistanceToNextManeuver(distance);

    // If within 30 meters of maneuver, advance to next step
    if (distance < 30) {
      setCurrentStepIndex(prev => prev + 1);
    }
  }, [currentLat, currentLon, isActive, route, currentStepIndex]);

  const resetNavigation = () => {
    setCurrentStepIndex(0);
    setDistanceToNextManeuver(0);
  };

  const currentStep: RouteStep | null = route && currentStepIndex < route.steps.length 
    ? route.steps[currentStepIndex] 
    : null;

  return {
    currentStep,
    currentStepIndex,
    distanceToNextManeuver,
    resetNavigation
  };
}
