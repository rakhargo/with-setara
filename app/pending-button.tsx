import type { ReactNode } from 'react';
import { Spinner } from './loading-indicator';

export type PendingButtonProps = {
  label: ReactNode;
  pendingLabel: string;
  outline?: boolean;
  disabled?: boolean;
  type?: 'button' | 'submit';
  onClick?: () => void;
};

export default function PendingButton({
  label, pendingLabel, pending, outline = false, disabled, type = 'submit', onClick,
}: PendingButtonProps & { pending: boolean }) {
  return (
    <>
      <button className={outline ? 'button button-outline' : 'button'} type={type} disabled={pending || disabled} onClick={onClick}>
        {pending ? <><Spinner />{pendingLabel}</> : label}
      </button>
      <span className="visually-hidden" role="status">{pending ? pendingLabel : ''}</span>
    </>
  );
}
