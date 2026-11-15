import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, Compass, Home, Search, ShoppingBag } from 'lucide-react';
import { useReducedMotion } from '@/hooks/useMediaQuery';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { useUIStore } from '@/store/ui';
import { Button, Card, CardBody } from '@/components/ui';

const SUGGESTIONS = [
  { label: 'Browse the full catalogue', to: '/shop', icon: ShoppingBag },
  { label: 'Check your orders', to: '/orders', icon: Compass },
  { label: 'Back to the homepage', to: '/', icon: Home },
];

export function NotFound() {
  useDocumentTitle('Page not found');
  const navigate = useNavigate();
  const reduce = useReducedMotion();
  const setSearchOpen = useUIStore((state) => state.setSearchOpen);

  return (
    <div className="container-page flex min-h-[70vh] flex-col items-center justify-center py-16 text-center">
      <motion.p
        aria-hidden="true"
        initial={reduce ? false : { opacity: 0, y: 16, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
        className="text-gradient select-none font-display text-[7rem] font-bold leading-none tracking-tighter sm:text-[10rem]"
      >
        404
      </motion.p>

      <motion.div
        initial={reduce ? false : { opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
        className="mt-4 max-w-lg"
      >
        <h1 className="font-display text-2xl font-bold tracking-tight text-text sm:text-3xl">
          This page has wandered off
        </h1>
        <p className="mt-3 text-pretty leading-relaxed text-muted">
          The link may be old, or the product might have sold out and been retired. Let us get you
          back to something useful.
        </p>
      </motion.div>

      <motion.div
        initial={reduce ? false : { opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, delay: 0.16, ease: [0.16, 1, 0.3, 1] }}
        className="mt-8 flex flex-wrap items-center justify-center gap-3"
      >
        <Button size="lg" onClick={() => navigate('/')} leftIcon={<Home className="h-4 w-4" />}>
          Go home
        </Button>

        <Button
          size="lg"
          variant="outline"
          onClick={() => navigate('/shop')}
          leftIcon={<ShoppingBag className="h-4 w-4" />}
        >
          Shop all products
        </Button>

        <Button
          size="lg"
          variant="ghost"
          onClick={() => setSearchOpen(true)}
          leftIcon={<Search className="h-4 w-4" />}
        >
          Search
        </Button>
      </motion.div>

      <motion.div
        initial={reduce ? false : { opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, delay: 0.24, ease: [0.16, 1, 0.3, 1] }}
        className="mt-12 w-full max-w-md"
      >
        <Card>
          <CardBody className="p-2">
            <nav aria-label="Helpful links">
              <ul>
                {SUGGESTIONS.map((item) => (
                  <li key={item.to}>
                    <button
                      type="button"
                      onClick={() => navigate(item.to)}
                      className="flex w-full items-center gap-3 rounded-xl px-3.5 py-3 text-left text-sm font-medium text-text transition-colors hover:bg-surface-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-bg"
                    >
                      <span
                        aria-hidden="true"
                        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-brand/10 text-brand"
                      >
                        <item.icon className="h-4 w-4" />
                      </span>
                      {item.label}
                    </button>
                  </li>
                ))}
              </ul>
            </nav>
          </CardBody>
        </Card>
      </motion.div>

      <button
        type="button"
        onClick={() => navigate(-1)}
        className="mt-8 inline-flex items-center gap-1.5 rounded-lg text-sm font-medium text-muted transition-colors hover:text-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-bg"
      >
        <ArrowLeft aria-hidden="true" className="h-4 w-4" />
        Go back to the previous page
      </button>
    </div>
  );
}

export default NotFound;
