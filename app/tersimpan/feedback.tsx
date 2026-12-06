export default function SavedFeedback({ status }: { status: unknown }) {
  return (
    <>
      {status === 'disimpan' && <p className="account-success" role="status">Lowongan disimpan.</p>}
      {status === 'dihapus' && <p className="account-success" role="status">Simpanan dihapus.</p>}
      {status === 'gagal' && <p role="alert">Simpanan gagal diperbarui. Coba lagi.</p>}
    </>
  );
}
