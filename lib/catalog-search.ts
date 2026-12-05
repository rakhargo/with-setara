export const pageSize = 12;

export const jobFilters = [
  { name: 'lokasi', label: 'Lokasi' },
  { name: 'kategori', label: 'Kategori' },
  { name: 'jenis', label: 'Jenis kerja' },
  { name: 'akses', label: 'Fasilitas aksesibilitas' },
  { name: 'disabilitas', label: 'Jenis disabilitas' },
] as const;

export const companyFilters = [
  { name: 'sektor', label: 'Sektor' },
  { name: 'lokasi', label: 'Lokasi' },
] as const;

export type FilterName = (typeof jobFilters | typeof companyFilters)[number]['name'];
export type FilterDefinition = { name: FilterName; label: string };
export type FilterOptions = Partial<Record<FilterName, string[]>>;
export type Search = { q: string; page: number } & Partial<Record<FilterName, string>>;
type SearchParams = Record<string, string | string[] | undefined>;

export const initialSearch: Search = { q: '', page: 1 };

export function readSearch(params: SearchParams, filters: readonly FilterDefinition[] = []): Search {
  function read(name: string) {
    const value = params[name];
    return (Array.isArray(value) ? value[0] : value)?.trim() ?? '';
  }

  const rawPage = read('page');
  const page = /^\d+$/.test(rawPage) ? Number(rawPage) : 1;
  const search: Search = {
    q: read('q').slice(0, 120),
    page: Number.isSafeInteger(page) && page > 0 && page * pageSize <= 2_147_483_647 ? page : 1,
  };
  for (const { name } of filters) {
    const value = read(name);
    if (value) search[name] = value;
  }
  return search;
}

export function searchHref(path: string, { page: _page, ...search }: Search, page = 1) {
  const params = new URLSearchParams();
  for (const [name, value] of Object.entries(search)) {
    if (value) params.set(name, value);
  }
  if (page > 1) params.set('page', String(page));
  return params.size ? `${path}?${params}` : path;
}
