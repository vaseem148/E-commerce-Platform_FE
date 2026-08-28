import { Headphones, RotateCcw, ShieldCheck, Truck, type LucideIcon } from 'lucide-react';
import { Card } from '@/components/ui';
import { formatPrice } from '@/lib/format';
import { APP_NAME, FREE_SHIPPING_THRESHOLD, SUPPORT_PHONE } from '@/lib/constants';
import { Reveal } from './motion';

interface ValueProp {
  icon: LucideIcon;
  title: string;
  detail: string;
}

const VALUE_PROPS: ValueProp[] = [
  {
    icon: Truck,
    title: 'Free shipping',
    detail: `On every order over ${formatPrice(FREE_SHIPPING_THRESHOLD)}. Two-day delivery to most pincodes, tracked end to end.`,
  },
  {
    icon: RotateCcw,
    title: '7-day returns',
    detail: 'Changed your mind? Start a return from your order page and we collect it from your door.',
  },
  {
    icon: ShieldCheck,
    title: 'Secure payments',
    detail: 'UPI, cards, net banking and cash on delivery, all handled over an encrypted connection.',
  },
  {
    icon: Headphones,
    title: '24x7 support',
    detail: `Real people on ${SUPPORT_PHONE}, every day of the year, including the ones with fireworks.`,
  },
];

/** Four reasons to buy here rather than anywhere else. */
export function ValueProps() {
  return (
    <section aria-labelledby="value-props-heading" className="container-page pb-16 md:pb-24">
      <h2 id="value-props-heading" className="sr-only">
        Why shop with {APP_NAME}
      </h2>

      <ul className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {VALUE_PROPS.map((prop, index) => {
          const Icon = prop.icon;
          return (
            <li key={prop.title} className="h-full">
              <Reveal delay={index * 0.05} className="h-full">
                <Card hover className="flex h-full flex-col p-6">
                  <span
                    aria-hidden="true"
                    className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-brand/10 text-brand"
                  >
                    <Icon className="h-6 w-6" />
                  </span>
                  <h3 className="font-display text-base font-bold tracking-tight text-text">
                    {prop.title}
                  </h3>
                  <p className="mt-2 text-pretty text-sm leading-relaxed text-muted">
                    {prop.detail}
                  </p>
                </Card>
              </Reveal>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

export default ValueProps;
