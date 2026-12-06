export const jobFields = [
  'title', 'company_id', 'location', 'category', 'work_type', 'description', 'requirements', 'salary',
  'accessibility_features', 'disability_types', 'source_name', 'source_url', 'closes_at', 'source_reviewed',
] as const;

export type JobValues = Record<(typeof jobFields)[number], string>;

export function slugify(value: string) {
  return value.normalize('NFKD').replace(/\p{Mark}/gu, '').toLowerCase()
    .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 80).replace(/-+$/g, '')
    || crypto.randomUUID().slice(0, 8);
}

export function httpsUrl(value: string) {
  if (!URL.canParse(value)) return null;
  const url = new URL(value);
  return url.protocol === 'https:' && !url.username && !url.password ? url.href : null;
}

export function jobSourceKey(url: string) {
  const { origin, pathname, search } = new URL(url);
  return origin + pathname.replace(/\/+$/, '') + search;
}

function deadlineFromWib(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(value)) return null;
  const timestamp = Date.parse(`${value}:00+07:00`);
  if (!Number.isFinite(timestamp) || new Date(timestamp + 7 * 60 * 60 * 1000).toISOString().slice(0, 16) !== value) return null;
  return new Date(timestamp).toISOString();
}

function entries(value: string) {
  return value ? [...new Set(value.split(/\r?\n/).map((item) => item.trim()).filter(Boolean))] : null;
}

export function jobDraft(values: JobValues) {
  if (!values.title || !values.company_id || !values.source_name) {
    return { error: 'Isi posisi, perusahaan, dan nama sumber lowongan.' } as const;
  }
  const sourceUrl = httpsUrl(values.source_url);
  if (!sourceUrl || sourceUrl.length > 2000) {
    return { error: 'Masukkan tautan pengumuman posisi yang dimulai dengan https:// dan maksimal 2.000 karakter.' } as const;
  }
  const deadline = values.closes_at ? deadlineFromWib(values.closes_at) : null;
  if (values.closes_at && !deadline) return { error: 'Isi tanggal dan jam batas lamaran yang valid.' } as const;
  return { job: {
    company_id: values.company_id,
    title: values.title,
    location: values.location || null,
    category: values.category || null,
    work_type: values.work_type || null,
    description: values.description || null,
    requirements: values.requirements || null,
    salary: values.salary || null,
    accessibility_features: entries(values.accessibility_features),
    disability_types: entries(values.disability_types),
    source_name: values.source_name,
    source_url: sourceUrl,
    closes_at: deadline,
  } } as const;
}

export function draftSlug(title: string) {
  return `${slugify(title)}-${crypto.randomUUID().slice(0, 8)}`;
}
