import Link from '@/app/loading-link';
import { formatDeadline, type getActiveJobs } from '@/lib/catalog';
import { CatalogIcon, CompanyMark } from '../catalog-visuals';

type Jobs = NonNullable<Awaited<ReturnType<typeof getActiveJobs>>['data']>;

export default function JobList({ jobs }: { jobs: Jobs }) {
  return (
    <ul className="catalog-grid">
      {jobs.map((job) => (
        <li className="catalog-card directory-card job-card" key={job.slug}>
          <div className="directory-card-company">
            <CompanyMark name={job.company_name} />
            <Link className="directory-company-link" href={`/perusahaan/${job.company_slug}`}>{job.company_name}</Link>
          </div>
          <h3><Link className="directory-title-link" href={`/lowongan/${job.slug}`}>{job.title}</Link></h3>
          {job.location && <p className="directory-meta"><CatalogIcon name="place" />{job.location}</p>}
          {(job.work_type || job.category) && (
            <div className="catalog-tags">
              {job.work_type && <span className="catalog-tag"><CatalogIcon name="work" />{job.work_type}</span>}
              {job.category && <span className="catalog-tag catalog-tag-neutral">{job.category}</span>}
            </div>
          )}
          <div className="directory-card-footer">
            {job.closes_at && <p className="directory-meta"><CatalogIcon name="calendar" /><span>Tenggat <time dateTime={job.closes_at}>{formatDeadline(job.closes_at)}</time></span></p>}
            <span className="directory-card-arrow"><CatalogIcon name="arrow" /></span>
          </div>
        </li>
      ))}
    </ul>
  );
}
