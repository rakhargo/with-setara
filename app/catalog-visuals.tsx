const icons = {
  arrow: 'M5 12h14m-6-6 6 6-6 6',
  external: 'M7 17 17 7M7 7h10v10',
  back: 'M19 12H5m6 6-6-6 6-6',
  place: 'M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 0 1 16 0Zm-5 0a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z',
  work: 'M3 7h18v13H3zM8 7V4h8v3M3 12h18m-11 0v2h4v-2',
  calendar: 'M4 6h16v15H4zM8 3v6m8-6v6M4 11h16',
  access: 'M12 3a1 1 0 1 1 0 2 1 1 0 1 1 0-2ZM4 8l8 2 8-2m-8 2v5m0 0-4 6m4-6 4 6',
  check: 'm5 12 4 4L19 6',
  document: 'M6 3h8l4 4v14H6zM14 3v5h4M9 12h6m-6 4h6',
} as const;

export function CatalogIcon({ name }: { name: keyof typeof icons }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="catalog-icon" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round">
      <path d={icons[name]} />
    </svg>
  );
}

export function CompanyMark({ name }: { name: string | null }) {
  const parts = name?.trim().split(/\s+/).filter((word) => !/^(pt\.?|cv\.?|tbk\.?)$/i.test(word)) ?? [];
  const initials = parts.slice(0, 2).map((word) => Array.from(word)[0]).join('').toLocaleUpperCase('id-ID');
  return <span className="company-mark" aria-hidden="true">{initials || <CatalogIcon name="work" />}</span>;
}
