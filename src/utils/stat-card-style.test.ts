import test from 'node:test';
import assert from 'node:assert/strict';
import {
  STAT_CARD_MAX_TEXT_TIERS,
  STAT_CARD_TITLE_CLASS,
  STAT_CARD_VALUE_BASE_CLASS,
  resolveStatCardValueClass,
  stripTextColorTokens,
} from './stat-card-style';

test('stat card contract enforces 2 text tiers and muted top label opacity', () => {
  assert.equal(STAT_CARD_MAX_TEXT_TIERS, 2);
  assert.match(STAT_CARD_TITLE_CLASS, /text-slate-600\/75/);
  assert.match(STAT_CARD_VALUE_BASE_CLASS, /text-slate-900/);
});

test('stripTextColorTokens removes colored text utilities while keeping font and size classes', () => {
  assert.equal(
    stripTextColorTokens('font-mono text-emerald-600 sm:text-rose-500/80 tracking-tight'),
    'font-mono tracking-tight'
  );
  assert.equal(stripTextColorTokens('text-blue-600'), '');
  assert.equal(stripTextColorTokens(undefined), '');
});

test('resolveStatCardValueClass always enforces black primary text even when color is passed', () => {
  const cls = resolveStatCardValueClass('font-mono text-emerald-600');
  assert.ok(cls.includes('font-mono'));
  assert.ok(!cls.includes('text-emerald-600'));
  assert.ok(cls.endsWith('text-slate-900'));
});
