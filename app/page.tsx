import Link from 'next/link';

export default function Home() {
  return (
    <div className="container home">
      <section className="hero">
        <div className="hero-content">
          <h1>Temukan kesempatan kerja yang setara.</h1>
          <p>Cari lowongan inklusif, kenali dukungan aksesibilitasnya, dan lamar lewat situs sumber.</p>
          <Link className="button" href="/lowongan">Jelajahi lowongan</Link>
        </div>
      </section>
      <section className="how-it-works" aria-labelledby="cara-kerja">
        <h2 id="cara-kerja">Cara Kerja</h2>
        <ol className="steps">
          <li><h3>Cari posisi</h3><p>Mulai dari bidang pekerjaan atau lokasi yang kamu minati.</p></li>
          <li><h3>Baca detail</h3><p>Periksa syarat kerja dan informasi aksesibilitas yang tersedia.</p></li>
          <li><h3>Buka situs sumber</h3><p>Ikuti petunjuk lamaran di pengumuman asli.</p></li>
        </ol>
      </section>
    </div>
  );
}
