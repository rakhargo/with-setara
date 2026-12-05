import Image from 'next/image';
import Link from 'next/link';
import { getActiveJobs } from '@/lib/catalog';
import ceramicWorkshop from '../public/foto/belajar-keramik.webp';
import officeTeam from '../public/foto/tim-di-kantor.webp';
import JobList from './lowongan/job-list';

export default async function Home() {
  const { data: jobs } = await getActiveJobs(3);

  return (
    <div className="container home">
      <section className="hero">
        <div className="hero-content">
          <h1>Temukan peluang kerja yang <em>setara.</em></h1>
          <p>Jelajahi lowongan inklusif untuk penyandang disabilitas dan temukan informasi aksesibilitas sebelum melamar.</p>
          <div className="hero-actions">
            <Link className="button" href="/lowongan">Jelajahi lowongan <span aria-hidden="true">→</span></Link>
            <a className="text-link" href="#cara-kerja">Cara kerja</a>
          </div>
        </div>
        <div className="hero-photo">
          <Image
            src={officeTeam}
            alt="Empat rekan berdiskusi di kantor, salah satunya menggunakan kursi roda."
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
            src={ceramicWorkshop}
            alt="Dua orang membentuk tanah liat di sebuah lokakarya."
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
