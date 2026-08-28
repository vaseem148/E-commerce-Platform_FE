import { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import { Input, type InputProps } from '@/components/ui';

export interface PasswordInputProps extends Omit<InputProps, 'type' | 'rightIcon'> {
  /** Label announced on the reveal toggle, for pages with several fields. */
  toggleLabel?: string;
}

/** Password field with an accessible show/hide toggle. */
export function PasswordInput({ toggleLabel = 'password', ...props }: PasswordInputProps) {
  const [visible, setVisible] = useState(false);

  return (
    <Input
      {...props}
      type={visible ? 'text' : 'password'}
      rightIcon={
        <button
          type="button"
          onClick={() => setVisible((current) => !current)}
          aria-label={`${visible ? 'Hide' : 'Show'} ${toggleLabel}`}
          aria-pressed={visible}
          className="rounded-md p-1 text-muted transition-colors hover:text-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-bg"
        >
          {visible ? <EyeOff aria-hidden="true" /> : <Eye aria-hidden="true" />}
        </button>
      }
    />
  );
}

export default PasswordInput;
