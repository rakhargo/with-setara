export const csvLimit = 200 * 1024;
export const csvRowLimit = 100;

export const requiredColumns = ['posisi', 'perusahaan', 'nama_sumber', 'url_sumber'] as const;
export const csvFields = {
  posisi: 'title',
  perusahaan: 'company_id',
  lokasi: 'location',
  kategori: 'category',
  jenis_kerja: 'work_type',
  deskripsi: 'description',
  persyaratan: 'requirements',
  gaji: 'salary',
  fasilitas_aksesibilitas: 'accessibility_features',
  jenis_disabilitas: 'disability_types',
  nama_sumber: 'source_name',
  url_sumber: 'source_url',
  tenggat_wib: 'closes_at',
} as const;

export type CsvColumn = keyof typeof csvFields;
export type CsvRecord = { line: number; cells: string[] };

export function readCsv(text: string): CsvRecord[] {
  const input = text.replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n');
  const records: CsvRecord[] = [];
  let line = 1;
  let recordLine = 1;
  let cells: string[] = [];
  let value = '';
  let state: 'field' | 'quoted' | 'closed' = 'field';

  for (let i = 0; i <= input.length; i++) {
    const char = input[i] ?? '\n';
    if (state === 'quoted') {
      if (i === input.length) throw new Error(`Baris ${recordLine} memiliki tanda kutip yang belum ditutup.`);
      if (char === '"' && input[i + 1] === '"') {
        value += '"';
        i++;
      } else if (char === '"') state = 'closed';
      else {
        value += char;
        if (char === '\n') line++;
      }
    } else if (char === ',' || char === '\n') {
      cells.push(value.trim());
      value = '';
      state = 'field';
      if (char === '\n') {
        if (cells.some(Boolean)) records.push({ line: recordLine, cells });
        cells = [];
        recordLine = ++line;
        if (records.length > csvRowLimit + 1) throw new Error(`Satu file dapat memuat maksimal ${csvRowLimit} lowongan.`);
      }
    } else if (char === '"' && !value && state === 'field') {
      state = 'quoted';
    } else {
      if (char === '"' || state === 'closed') throw new Error(`Periksa penulisan tanda kutip pada baris ${line}.`);
      value += char;
    }
  }
  return records;
}
