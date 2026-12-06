'use client';

import { useFormStatus } from 'react-dom';
import PendingButton, { type PendingButtonProps } from './pending-button';

export default function SubmitButton(props: PendingButtonProps) {
  const { pending } = useFormStatus();
  return <PendingButton {...props} pending={pending} />;
}
