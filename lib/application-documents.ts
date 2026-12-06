export const documentBucket = 'application-documents';
export const documentLimit = 6 * 1024 * 1024;
export const pdfType = 'application/pdf';

export async function hasPdfHeader(file: Blob) {
  return await file.slice(0, 5).text() === '%PDF-';
}
