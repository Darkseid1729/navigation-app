import React from 'react';
import { ArrowUp, ArrowUpRight, ArrowUpLeft, CornerDownLeft, CornerDownRight, CheckCircle2 } from 'lucide-react';
import type { RouteStep } from '../../types/routing';
import { formatDistance } from '../../utils/formatters';

interface NavBannerProps {
  step: RouteStep | null;
  distanceToNextManeuver: number;
}

const getManeuverIcon = (type: string, modifier?: string) => {
  if (type === 'arrive') return <CheckCircle2 className="w-12 h-12 text-white" />;
  
  switch (modifier) {
    case 'left':
    case 'sharp left':
      return <CornerDownLeft className="w-12 h-12 text-white" />;
    case 'slight left':
      return <ArrowUpLeft className="w-12 h-12 text-white" />;
    case 'right':
    case 'sharp right':
      return <CornerDownRight className="w-12 h-12 text-white" />;
    case 'slight right':
      return <ArrowUpRight className="w-12 h-12 text-white" />;
    default:
      return <ArrowUp className="w-12 h-12 text-white" />;
  }
};

export const NavBanner: React.FC<NavBannerProps> = ({ step, distanceToNextManeuver }) => {
  if (!step) return null;

  return (
    <div className="absolute top-6 left-1/2 transform -translate-x-1/2 w-full max-w-md bg-green-600 rounded-2xl shadow-2xl p-5 z-20 flex items-center space-x-4 border border-green-700">
      <div className="bg-green-700 p-3 rounded-xl shadow-inner">
        {getManeuverIcon(step.maneuver.type, step.maneuver.modifier)}
      </div>
      
      <div className="flex-1 min-w-0 text-white">
        {step.maneuver.type !== 'arrive' && (
          <p className="text-3xl font-extrabold tracking-tight">
            {formatDistance(distanceToNextManeuver)}
          </p>
        )}
        <p className="text-lg font-medium opacity-90 truncate mt-1">
          {step.instruction}
        </p>
      </div>
    </div>
  );
};
