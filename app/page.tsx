import Image from 'next/image';
import Form from 'next/form';
import Link from '@/app/loading-link';
import { Suspense } from 'react';
import { getActiveJobs, getCatalogFilters, getPublishedSitePhotos } from '@/lib/catalog';
import { initialSearch, jobFilters } from '@/lib/catalog-search';
import ceramicWorkshop from '../public/foto/belajar-keramik.webp';
import officeTeam from '../public/foto/tim-di-kantor.webp';
import JobList from './lowongan/job-list';
import { FilterSelect } from './catalog-controls';
import { LoadingIndicator } from './loading-indicator';
import SubmitButton from './submit-button';

export default function Home() {
  return <Suspense fallback={<div className="container home"><LoadingIndicator label="Memuat beranda SETARA…" cards /></div>}><HomeContent /></Suspense>;
}

async function HomeContent() {
  const [{ data: jobs }, options, photos] = await Promise.all([getActiveJobs(initialSearch, 3), getCatalogFilters('jobs'), getPublishedSitePhotos()]);
  const hero = photos.find((photo) => photo.placement === 'home_hero');
  const how = photos.find((photo) => photo.placement === 'how_it_works');

  return (
    <div className="container home">
      <section className="hero">
        <div className="hero-content">
          <h1>Temukan peluang kerja yang <em>setara.</em></h1>
          <p>Jelajahi lowongan inklusif untuk penyandang disabilitas dan temukan informasi aksesibilitas sebelum melamar.</p>
          <Form className="hero-search" action="/lowongan" aria-label="Cari lowongan">
            <label className="catalog-field">
              <span>Posisi atau perusahaan</span>
              <input type="search" name="q" maxLength={120} />
            </label>
            {!!options.lokasi?.length && <FilterSelect definition={jobFilters[0]} values={options.lokasi} />}
            <div className="hero-actions">
              <SubmitButton label={<>Cari lowongan <span aria-hidden="true">→</span></>} pendingLabel="Mencari lowongan…" />
              <a className="text-link" href="#cara-kerja">Cara kerja</a>
            </div>
          </Form>
        </div>
        <div className="hero-photo">
          <Image
            src={hero ? `/foto-situs/${hero.id}` : officeTeam}
            alt={hero?.alt_text ?? 'Empat rekan berdiskusi di kantor, salah satunya menggunakan kursi roda.'}
            fill
            unoptimized={Boolean(hero)}
            sizes="(max-width: 800px) calc(100vw - 64px), (max-width: 1200px) 46vw, 530px"
            loading="eager"
          />
        </div>
      </section>
      {!!jobs?.length && (
        <section className="home-jobs" aria-labelledby="lowongan-terbaru">
          <div className="section-heading">
            <h2 id="lowongan-terbaru">Lowongan terbaru</h2>
            <Link className="text-link" href="/lowongan">Lihat semua lowongan</Link>
          </div>
          <JobList jobs={jobs} />
        </section>
      )}
      <section className="how-it-works" id="cara-kerja" aria-labelledby="judul-cara-kerja">
        <div className="how-photo">
          <Image
            src={how ? `/foto-situs/${how.id}` : ceramicWorkshop}
            alt={how?.alt_text ?? 'Dua orang membentuk tanah liat di sebuah lokakarya.'}
            fill
            unoptimized={Boolean(how)}
            sizes="(max-width: 800px) calc(100vw - 32px), 360px"
          />
        </div>
        <div className="how-content">
          <h2 id="judul-cara-kerja">Cara kerja SETARA</h2>
          <ol className="steps">
            <li><h3>Cari posisi</h3><p>Mulai dari bidang pekerjaan atau lokasi yang kamu minati.</p></li>
            <li><h3>Baca detail</h3><p>Periksa syarat kerja dan dukungan aksesibilitas yang dicantumkan.</p></li>
            <li><h3>Buka situs sumber</h3><p>Ikuti petunjuk lamaran di pengumuman asli.</p></li>
          </ol>
        </div>
      </section>
    </div>
  );
}
