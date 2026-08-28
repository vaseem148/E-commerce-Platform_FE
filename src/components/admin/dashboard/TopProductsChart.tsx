import { Link } from 'react-router-dom';
import { Trophy } from 'lucide-react';
import {
  Bar,
  BarChart,
  LabelList,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Skeleton } from '@/components/ui';
import { ImageWithFallback } from '@/components/common/ImageWithFallback';
import { useIsMobile, useReducedMotion } from '@/hooks/useMediaQuery';
import { formatNumber, formatPrice } from '@/lib/format';
import { truncate } from '@/lib/utils';
import type { TopProduct } from '@/types';
import {
  ChartEmpty,
  Panel,
  Rise,
  TooltipCard,
  TooltipRow,
  useChartPalette,
  type AxisTickProps,
} from './ChartFrame';

const MAX_ROWS = 5;
const ROW_HEIGHT = 44;

/* ------------------------------------------------------------------ */
/* Axis tick                                                           */
/* ------------------------------------------------------------------ */

interface NameTickProps extends AxisTickProps {
  /** Characters the product name is trimmed to before it would collide. */
  limit: number;
}

function NameTick({ x = 0, y = 0, payload, limit }: NameTickProps) {
  const value = String(payload?.value ?? '');

  return (
    <g transform={`translate(${x},${y})`}>
      <title>{value}</title>
      <text x={-8} dy="0.32em" textAnchor="end" className="fill-text text-xs font-medium">
        {truncate(value, limit)}
      </text>
    </g>
  );
}

/* ------------------------------------------------------------------ */
/* Tooltip                                                             */
/* ------------------------------------------------------------------ */

interface TopProductTooltipProps {
  active?: boolean;
  label?: string | number;
  products: TopProduct[];
  color: string;
}

function TopProductTooltip({ active, label, products, color }: TopProductTooltipProps) {
  if (!active || label === undefined || label === null) return null;

  const product = products.find((entry) => entry.name === String(label));
  if (!product) return null;

  return (
    <TooltipCard>
      <p className="mb-1.5 max-w-[14rem] text-xs font-semibold leading-snug text-text">
        {product.name}
      </p>
      <div className="space-y-1">
        <TooltipRow color={color} label="Units sold" value={formatNumber(product.units_sold)} />
        <TooltipRow color={color} label="Revenue" value={formatPrice(product.revenue)} />
      </div>
    </TooltipCard>
  );
}

/* ------------------------------------------------------------------ */
/* Skeleton                                                            */
/* ------------------------------------------------------------------ */

const SKELETON_WIDTHS = ['w-5/6', 'w-3/4', 'w-3/5', 'w-1/2', 'w-2/5'];

function TopProductsSkeleton() {
  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,17rem)]">
      <div
        className="flex flex-col justify-between"
        style={{ height: MAX_ROWS * ROW_HEIGHT }}
      >
        {SKELETON_WIDTHS.map((width, index) => (
          <div key={index} className="flex items-center gap-3">
            <Skeleton className="h-3 w-24 shrink-0" />
            <div className="flex-1">
              <Skeleton className={`h-3.5 rounded-full ${width}`} />
            </div>
          </div>
        ))}
      </div>

      <ul className="space-y-3">
        {SKELETON_WIDTHS.map((_, index) => (
          <li key={index} className="flex items-center gap-3">
            <Skeleton className="h-11 w-11 shrink-0 rounded-xl" />
            <div className="min-w-0 flex-1 space-y-2">
              <Skeleton className="h-3 w-full" />
              <Skeleton className="h-3 w-16" />
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Chart                                                               */
/* ------------------------------------------------------------------ */

export interface TopProductsChartProps {
  products: TopProduct[];
  loading: boolean;
}

/**
 * Units sold is a magnitude, not an identity, so every bar wears the same hue
 * and the ranked list beside it carries the detail (and doubles as the
 * colour-free table view of the same numbers).
 */
export function TopProductsChart({ products, loading }: TopProductsChartProps) {
  const palette = useChartPalette();
  const reducedMotion = useReducedMotion();
  const isMobile = useIsMobile();

  /* The name column has to shrink on a phone or there is no bar left to read. */
  const labelWidth = isMobile ? 108 : 152;
  const nameLimit = isMobile ? 13 : 22;

  const barColor = palette.series[0] ?? palette.axis;
  const rows = products.slice(0, MAX_ROWS);
  const max = rows.reduce((peak, row) => Math.max(peak, row.units_sold), 0);
  const upperBound = max > 0 ? max * 1.24 : 1;

  return (
    <Rise index={3} className="h-full">
      <Panel
        title="Best sellers"
        description="Units sold in the selected window"
        icon={<Trophy />}
      >
        {loading ? (
          <TopProductsSkeleton />
        ) : rows.length === 0 ? (
          <ChartEmpty
            height={MAX_ROWS * ROW_HEIGHT}
            title="No sales yet"
            description="Best sellers appear once products start moving in this window."
            icon={<Trophy />}
          />
        ) : (
          <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,17rem)]">
            <ResponsiveContainer width="100%" height={rows.length * ROW_HEIGHT}>
              <BarChart
                data={rows}
                layout="vertical"
                margin={{ top: 4, right: 48, left: 0, bottom: 4 }}
                barSize={14}
              >
                <XAxis type="number" hide domain={[0, upperBound]} />

                <YAxis
                  type="category"
                  dataKey="name"
                  width={labelWidth}
                  interval={0}
                  tickLine={false}
                  axisLine={false}
                  tick={<NameTick limit={nameLimit} />}
                />

                <Tooltip
                  cursor={{ fill: palette.grid, fillOpacity: 0.35 }}
                  content={<TopProductTooltip products={rows} color={barColor} />}
                />

                <Bar
                  dataKey="units_sold"
                  name="Units sold"
                  fill={barColor}
                  radius={[0, 4, 4, 0]}
                  isAnimationActive={!reducedMotion}
                >
                  <LabelList
                    dataKey="units_sold"
                    position="right"
                    offset={10}
                    className="fill-text text-xs font-semibold"
                    formatter={(value: number) => formatNumber(value)}
                  />
                </Bar>
              </BarChart>
            </ResponsiveContainer>

            <div>
              <h4 className="mb-3 text-xs font-semibold uppercase tracking-wide text-muted">
                Revenue ranking
              </h4>

              <ol className="space-y-2.5">
                {rows.map((product, index) => (
                  <li key={product.id}>
                    <Link
                      to={`/admin/products/${product.id}/edit`}
                      className="group flex items-center gap-3 rounded-xl p-1.5 transition-colors hover:bg-surface-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-surface"
                    >
                      <span
                        aria-hidden="true"
                        className="grid h-6 w-6 shrink-0 place-items-center rounded-lg bg-surface-2 text-[0.6875rem] font-bold text-muted"
                      >
                        {index + 1}
                      </span>

                      <ImageWithFallback
                        src={product.image}
                        alt={product.name}
                        wrapperClassName="h-11 w-11 shrink-0 rounded-xl border border-border"
                      />

                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-medium text-text group-hover:text-brand">
                          {product.name}
                        </span>
                        <span className="block text-xs text-muted">
                          {formatPrice(product.revenue)} · {formatNumber(product.units_sold)} sold
                        </span>
                      </span>
                    </Link>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        )}
      </Panel>
    </Rise>
  );
}

export default TopProductsChart;
