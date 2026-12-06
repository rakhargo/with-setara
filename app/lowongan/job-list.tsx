import Link from '@/app/loading-link';
import { formatDeadline, type getActiveJobs } from '@/lib/catalog';

type Jobs = NonNullable<Awaited<ReturnType<typeof getActiveJobs>>['data']>;

export default function JobList({ jobs }: { jobs: Jobs }) {
  return (
    <ul className="catalog-grid">
      {jobs.map((job) => (
        <li className="catalog-card" key={job.slug}>
          <p className="catalog-company"><Link href={`/perusahaan/${job.company_slug}`}>{job.company_name}</Link></p>
          <h3><Link href={`/lowongan/${job.slug}`}>{job.title}</Link></h3>
          {(job.location || job.work_type) && <p>{[job.location, job.work_type].filter(Boolean).join(' · ')}</p>}
          {job.closes_at && <p>Batas lamaran <time dateTime={job.closes_at}>{formatDeadline(job.closes_at)}</time></p>}
        </li>
      ))}
    </ul>
  );
}
