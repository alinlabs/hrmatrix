export interface RouteLoadingLayoutOptions {
  fullScreen?: boolean;
  visible: boolean;
  className?: string;
}

export interface LogoFallbackOptions {
  animated: boolean;
  hasError: boolean;
  isLottieReady: boolean;
}

export function isRouteLoadingInitiallyVisible(showDelayMs: number): boolean {
  return showDelayMs <= 0;
}

export function shouldShowLogoStaticFallback({
  animated,
  hasError,
  isLottieReady,
}: LogoFallbackOptions): boolean {
  return !animated || hasError || !isLottieReady;
}

export function getRouteLoadingClassTokens({
  fullScreen = false,
  visible,
}: RouteLoadingLayoutOptions): string[] {
  return [
    'w-full flex flex-col items-center justify-center transition-opacity duration-150 select-none text-center',
    fullScreen ? 'min-h-screen bg-white' : 'flex-1 min-h-[calc(100dvh-11rem)] py-8',
    visible ? 'opacity-100' : 'opacity-0 pointer-events-none',
  ];
}

