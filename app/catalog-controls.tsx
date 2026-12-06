import Form from 'next/form';
import { type FilterDefinition, type FilterOptions, pageSize, type Search, searchHref } from '@/lib/catalog-search';
import Link from './loading-link';
import SubmitButton from './submit-button';

export function FilterSelect({ definition, values, selected = '' }: {
  definition: FilterDefinition;
  values: string[];
  selected?: string;
}) {
  const options = selected && !values.includes(selected) ? [selected, ...values] : values;
  const id = `catalog-filter-${definition.name}`;

  return (
    <div className="catalog-field">
      <label htmlFor={id}>{definition.label}</label>
      <select id={id} name={definition.name} defaultValue={selected}>
        <option value="">Semua {definition.label.toLowerCase()}</option>
        {options.map((value) => <option value={value} key={value}>{value}</option>)}
      </select>
    </div>
  );
}

export function CatalogSearchForm({ path, keywordLabel, search, filters, options }: {
  path: string;
  keywordLabel: string;
  search: Search;
  filters: readonly FilterDefinition[];
  options: FilterOptions;
}) {
  const visibleFilters = filters.filter(({ name }) => options[name]?.length || search[name]);
  const hasCriteria = search.q || filters.some(({ name }) => Boolean(search[name]));

  return (
    <Form className="catalog-form catalog-card" action={path} aria-label="Pencarian katalog">
      <label className="catalog-field">
        <span>{keywordLabel}</span>
        <input type="search" name="q" defaultValue={search.q} maxLength={120} />
      </label>
      {!!visibleFilters.length && (
        <div className="catalog-filters">
          {visibleFilters.map((definition) => (
            <FilterSelect key={definition.name} definition={definition} values={options[definition.name] ?? []} selected={search[definition.name]} />
          ))}
        </div>
      )}
      <div className="catalog-form-actions">
        <SubmitButton label="Cari" pendingLabel={path === '/lowongan' ? 'Mencari lowongan…' : 'Mencari perusahaan…'} />
        {hasCriteria && <Link className="text-link" href={path}>Reset pencarian</Link>}
      </div>
    </Form>
  );
}

export function CatalogPagination({ path, search, count }: { path: string; search: Search; count: number }) {
  const pages = Math.ceil(count / pageSize);
  if (pages < 2) return null;

  return (
    <nav className="catalog-pagination" aria-label="Halaman hasil">
      {search.page > 1 && <Link className="text-link" href={searchHref(path, search, search.page - 1)} rel="prev">Sebelumnya</Link>}
      <span aria-current="page">Halaman {search.page} dari {pages}</span>
      {search.page < pages && <Link className="text-link" href={searchHref(path, search, search.page + 1)} rel="next">Berikutnya</Link>}
    </nav>
  );
}
