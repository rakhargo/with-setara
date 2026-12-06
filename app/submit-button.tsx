'use client';

import { useFormStatus } from 'react-dom';

export default function SubmitButton({ label, outline = false }: { label: string; outline?: boolean }) {
  const { pending } = useFormStatus();
  return <button className={outline ? 'button button-outline' : 'button'} type="submit" disabled={pending}>{pending ? 'Sedang diproses…' : label}</button>;
}
