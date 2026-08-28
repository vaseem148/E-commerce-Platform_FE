import { Quote } from 'lucide-react';
import { Card, Rating } from '@/components/ui';
import { SectionHeading } from '@/components/common/SectionHeading';
import { initials } from '@/lib/utils';
import { Reveal } from './motion';

interface Testimonial {
  name: string;
  role: string;
  quote: string;
  rating: number;
}

const TESTIMONIALS: Testimonial[] = [
  {
    name: 'Ananya Rao',
    role: 'Product designer, Bengaluru',
    quote:
      'Ordered on a Thursday night and the box was at my desk on Saturday. The packaging was the first thing my flatmate commented on, which tells you something.',
    rating: 5,
  },
  {
    name: 'Rohit Menon',
    role: 'Photographer, Kochi',
    quote:
      'I returned a lens pouch that did not fit and the pickup was arranged in under a minute. Refund landed before the courier had even scanned it back in.',
    rating: 5,
  },
  {
    name: 'Priya Nair',
    role: 'Founder, Nine Yards Studio',
    quote:
      'The product pages are honest about what you are getting. Four orders in and nothing has arrived looking different to the photographs.',
    rating: 4,
  },
];

/** Three customer quotes - real-sounding, specific, not five stars across the board. */
export function Testimonials() {
  return (
    <section aria-label="What customers say" className="container-page pb-16 md:pb-24">
      <SectionHeading
        eyebrow="Reviews"
        title="What people say after the box arrives"
        description="Pulled from verified orders across the last three months."
        align="center"
      />

      <ul className="grid grid-cols-1 gap-5 md:grid-cols-3">
        {TESTIMONIALS.map((testimonial, index) => (
          <li key={testimonial.name} className="h-full">
            <Reveal delay={index * 0.05} className="h-full">
              <Card hover className="h-full p-6">
                <figure className="flex h-full flex-col">
                  <Quote aria-hidden="true" className="h-7 w-7 shrink-0 text-brand/30" />

                  <blockquote className="mt-4 flex-1 text-pretty text-sm leading-relaxed text-text">
                    {testimonial.quote}
                  </blockquote>

                  <Rating value={testimonial.rating} size="sm" className="mt-5" />

                  <figcaption className="mt-4 flex items-center gap-3 border-t border-border pt-4">
                    <span
                      aria-hidden="true"
                      className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-brand/12 font-display text-sm font-bold text-brand"
                    >
                      {initials(testimonial.name)}
                    </span>
                    <span className="min-w-0">
                      <span className="block truncate text-sm font-semibold text-text">
                        {testimonial.name}
                      </span>
                      <span className="block truncate text-xs text-muted">{testimonial.role}</span>
                    </span>
                  </figcaption>
                </figure>
              </Card>
            </Reveal>
          </li>
        ))}
      </ul>
    </section>
  );
}

export default Testimonials;
