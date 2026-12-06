import test from 'node:test';
import assert from 'node:assert/strict';
import {
  getRouteLoadingClassTokens,
  isRouteLoadingInitiallyVisible,
  shouldShowLogoStaticFallback,
} from './route-loading';

test('isRouteLoadingInitiallyVisible shows immediately when delay is 0 or negative', () => {
  assert.equal(isRouteLoadingInitiallyVisible(0), true);
  assert.equal(isRouteLoadingInitiallyVisible(-10), true);
  assert.equal(isRouteLoadingInitiallyVisible(150), false);
});

test('getRouteLoadingClassTokens centers vertically and horizontally inside main layout by default', () => {
  const tokens = getRouteLoadingClassTokens({ fullScreen: false, visible: true }).join(' ');
  assert.match(tokens, /\bw-full\b/);
  assert.match(tokens, /\bflex-1\b/);
  assert.match(tokens, /\bflex-col\b/);
  assert.match(tokens, /\bitems-center\b/);
  assert.match(tokens, /\bjustify-center\b/);
  assert.match(tokens, /\bopacity-100\b/);
  assert.match(tokens, /min-h-\[calc\(100dvh-11rem\)\]/);
  assert.doesNotMatch(tokens, /\bmin-h-screen\b/);
});

test('getRouteLoadingClassTokens uses min-h-screen only when fullScreen is true', () => {
  const tokens = getRouteLoadingClassTokens({ fullScreen: true, visible: false }).join(' ');
  assert.match(tokens, /\bmin-h-screen\b/);
  assert.match(tokens, /\bopacity-0\b/);
  assert.doesNotMatch(tokens, /\bflex-1\b/);
});

test('shouldShowLogoStaticFallback keeps SVG visible on frame 0 until Lottie is ready or when errored/static', () => {
  assert.equal(
    shouldShowLogoStaticFallback({ animated: true, hasError: false, isLottieReady: false }),
    true
  );
  assert.equal(
    shouldShowLogoStaticFallback({ animated: true, hasError: false, isLottieReady: true }),
    false
  );
  assert.equal(
    shouldShowLogoStaticFallback({ animated: true, hasError: true, isLottieReady: true }),
    true
  );
  assert.equal(
    shouldShowLogoStaticFallback({ animated: false, hasError: false, isLottieReady: true }),
    true
  );
});

