import { createPortal } from 'react-dom';
import { formatDateTime, formatPrice } from '@/lib/format';
import { APP_NAME, PAYMENT_METHOD_MAP, PAYMENT_STATUS_LABELS, SUPPORT_EMAIL } from '@/lib/constants';
import type { Order } from '@/types';

/**
 * Print-only stylesheet. It lives with the component (no library, no global
 * CSS edit): everything else on the page is hidden for the print media type
 * and this one node is promoted to the top of the sheet.
 *
 * Colours are restricted to black / white / alpha-black so the invoice reads
 * identically whichever theme the storefront is in.
 */
const PRINT_STYLES = `
#nexa-invoice {
  position: fixed;
  left: -200vw;
  top: 0;
  width: 190mm;
  opacity: 0;
  pointer-events: none;
}

@media print {
  body * { visibility: hidden !important; }

  #nexa-invoice,
  #nexa-invoice * {
    visibility: visible !important;
    color: black !important;
  }

  #nexa-invoice {
    position: absolute !important;
    left: 0 !important;
    top: 0 !important;
    width: 100% !important;
    opacity: 1 !important;
    background: white !important;
    font-family: Inter, ui-sans-serif, system-ui, sans-serif;
    font-size: 10.5pt;
    line-height: 1.55;
  }

  #nexa-invoice .inv-head {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 24pt;
    border-bottom: 2pt solid black;
    padding-bottom: 10pt;
  }

  #nexa-invoice .inv-brand { font-size: 20pt; font-weight: 700; letter-spacing: -0.02em; }
  #nexa-invoice .inv-doc { font-size: 9pt; text-transform: uppercase; letter-spacing: 0.14em; }
  #nexa-invoice .inv-number { font-size: 13pt; font-weight: 700; }
  #nexa-invoice .inv-right { text-align: right; }
  #nexa-invoice .inv-muted { opacity: 0.72; }
  #nexa-invoice .inv-small { font-size: 9pt; }

  #nexa-invoice .inv-grid {
    display: flex;
    gap: 24pt;
    margin-top: 16pt;
  }
  #nexa-invoice .inv-grid > div { flex: 1; }

  #nexa-invoice .inv-label {
    font-size: 8.5pt;
    text-transform: uppercase;
    letter-spacing: 0.1em;
    opacity: 0.72;
    margin-bottom: 4pt;
  }

  #nexa-invoice table { width: 100%; border-collapse: collapse; margin-top: 18pt; }
  #nexa-invoice th {
    text-align: left;
    font-size: 8.5pt;
    text-transform: uppercase;
    letter-spacing: 0.08em;
    border-bottom: 1pt solid black;
    padding-bottom: 6pt;
  }
  #nexa-invoice td {
    padding: 7pt 0;
    border-bottom: 0.5pt solid rgb(0 0 0 / 0.25);
    vertical-align: top;
  }
  #nexa-invoice th.inv-num,
  #nexa-invoice td.inv-num { text-align: right; white-space: nowrap; }

  #nexa-invoice .inv-totals { width: 62%; margin-left: auto; margin-top: 14pt; }
  #nexa-invoice .inv-totals div {
    display: flex;
    justify-content: space-between;
    padding: 3pt 0;
  }
  #nexa-invoice .inv-totals .inv-grand {
    border-top: 1.5pt solid black;
    margin-top: 5pt;
    padding-top: 7pt;
    font-size: 12pt;
    font-weight: 700;
  }

  #nexa-invoice .inv-foot {
    margin-top: 26pt;
    border-top: 0.5pt solid rgb(0 0 0 / 0.3);
    padding-top: 10pt;
    font-size: 9pt;
  }

  #nexa-invoice ul { list-style: none; margin: 0; padding: 0; }
}

@page {
  size: A4;
  margin: 14mm;
}
`;

export interface InvoiceDocumentProps {
  order: Order;
}

/**
 * A printable invoice rendered into document.body. Off-canvas on screen,
 * the whole sheet when window.print() runs.
 */
export function InvoiceDocument({ order }: InvoiceDocumentProps) {
  if (typeof document === 'undefined') return null;

  const address = order.address;
  const savings = order.discount;

  return createPortal(
    <>
      <style>{PRINT_STYLES}</style>

      <div id="nexa-invoice" aria-hidden="true" role="presentation">
        <header className="inv-head">
          <div>
            <p className="inv-brand">{APP_NAME}</p>
            <p className="inv-small inv-muted">Modern commerce, beautifully done.</p>
            <p className="inv-small inv-muted">{SUPPORT_EMAIL}</p>
          </div>

          <div className="inv-right">
            <p className="inv-doc">Tax invoice</p>
            <p className="inv-number">{order.order_number}</p>
            <p className="inv-small inv-muted">Placed {formatDateTime(order.created_at)}</p>
          </div>
        </header>

        <section className="inv-grid">
          <div>
            <p className="inv-label">Billed and shipped to</p>
            <p>
              <strong>{address.full_name}</strong>
            </p>
            <p>{address.line1}</p>
            {address.line2 && <p>{address.line2}</p>}
            <p>
              {address.city}, {address.state} {address.pincode}
            </p>
            <p className="inv-muted">{address.phone}</p>
          </div>

          <div>
            <p className="inv-label">Payment</p>
            <p>{PAYMENT_METHOD_MAP[order.payment_method]?.label ?? order.payment_method}</p>
            <p className="inv-muted">{PAYMENT_STATUS_LABELS[order.payment_status]}</p>
            {order.coupon_code && <p className="inv-muted">Coupon {order.coupon_code}</p>}
          </div>

          <div>
            <p className="inv-label">Order status</p>
            <p>{order.status.charAt(0).toUpperCase() + order.status.slice(1)}</p>
            <p className="inv-muted">
              {order.items.length} {order.items.length === 1 ? 'line item' : 'line items'}
            </p>
          </div>
        </section>

        <table>
          <thead>
            <tr>
              <th scope="col">Item</th>
              <th scope="col" className="inv-num">
                Qty
              </th>
              <th scope="col" className="inv-num">
                Unit price
              </th>
              <th scope="col" className="inv-num">
                Amount
              </th>
            </tr>
          </thead>
          <tbody>
            {order.items.map((item) => (
              <tr key={item.id}>
                <td>{item.name}</td>
                <td className="inv-num">{item.quantity}</td>
                <td className="inv-num">{formatPrice(item.price)}</td>
                <td className="inv-num">{formatPrice(item.line_total)}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <section className="inv-totals">
          <div>
            <span>Subtotal</span>
            <span>{formatPrice(order.subtotal)}</span>
          </div>

          {savings > 0 && (
            <div>
              <span>Discount{order.coupon_code ? ` (${order.coupon_code})` : ''}</span>
              <span>-{formatPrice(savings)}</span>
            </div>
          )}

          <div>
            <span>Shipping</span>
            <span>{order.shipping > 0 ? formatPrice(order.shipping) : 'Free'}</span>
          </div>

          <div>
            <span>GST</span>
            <span>{formatPrice(order.tax)}</span>
          </div>

          <div className="inv-grand">
            <span>Total paid</span>
            <span>{formatPrice(order.total)}</span>
          </div>
        </section>

        <footer className="inv-foot">
          <p>
            Thank you for shopping with {APP_NAME}. This is a computer-generated invoice and does
            not require a signature.
          </p>
          <p className="inv-muted">
            Questions about this order? Write to {SUPPORT_EMAIL} quoting {order.order_number}.
          </p>
        </footer>
      </div>
    </>,
    document.body,
  );
}

export default InvoiceDocument;
