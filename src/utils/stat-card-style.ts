import { cn } from './cn';

export const STAT_CARD_MAX_TEXT_TIERS = 2;

export const STAT_CARD_CONTAINER_CLASS =
  'p-3 sm:p-4 bg-white border border-slate-200/90 rounded-2xl shadow-2xs space-y-1 text-center sm:text-left';

export const STAT_CARD_TITLE_CLASS =
  'flex items-center justify-center sm:justify-between gap-1.5 sm:gap-2 text-[11px] sm:text-xs font-medium text-slate-600/75';

export const STAT_CARD_VALUE_BASE_CLASS =
  'text-base sm:text-xl font-bold tabular-nums text-slate-900 truncate';

const TEXT_COLOR_TOKEN_RE =
  /^(?:[a-z]+:)*text-(?:slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose|white|black)(?:-\d+)?(?:\/\d+)?$/;

export function stripTextColorTokens(className?: string): string {
  if (!className) return '';
  return className
    .split(/\s+/)
    .map((token) => token.trim())
    .filter((token) => token.length > 0 && !TEXT_COLOR_TOKEN_RE.test(token))
    .join(' ');
}

export function resolveStatCardValueClass(extraClassName?: string): string {
  const sanitized = stripTextColorTokens(extraClassName);
  return cn(STAT_CARD_VALUE_BASE_CLASS, sanitized, 'text-slate-900');
}
