import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import {
  Facebook,
  Instagram,
  Twitter,
  Youtube,
  Mail,
  Phone,
  ShieldCheck,
  Truck,
  RotateCcw,
  CreditCard,
  Send,
} from 'lucide-react';
import { Button, Input } from '@/components/ui';
import { useCategories } from '@/hooks/useProducts';
import { APP_NAME, APP_TAGLINE, SUPPORT_EMAIL, SUPPORT_PHONE } from '@/lib/constants';

const SHOP_LINKS = [
  { to: '/shop?sort=newest', label: 'New arrivals' },
  { to: '/shop?featured=true', label: 'Featured' },
  { to: '/shop?on_sale=true', label: 'Deals and offers' },
  { to: '/shop?sort=rating', label: 'Top rated' },
];

const ACCOUNT_LINKS = [
  { to: '/account', label: 'My account' },
  { to: '/orders', label: 'Order history' },
  { to: '/wishlist', label: 'Wishlist' },
  { to: '/cart', label: 'Shopping cart' },
];

const COMPANY_LINKS = [
  { to: '/shop', label: 'About Nexa' },
  { to: '/shop', label: 'Careers' },
  { to: '/shop', label: 'Press' },
  { to: '/shop', label: 'Sustainability' },
];

const SOCIALS = [
  { label: 'Instagram', icon: Instagram },
  { label: 'Twitter', icon: Twitter },
  { label: 'Facebook', icon: Facebook },
  { label: 'YouTube', icon: Youtube },
];

const TRUST = [
  { icon: Truck, title: 'Free delivery', copy: 'On orders above Rs. 999' },
  { icon: RotateCcw, title: '7-day returns', copy: 'No-questions-asked' },
  { icon: ShieldCheck, title: 'Secure payments', copy: '256-bit encryption' },
  { icon: CreditCard, title: 'Flexible payment', copy: 'UPI, cards, COD' },
];

function LinkColumn({
  title,
  links,
}: {
  title: string;
  links: { to: string; label: string }[];
}) {
  return (
    <div>
      <h3 className="mb-3 text-sm font-semibold text-text">{title}</h3>
      <ul className="space-y-2">
        {links.map((link) => (
          <li key={`${link.to}-${link.label}`}>
            <Link
              to={link.to}
              className="rounded text-sm text-muted transition-colors hover:text-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-bg"
            >
              {link.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function Footer() {
  const { data: categories } = useCategories();
  const [email, setEmail] = useState('');

  const categoryLinks = (categories ?? []).slice(0, 4).map((category) => ({
    to: `/shop/${category.slug}`,
    label: category.name,
  }));

  const handleSubscribe = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const value = email.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value)) {
      toast.error('Enter a valid email address.');
      return;
    }
    setEmail('');
    toast.success('You are on the list. Watch your inbox for early drops.');
  };

  return (
    <footer className="mt-auto border-t border-border bg-surface">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 gap-6 border-b border-border py-8 lg:grid-cols-4">
          {TRUST.map(({ icon: Icon, title, copy }) => (
            <div key={title} className="flex items-center gap-3">
              <span
                aria-hidden="true"
                className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-brand/10 text-brand"
              >
                <Icon className="h-5 w-5" />
              </span>
              <span className="min-w-0">
                <span className="block truncate text-sm font-semibold text-text">{title}</span>
                <span className="block truncate text-xs text-muted">{copy}</span>
              </span>
            </div>
          ))}
        </div>

        <div className="grid gap-10 py-12 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <Link
              to="/"
              className="inline-flex items-center gap-2.5 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
              aria-label={`${APP_NAME} home`}
            >
              <span
                aria-hidden="true"
                className="grid h-9 w-9 place-items-center rounded-xl bg-brand-gradient font-display text-lg font-extrabold text-white"
              >
                N
              </span>
              <span className="font-display text-xl font-extrabold tracking-tight text-text">
                NEXA
              </span>
            </Link>

            <p className="mt-4 max-w-sm text-pretty text-sm leading-relaxed text-muted">
              {APP_TAGLINE} Thoughtfully curated products, honest pricing and delivery you can
              plan your day around.
            </p>

            <form onSubmit={handleSubscribe} className="mt-6 max-w-sm">
              <label htmlFor="newsletter-email" className="mb-2 block text-sm font-semibold text-text">
                Get early access to drops
              </label>
              <div className="flex items-start gap-2">
                <Input
                  id="newsletter-email"
                  type="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="you@example.com"
                  aria-label="Email address for the newsletter"
                  className="h-11"
                />
                <Button type="submit" size="md" aria-label="Subscribe to the newsletter">
                  <Send className="h-4 w-4" />
                </Button>
              </div>
              <p className="mt-2 text-xs text-muted">
                One email a week. Unsubscribe whenever you like.
              </p>
            </form>
          </div>

          <div className="grid grid-cols-2 gap-8 sm:grid-cols-4 lg:col-span-8">
            <LinkColumn title="Shop" links={SHOP_LINKS} />
            <LinkColumn
              title="Categories"
              links={
                categoryLinks.length > 0
                  ? categoryLinks
                  : [{ to: '/shop', label: 'Browse all products' }]
              }
            />
            <LinkColumn title="Account" links={ACCOUNT_LINKS} />
            <LinkColumn title="Company" links={COMPANY_LINKS} />
          </div>
        </div>

        <div className="flex flex-col gap-5 border-t border-border py-6 md:flex-row md:items-center md:justify-between">
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-muted">
            <a
              href={`mailto:${SUPPORT_EMAIL}`}
              className="inline-flex items-center gap-2 rounded transition-colors hover:text-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
            >
              <Mail className="h-4 w-4" aria-hidden="true" />
              {SUPPORT_EMAIL}
            </a>
            <a
              href={`tel:${SUPPORT_PHONE.replace(/\s/g, '')}`}
              className="inline-flex items-center gap-2 rounded transition-colors hover:text-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
            >
              <Phone className="h-4 w-4" aria-hidden="true" />
              {SUPPORT_PHONE}
            </a>
          </div>

          <ul className="flex items-center gap-2">
            {SOCIALS.map(({ label, icon: Icon }) => (
              <li key={label}>
                <a
                  href="#"
                  aria-label={`${APP_NAME} on ${label}`}
                  onClick={(event) => event.preventDefault()}
                  className="grid h-9 w-9 place-items-center rounded-xl border border-border text-muted transition-colors hover:border-brand/50 hover:text-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-bg"
                >
                  <Icon className="h-4 w-4" aria-hidden="true" />
                </a>
              </li>
            ))}
          </ul>
        </div>

        <div className="flex flex-col gap-3 border-t border-border py-6 text-xs text-muted sm:flex-row sm:items-center sm:justify-between">
          <p>
            &copy; {new Date().getFullYear()} {APP_NAME} Commerce Pvt. Ltd. All rights reserved.
          </p>
          <div className="flex flex-wrap items-center gap-3">
            {['VISA', 'Mastercard', 'RuPay', 'UPI', 'COD'].map((method) => (
              <span
                key={method}
                className="rounded-md border border-border bg-surface-2 px-2 py-1 font-semibold tracking-wide text-muted"
              >
                {method}
              </span>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
