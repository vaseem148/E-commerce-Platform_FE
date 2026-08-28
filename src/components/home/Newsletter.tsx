import { useEffect, useRef, useState, type FormEvent } from 'react';
import toast from 'react-hot-toast';
import { CheckCircle2, Mail, Send } from 'lucide-react';
import { Button, Input } from '@/components/ui';
import { APP_NAME } from '@/lib/constants';
import { Reveal } from './motion';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[A-Za-z]{2,}$/;

type Status = 'idle' | 'pending' | 'done';

/** Email capture band with inline validation and a success confirmation. */
export function Newsletter() {
  const [email, setEmail] = useState('');
  const [error, setError] = useState<string | undefined>(undefined);
  const [status, setStatus] = useState<Status>('idle');
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    };
  }, []);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (status === 'pending') return;

    const value = email.trim();

    if (!value) {
      setError('Enter your email address to subscribe.');
      return;
    }
    if (!EMAIL_PATTERN.test(value)) {
      setError('That does not look like a valid email address.');
      return;
    }

    setError(undefined);
    setStatus('pending');

    timerRef.current = window.setTimeout(() => {
      timerRef.current = null;
      setStatus('done');
      setEmail('');
      toast.success('You are on the list. Look out for the weekly edit on Monday.');
    }, 550);
  };

  return (
    <section aria-labelledby="newsletter-heading" className="container-page pb-20 md:pb-28">
      <Reveal>
        <div className="relative overflow-hidden rounded-3xl border border-border bg-surface px-6 py-12 shadow-soft sm:px-10 md:py-14">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-56 bg-grid-fade"
          />

          <div className="relative mx-auto max-w-2xl text-center">
            <span
              aria-hidden="true"
              className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-brand/10 text-brand"
            >
              <Mail className="h-7 w-7" />
            </span>

            <h2
              id="newsletter-heading"
              className="text-balance font-display text-2xl font-bold tracking-tight text-text sm:text-3xl"
            >
              One email a week. No filler.
            </h2>

            <p className="mx-auto mt-3 max-w-xl text-pretty text-sm leading-relaxed text-muted sm:text-base">
              New arrivals, restock alerts and the occasional very good price, sent every Monday
              morning by the {APP_NAME} buying team. Unsubscribe in one click.
            </p>

            {status === 'done' ? (
              <div
                role="status"
                className="mx-auto mt-8 flex max-w-md items-center justify-center gap-3 rounded-2xl border border-success/25 bg-success/8 px-5 py-4 text-sm font-medium text-success"
              >
                <CheckCircle2 aria-hidden="true" className="h-5 w-5 shrink-0" />
                Subscribed. Your first edit arrives on Monday.
              </div>
            ) : (
              <form
                noValidate
                onSubmit={handleSubmit}
                className="mx-auto mt-8 flex max-w-md flex-col items-start gap-3 text-left sm:flex-row"
              >
                <div className="w-full flex-1">
                  <Input
                    type="email"
                    name="email"
                    autoComplete="email"
                    inputMode="email"
                    placeholder="you@example.com"
                    aria-label="Email address"
                    value={email}
                    error={error}
                    onChange={(event) => {
                      setEmail(event.target.value);
                      if (error) setError(undefined);
                    }}
                  />
                </div>

                <Button
                  type="submit"
                  loading={status === 'pending'}
                  className="w-full sm:w-auto"
                  rightIcon={<Send className="h-4 w-4" />}
                >
                  Subscribe
                </Button>
              </form>
            )}

            <p className="mt-4 text-xs text-muted">
              We never share your address. Read our privacy promise in the footer.
            </p>
          </div>
        </div>
      </Reveal>
    </section>
  );
}

export default Newsletter;
