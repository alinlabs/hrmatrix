export interface TimeParts {
  hour: number;
  minute: number;
}

export function clampHour(hour: number): number {
  if (!Number.isFinite(hour)) return 0;
  const mod = Math.trunc(hour) % 24;
  return mod < 0 ? mod + 24 : mod;
}

export function clampMinute(minute: number): number {
  if (!Number.isFinite(minute)) return 0;
  const mod = Math.trunc(minute) % 60;
  return mod < 0 ? mod + 60 : mod;
}

export function parseTimeString(value?: string | null, fallback = '08:00'): TimeParts {
  const source = value && /^\d{1,2}:\d{2}$/.test(value.trim()) ? value.trim() : fallback;
  const [hStr, mStr] = source.split(':');
  const h = Number.parseInt(hStr, 10);
  const m = Number.parseInt(mStr, 10);
  return {
    hour: Number.isNaN(h) ? 8 : Math.min(23, Math.max(0, h)),
    minute: Number.isNaN(m) ? 0 : Math.min(59, Math.max(0, m)),
  };
}

export function formatTimeParts(hour: number, minute: number): string {
  const hh = String(clampHour(hour)).padStart(2, '0');
  const mm = String(clampMinute(minute)).padStart(2, '0');
  return `${hh}:${mm}`;
}

export function stepHour(hour: number, delta: number): number {
  return clampHour(hour + delta);
}

export function stepMinute(minute: number, delta: number): number {
  return clampMinute(minute + delta);
}

export function resolveInitialPickerTime(
  currentValue: string | undefined | null,
  mode: 'checkIn' | 'checkOut',
  shiftStartTime?: string,
  shiftEndTime?: string
): string {
  if (currentValue && /^\d{1,2}:\d{2}$/.test(currentValue.trim())) {
    const parts = parseTimeString(currentValue);
    return formatTimeParts(parts.hour, parts.minute);
  }
  const fallback =
    mode === 'checkIn'
      ? shiftStartTime || '08:00'
      : shiftEndTime || '17:00';
  const parts = parseTimeString(fallback, mode === 'checkIn' ? '08:00' : '17:00');
  return formatTimeParts(parts.hour, parts.minute);
}
