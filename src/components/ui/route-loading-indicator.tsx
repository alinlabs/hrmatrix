import React, { useEffect, useState } from 'react';
import { HRMatrixLogo } from './logo';
import { cn } from '../../utils/cn';
import {
  getRouteLoadingClassTokens,
  isRouteLoadingInitiallyVisible,
} from '../../utils/route-loading';

interface RouteLoadingIndicatorProps {
  fullScreen?: boolean;
  label?: string;
  showDelayMs?: number;
  className?: string;
}

/**
 * Branded route/section loading indicator reusing HRMatrix's Lottie logo asset.
 * Centers both vertically and horizontally within its flex-1 main layout area.
 */
export function RouteLoadingIndicator({
  fullScreen = false,
  label = 'Memuat halaman...',
  showDelayMs = 0,
  className,
}: RouteLoadingIndicatorProps) {
  const [visible, setVisible] = useState(() => isRouteLoadingInitiallyVisible(showDelayMs));

  useEffect(() => {
    if (isRouteLoadingInitiallyVisible(showDelayMs)) {
      setVisible(true);
      return;
    }
    const timer = window.setTimeout(() => {
      setVisible(true);
    }, showDelayMs);
    return () => window.clearTimeout(timer);
  }, [showDelayMs]);

  return (
    <div
      role="status"
      aria-live="polite"
      data-testid="route-loading-indicator"
      className={cn(
        ...getRouteLoadingClassTokens({ fullScreen, visible }),
        className
      )}
    >
      <HRMatrixLogo className="w-12 h-12 mb-3" animated={true} />
      {label && (
        <span className="text-xs font-medium text-slate-500">{label}</span>
      )}
    </div>
  );
}

export default RouteLoadingIndicator;
