import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  formatIndonesianPhoneLocal,
  formatIndonesianPhonePlaceholder,
  hasFiveConsecutiveIdenticalDigits,
  parseStoredIndonesianPhoneToLocalDigits,
  processIndonesianPhoneInputEdit,
  toCanonicalIndonesianPhone,
  validateIndonesianPhone,
} from './phone-indonesia';

describe('Indonesian phone formatting and normalization', () => {
  it('formats local digits as 8xx-xxxx-xxxx-xxxx (3 digits then groups of 4)', () => {
    assert.equal(formatIndonesianPhoneLocal('8'), '8');
    assert.equal(formatIndonesianPhoneLocal('812'), '812');
    assert.equal(formatIndonesianPhoneLocal('8123'), '812-3');
    assert.equal(formatIndonesianPhoneLocal('8123456'), '812-3456');
    assert.equal(formatIndonesianPhoneLocal('81234567890'), '812-3456-7890');
    assert.equal(formatIndonesianPhoneLocal('812345678901234'), '812-3456-7890-1234');
    // Truncates beyond 15 digits
    assert.equal(formatIndonesianPhoneLocal('81234567890123499'), '812-3456-7890-1234');
  });

  it('ignores 0 or non-8 characters when typing from empty', () => {
    assert.equal(processIndonesianPhoneInputEdit('0', '').localDigits, '');
    assert.equal(processIndonesianPhoneInputEdit('1', '').localDigits, '');
    assert.equal(processIndonesianPhoneInputEdit('6', '').localDigits, '');
    assert.equal(processIndonesianPhoneInputEdit('9', '').localDigits, '');
    assert.equal(processIndonesianPhoneInputEdit('abc', '').localDigits, '');
    assert.equal(processIndonesianPhoneInputEdit('8', '').localDigits, '8');
  });

  it('normalizes pasted 08..., 628..., +628..., +62 08... to start with 8', () => {
    const cases = [
      '081234567890',
      '0812-3456-7890',
      '6281234567890',
      '+6281234567890',
      '+62 812-3456-7890',
      '+62 0812 3456 7890',
      '006281234567890',
    ];
    for (const raw of cases) {
      const res = processIndonesianPhoneInputEdit(raw, '');
      assert.equal(res.localDigits, '81234567890', `failed for ${raw}`);
      assert.equal(res.formattedLocal, '812-3456-7890');
      assert.equal(res.canonical, '+62 812-3456-7890');
    }
  });

  it('parses legacy stored numbers and produces canonical +62 format', () => {
    assert.equal(parseStoredIndonesianPhoneToLocalDigits('+62 8128004447'), '8128004447');
    assert.equal(toCanonicalIndonesianPhone('+62 8128004447'), '+62 812-8004-447');
    assert.equal(toCanonicalIndonesianPhone('0813-1928-4402'), '+62 813-1928-4402');
    assert.equal(formatIndonesianPhonePlaceholder('+62 812-3456-7890'), '812-3456-7890');
  });

  it('cleanly deletes the digit before a hyphen on backspace', () => {
    // prevFormatted: "812-3" -> backspace right after '-' sends "8123", deleting '2' -> "813"
    const res = processIndonesianPhoneInputEdit('8123', '8123');
    assert.equal(res.formattedLocal, '813');
    // prevFormatted: "812-3456" -> backspace right after '-' sends "8123456", deleting '2' -> "813-456"
    const afterHyphenDelete = processIndonesianPhoneInputEdit('8123456', '8123456');
    assert.equal(afterHyphenDelete.formattedLocal, '813-456');
  });
});

describe('Smart Indonesian phone detector', () => {
  it('detects and prevents 5 or more consecutive identical digits', () => {
    assert.equal(hasFiveConsecutiveIdenticalDigits('8128888812'), true);
    assert.equal(hasFiveConsecutiveIdenticalDigits('8111111234'), true);
    assert.equal(hasFiveConsecutiveIdenticalDigits('8120000012'), true);
    assert.equal(hasFiveConsecutiveIdenticalDigits('8128888123'), false);

    // Typing a 5th consecutive identical digit is blocked
    const typed5th = processIndonesianPhoneInputEdit('812-8888-8', '8128888');
    assert.equal(typed5th.localDigits, '8128888');
    assert.ok(typed5th.blockedReason);

    // Pasting a number with 5+ consecutive identical digits clamps consecutive identical runs to max 4
    const pasted5th = processIndonesianPhoneInputEdit('081288888123', '');
    assert.equal(pasted5th.localDigits, '8128888123');
    assert.ok(pasted5th.blockedReason);

    // Validator explicitly rejects 5+ consecutive identical digits
    const v = validateIndonesianPhone('+62 812-8888-8123');
    assert.equal(v.valid, false);
  });

  it('rejects invalid Indonesian operator prefixes and too-short numbers', () => {
    assert.equal(validateIndonesianPhone('+62 800-1234-5678').valid, false);
    assert.equal(validateIndonesianPhone('+62 841-1234-5678').valid, false);
    assert.equal(validateIndonesianPhone('+62 861-1234-5678').valid, false);
    assert.equal(validateIndonesianPhone('+62 810-1234-5678').valid, false);
    assert.equal(validateIndonesianPhone('+62 812-3456').valid, false);
    assert.equal(validateIndonesianPhone('', { required: true }).valid, false);
    assert.equal(validateIndonesianPhone('', { required: false }).valid, true);
  });

  it('accepts valid Indonesian mobile numbers across major operators', () => {
    const valids = [
      '+62 811-123-456',
      '+62 812-3456-7890',
      '+62 815-9988-7766',
      '+62 818-7766-5544',
      '+62 821-1928-3037',
      '+62 838-1234-5678',
      '+62 857-8819-2024',
      '+62 878-9900-1122',
      '+62 881-2233-4455',
      '+62 896-1122-3344',
    ];
    for (const num of valids) {
      const res = validateIndonesianPhone(num, { required: true });
      assert.equal(res.valid, true, `Expected ${num} to be valid, got: ${res.reason}`);
    }
  });

  it('validates all 100 seeded employee phone numbers in karyawan.ts cleanly', () => {
    const dbPath = path.resolve(process.cwd(), 'src/data/seeds/hris/karyawan.ts');
    const content = fs.readFileSync(dbPath, 'utf8');
    const matches = [...content.matchAll(/"(?:phone|emergencyContactPhone)":\s*"([^"]+)"/g)].map(m => m[1]);
    assert.ok(matches.length >= 50);
    for (const phone of matches) {
      const res = validateIndonesianPhone(phone, { required: true });
      assert.equal(res.valid, true, `Seeded phone failed: ${phone} -> ${res.reason}`);
    }
  });
});
