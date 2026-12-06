export const photoBucket = 'site-photos';
export const photoLimit = 3 * 1024 * 1024;
export const photoSlots = { home_hero: 'Beranda', how_it_works: 'Cara kerja' } as const;
export type PhotoSlot = keyof typeof photoSlots;

export function isPhotoSlot(value: string): value is PhotoSlot {
  return Object.hasOwn(photoSlots, value);
}

export const photoMimeTypes = { jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', webp: 'image/webp' } as const;

export async function photoFileType(file: Blob) {
  const bytes = new Uint8Array(await file.slice(0, 12).arrayBuffer());
  const read = (from: number, to: number) => String.fromCharCode(...bytes.slice(from, to));
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return 'jpg';
  if (bytes[0] === 0x89 && read(1, 4) === 'PNG' && bytes[4] === 13 && bytes[5] === 10 && bytes[6] === 26 && bytes[7] === 10) return 'png';
  if (read(0, 4) === 'RIFF' && read(8, 12) === 'WEBP') return 'webp';
  return null;
}
