export interface PhoneValidationResult {
  valid: boolean;
  reason?: string;
}

export interface PhoneInputEditResult {
  localDigits: string;
  formattedLocal: string;
  canonical: string;
  blockedReason?: string;
}

export const INDONESIAN_MOBILE_PREFIX_REGEX =
  /^(?:81[1-9]|82[1-3]|828|83[1-38]|85[1-35-9]|87[7-9]|88[1-9]|89[5-9])/;

export const INDONESIAN_TWO_DIGIT_MOBILE_PREFIXES = new Set([
  '81',
  '82',
  '83',
  '85',
  '87',
  '88',
  '89',
]);

export const MAX_INDONESIAN_LOCAL_PHONE_DIGITS = 15;
export const MIN_INDONESIAN_LOCAL_PHONE_DIGITS = 9;

export function hasFiveConsecutiveIdenticalDigits(digits: string): boolean {
  return /(\d)\1{4,}/.test(digits);
}

/**
 * Normalizes any stored or pasted Indonesian phone string into local digits starting with '8'.
 * Used for parsing existing values (e.g. "+62 812-3456-7890", "08123456789", "628123456789").
 */
export function parseStoredIndonesianPhoneToLocalDigits(value?: string | null): string {
  if (!value) return '';
  let digits = String(value).replace(/\D/g, '');
  if (!digits) return '';

  // Strip repeated country/trunk prefixes: +62 / 62 / 0
  let changed = true;
  while (changed && digits.length > 0) {
    changed = false;
    if (digits.startsWith('0')) {
      digits = digits.replace(/^0+/, '');
      changed = true;
    } else if (digits.startsWith('62') && digits.length > 2) {
      digits = digits.slice(2);
      changed = true;
    }
  }

  // Only keep digits starting from first '8'
  const eightIdx = digits.indexOf('8');
  if (eightIdx === -1) return '';
  digits = digits.slice(eightIdx);

  return digits.slice(0, MAX_INDONESIAN_LOCAL_PHONE_DIGITS);
}

/**
 * Formats local digits (starting with 8) as 8xx-xxxx-xxxx-xxxx
 * (first 3 digits, then hyphen-separated chunks of 4 digits).
 */
export function formatIndonesianPhoneLocal(localDigits: string): string {
  const digits = localDigits.replace(/\D/g, '').slice(0, MAX_INDONESIAN_LOCAL_PHONE_DIGITS);
  if (!digits) return '';

  const parts: string[] = [];
  parts.push(digits.slice(0, 3));
  for (let i = 3; i < digits.length; i += 4) {
    parts.push(digits.slice(i, i + 4));
  }
  return parts.join('-');
}

/**
 * Converts a local digit string or raw input to canonical stored format: "+62 8xx-xxxx-xxxx-xxxx" or "".
 */
export function toCanonicalIndonesianPhone(value?: string | null): string {
  const localDigits = parseStoredIndonesianPhoneToLocalDigits(value);
  if (!localDigits) return '';
  return `+62 ${formatIndonesianPhoneLocal(localDigits)}`;
}

/**
 * Strips leading +62 / 62 / 0 prefixes from placeholders so the input box does not duplicate "+62".
 */
export function formatIndonesianPhonePlaceholder(placeholder?: string): string {
  if (!placeholder) return '812-3456-7890';
  const trimmed = placeholder.trim();
  if (!trimmed) return '812-3456-7890';
  const stripped = trimmed
    .replace(/^(?:contoh\s*:\s*)/i, '')
    .replace(/^(?:\+?62\s*[-.\s]*|0+)/, '');
  return stripped || '812-3456-7890';
}

/**
 * Processes a live user edit or paste in the PhoneInput box (where +62 is static on the left).
 * Rules:
 * - Typing any non-8 character (including 0) when starting from empty is ignored.
 * - Pasting 08..., 628..., +62 8..., +6208... automatically normalizes to start with 8...
 * - Prevents deleting only the leading '8' while leaving trailing non-8 digits.
 * - Formats output as 8xx-xxxx-xxxx-xxxx.
 * - Detects and blocks 5+ consecutive identical digits (e.g. 88888, 11111, 00000).
 */
export function processIndonesianPhoneInputEdit(
  rawInput: string,
  prevLocalDigits: string = ''
): PhoneInputEditResult {
  const trimmed = rawInput.trim();
  const prevFormatted = formatIndonesianPhoneLocal(prevLocalDigits);

  if (!trimmed) {
    return {
      localDigits: '',
      formattedLocal: '',
      canonical: '',
    };
  }

  let workingRaw = trimmed;

  // Handle backspacing right after a hyphen separator: delete the digit before the hyphen too
  if (
    prevFormatted.length > 0 &&
    rawInput.length === prevFormatted.length - 1 &&
    prevFormatted.includes('-')
  ) {
    // Find first index where prevFormatted and rawInput differ
    let diffIdx = -1;
    for (let i = 0; i < rawInput.length; i++) {
      if (prevFormatted[i] !== rawInput[i]) {
        diffIdx = i;
        break;
      }
    }
    if (diffIdx === -1) diffIdx = rawInput.length;
    if (prevFormatted[diffIdx] === '-' && diffIdx > 0) {
      workingRaw = prevFormatted.slice(0, diffIdx - 1) + prevFormatted.slice(diffIdx + 1);
    }
  }

  const onlyDigits = workingRaw.replace(/\D/g, '');
  if (!onlyDigits) {
    return {
      localDigits: prevLocalDigits && rawInput.length > 0 ? prevLocalDigits : '',
      formattedLocal: formatIndonesianPhoneLocal(prevLocalDigits && rawInput.length > 0 ? prevLocalDigits : ''),
      canonical: toCanonicalIndonesianPhone(prevLocalDigits && rawInput.length > 0 ? prevLocalDigits : ''),
    };
  }

  let candidateDigits = onlyDigits;
  const looksLikePrefixedPaste =
    /^(?:\+?62|00?62|0)/.test(workingRaw) &&
    candidateDigits.length > 1 &&
    /^(?:62|0)+(?:8)/.test(candidateDigits);

  if (looksLikePrefixedPaste) {
    // Normalize pasted 08..., 628..., +62 08..., etc. -> 8...
    candidateDigits = parseStoredIndonesianPhoneToLocalDigits(workingRaw);
  } else if (!prevLocalDigits) {
    // Starting from empty: only allow starting with '8' (unless pasted 08/628 handled above)
    if (!candidateDigits.startsWith('8')) {
      return {
        localDigits: '',
        formattedLocal: '',
        canonical: '',
        blockedReason: candidateDigits.startsWith('0')
          ? 'Angka 0 di depan diabaikan karena +62 sudah tersedia, awali dengan angka 8'
          : 'Nomor telepon harus diawali dengan angka 8',
      };
    }
  } else {
    // Previously had digits starting with 8:
    // If user pasted something starting with 08 or 628 on top of or around previous digits, or deleted leading 8
    if (!candidateDigits.startsWith('8')) {
      // Check if user cleared everything except non-8 digits by deleting leading '8'
      // Keep previous valid digits instead of letting number start with non-8
      return {
        localDigits: prevLocalDigits,
        formattedLocal: formatIndonesianPhoneLocal(prevLocalDigits),
        canonical: toCanonicalIndonesianPhone(prevLocalDigits),
        blockedReason: 'Nomor telepon setelah +62 harus diawali dengan angka 8',
      };
    }
  }

  candidateDigits = candidateDigits.slice(0, MAX_INDONESIAN_LOCAL_PHONE_DIGITS);

  // Smart detector: block 5 or more consecutive identical digits (e.g. 88888, 11111, 00000)
  let blockedReason: string | undefined;
  if (hasFiveConsecutiveIdenticalDigits(candidateDigits)) {
    blockedReason = 'Detektor cerdas: tidak boleh mengandung 5 angka sama berurutan';
    if (
      prevLocalDigits &&
      !hasFiveConsecutiveIdenticalDigits(prevLocalDigits) &&
      candidateDigits.length === prevLocalDigits.length + 1
    ) {
      // Single keystroke caused the 5th consecutive identical digit -> block that keystroke
      candidateDigits = prevLocalDigits;
    } else {
      // Pasted string contained 5+ consecutive identical digits -> clamp consecutive identical runs to max 4 digits
      candidateDigits = candidateDigits.replace(/(\d)\1{4,}/g, '$1$1$1$1');
    }
  }

  const formattedLocal = formatIndonesianPhoneLocal(candidateDigits);
  const canonical = candidateDigits ? `+62 ${formattedLocal}` : '';

  return {
    localDigits: candidateDigits,
    formattedLocal,
    canonical,
    blockedReason,
  };
}

/**
 * Validates an Indonesian mobile phone number against normal Indonesian numbering rules
 * and smart anti-fake-pattern detection.
 */
export function validateIndonesianPhone(
  value?: string | null,
  options: { required?: boolean; allowPartialWhileTyping?: boolean } = {}
): PhoneValidationResult {
  const { required = false, allowPartialWhileTyping = false } = options;
  const raw = String(value ?? '').trim();

  if (!raw) {
    return required
      ? { valid: false, reason: 'Nomor telepon wajib diisi' }
      : { valid: true };
  }

  const localDigits = parseStoredIndonesianPhoneToLocalDigits(raw);
  if (!localDigits) {
    return {
      valid: false,
      reason: 'Nomor telepon setelah +62 harus diawali angka 8 (contoh: 812-3456-7890)',
    };
  }

  if (!localDigits.startsWith('8')) {
    return {
      valid: false,
      reason: 'Nomor telepon setelah +62 harus diawali angka 8',
    };
  }

  if (hasFiveConsecutiveIdenticalDigits(localDigits)) {
    return {
      valid: false,
      reason: 'Nomor telepon tidak valid: tidak boleh mengandung 5 angka sama berurutan',
    };
  }

  if (localDigits.length >= 2 && !INDONESIAN_TWO_DIGIT_MOBILE_PREFIXES.has(localDigits.slice(0, 2))) {
    return {
      valid: false,
      reason: `Kode awal 0${localDigits.slice(0, 2)} bukan prefix seluler Indonesia yang valid`,
    };
  }

  if (localDigits.length >= 3 && !INDONESIAN_MOBILE_PREFIX_REGEX.test(localDigits)) {
    return {
      valid: false,
      reason: `Prefix operator 0${localDigits.slice(0, 3)} tidak terdaftar di Indonesia`,
    };
  }

  if (!allowPartialWhileTyping) {
    if (localDigits.length < MIN_INDONESIAN_LOCAL_PHONE_DIGITS) {
      return {
        valid: false,
        reason: `Nomor telepon minimal ${MIN_INDONESIAN_LOCAL_PHONE_DIGITS} digit setelah +62`,
      };
    }
    if (localDigits.length > MAX_INDONESIAN_LOCAL_PHONE_DIGITS) {
      return {
        valid: false,
        reason: `Nomor telepon maksimal ${MAX_INDONESIAN_LOCAL_PHONE_DIGITS} digit setelah +62`,
      };
    }
  }

  return { valid: true };
}
