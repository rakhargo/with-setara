export const returnCookie = 'setara-return-to';

export function accountDestination(value: unknown) {
  if (typeof value !== 'string') return null;
  return value === '/tersimpan' || value === '/berkas-lamaran' || /^\/lowongan\/[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value)
    ? value
    : null;
}

export function signInHref(destination: string) {
  return `/masuk?next=${encodeURIComponent(destination)}`;
}

export const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
