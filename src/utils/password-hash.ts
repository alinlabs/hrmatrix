function fallbackHash(input: string): string {
  let h1 = 0x811c9dc5;
  let h2 = 0x9e3779b9;
  for (let i = 0; i < input.length; i++) {
    const ch = input.charCodeAt(i);
    h1 ^= ch;
    h1 = Math.imul(h1, 0x01000193);
    h2 ^= ch + (i << 1);
    h2 = Math.imul(h2, 0x85ebca6b);
  }
  return `fb:${(h1 >>> 0).toString(16).padStart(8, '0')}${(h2 >>> 0).toString(16).padStart(8, '0')}`;
}

export async function hashPassword(password: string): Promise<string> {
  const normalized = password;
  if (typeof crypto !== 'undefined' && crypto.subtle && typeof TextEncoder !== 'undefined') {
    try {
      const data = new TextEncoder().encode(`hrmatrix::${normalized}`);
      const digest = await crypto.subtle.digest('SHA-256', data);
      const bytes = Array.from(new Uint8Array(digest));
      return `sha256:${bytes.map((b) => b.toString(16).padStart(2, '0')).join('')}`;
    } catch {
      return fallbackHash(`hrmatrix::${normalized}`);
    }
  }
  return fallbackHash(`hrmatrix::${normalized}`);
}

export async function verifyPassword(password: string, storedHash?: string): Promise<boolean> {
  if (!storedHash) return true;
  if (storedHash.startsWith('sha256:') || storedHash.startsWith('fb:')) {
    const computed = await hashPassword(password);
    return computed === storedHash;
  }
  return password === storedHash;
}
