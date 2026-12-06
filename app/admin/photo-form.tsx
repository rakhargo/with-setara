'use client';

import { useActionState } from 'react';
import { photoLimit, photoSlots } from '@/lib/site-photos';
import PendingButton from '../pending-button';
import { uploadPhoto } from './photo-actions';

export default function PhotoForm() {
  const [state, action, pending] = useActionState(uploadPhoto, {});
  return (
    <form className="admin-editor admin-form" action={action} onSubmit={(event) => {
      const input = event.currentTarget.elements.namedItem('photo');
      if (!(input instanceof HTMLInputElement)) return;
      input.setCustomValidity(input.files?.[0] && input.files[0].size > photoLimit ? 'Pilih foto maksimal 3 MiB.' : '');
      if (!input.reportValidity()) event.preventDefault();
    }}>
      <label className="admin-field">
        <span>Foto baru</span>
        <input name="photo" type="file" accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp" required aria-describedby="photo-help"
          onChange={(event) => event.currentTarget.setCustomValidity('')} />
      </label>
      <p id="photo-help">JPG, PNG, atau WebP, maksimal 3 MiB.</p>
      <label className="admin-field">
        <span>Deskripsi foto untuk pembaca layar</span>
        <input name="alt" required maxLength={180} />
      </label>
      <label className="admin-field">
        <span>Area penayangan</span>
        <select name="placement" required>
          {Object.entries(photoSlots).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
        </select>
      </label>
      {state.error && <p role="alert">{state.error}</p>}
      <p role="status">{state.success}</p>
      <div><PendingButton pending={pending} pendingLabel="Mengunggah foto…" label="Unggah sebagai draf" /></div>
    </form>
  );
}
