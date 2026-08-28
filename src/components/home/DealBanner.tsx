import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Flame } from 'lucide-react';
import { Button } from '@/components/ui';
import { formatPrice } from '@/lib/format';
import { FREE_SHIPPING_THRESHOLD } from '@/lib/constants';
import { Reveal } from './motion';

interface TimeLeft {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

/** Sunday 23:59:59 of the current week, rolling forward once it passes. */
function endOfWeek(from: Date): Date {
  const end = new Date(from);
  end.setDate(end.getDate() + ((7 - end.getDay()) % 7));
  end.setHours(23, 59, 59, 999);
  if (end.getTime() <= from.getTime()) end.setDate(end.getDate() + 7);
  return end;
}

function timeLeft(): TimeLeft {
  const now = new Date();
  const seconds = Math.max(0, Math.floor((endOfWeek(now).getTime() - now.getTime()) / 1000));
  return {
    days: Math.floor(seconds / 86_400),
    hours: Math.floor((seconds % 86_400) / 3_600),
    minutes: Math.floor((seconds % 3_600) / 60),
    seconds: seconds % 60,
  };
}

function pad(value: number): string {
  return String(value).padStart(2, '0');
}

function CountdownTile({ value, label }: { value: string; label: string }) {
  return (
    <div className="min-w-[3.75rem] rounded-2xl bg-white/12 px-3 py-2.5 text-center ring-1 ring-inset ring-white/25 backdrop-blur-sm sm:min-w-[4.25rem]">
      <span className="block font-display text-2xl font-bold tabular-nums leading-none text-white sm:text-3xl">
        {value}
      </span>
      <span className="mt-1.5 block text-[0.625rem] font-semibold uppercase tracking-[0.14em] text-white/70">
        {label}
      </span>
    </div>
  );
}

/** Gradient promo panel with a live countdown to the end of the week. */
export function DealBanner() {
  const [remaining, setRemaining] = useState<TimeLeft>(() => timeLeft());

  useEffect(() => {
    const id = window.setInterval(() => setRemaining(timeLeft()), 1000);
    return () => window.clearInterval(id);
  }, []);

  const spoken =
    `${remaining.days} days, ${remaining.hours} hours and ${remaining.minutes} minutes left ` +
    'in this week of deals';

  return (
    <section aria-label="Deal of the week" className="container-page pb-16 md:pb-24">
      <Reveal>
        <div className="relative isolate overflow-hidden rounded-3xl bg-brand-gradient px-6 py-10 shadow-lift sm:px-10 sm:py-12">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-24 -top-28 h-72 w-72 rounded-full bg-white/10 blur-3xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-32 -left-20 h-72 w-72 rounded-full bg-white/10 blur-3xl"
          />

          <div className="relative grid gap-9 lg:grid-cols-[1.15fr_1fr] lg:items-center lg:gap-12">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-[0.6875rem] font-bold uppercase tracking-[0.14em] text-white ring-1 ring-inset ring-white/25">
                <Flame aria-hidden="true" className="h-3.5 w-3.5" />
                Week-long drop
              </span>

              <h2 className="mt-4 text-balance font-display text-3xl font-extrabold leading-tight tracking-tight text-white sm:text-4xl">
                Up to 40% off end-of-season picks
              </h2>

              <p className="mt-3 max-w-lg text-pretty text-sm leading-relaxed text-white/85 sm:text-base">
                Hundreds of reduced lines across every department, refreshed every Monday morning.
                Free delivery still applies over {formatPrice(FREE_SHIPPING_THRESHOLD)}.
              </p>
            </div>

            <div className="flex flex-col items-start gap-6 lg:items-end">
              <div
                role="timer"
                aria-live="off"
                aria-label={spoken}
                className="flex flex-wrap gap-2.5 sm:gap-3"
              >
                <CountdownTile value={pad(remaining.days)} label="Days" />
                <CountdownTile value={pad(remaining.hours)} label="Hrs" />
                <CountdownTile value={pad(remaining.minutes)} label="Min" />
                <CountdownTile value={pad(remaining.seconds)} label="Sec" />
              </div>

              <Link to="/shop?on_sale=true" className="rounded-xl focus-visible:outline-none">
                <Button
                  variant="secondary"
                  size="lg"
                  className="border-transparent bg-surface text-text hover:bg-surface hover:brightness-95"
                  rightIcon={<ArrowRight className="h-4 w-4" />}
                >
                  Shop the sale
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </Reveal>
    </section>
  );
}

export default DealBanner;
