import { useState } from "react";
import { AppError, handleError } from "../utils/AppError";
import "./BillingPage.css";

interface Invoice {
  id: string;
  date: string;
  amount: number;
  status: "paid" | "pending" | "failed";
  description: string;
}

const INVOICES: Invoice[] = [
  { id: "INV-0041", date: "Jun 1, 2026",  amount: 149,  status: "paid",    description: "Pro plan · June 2026"        },
  { id: "INV-0040", date: "May 1, 2026",  amount: 149,  status: "paid",    description: "Pro plan · May 2026"         },
  { id: "INV-0039", date: "Apr 1, 2026",  amount: 149,  status: "paid",    description: "Pro plan · April 2026"       },
  { id: "INV-0038", date: "Mar 12, 2026", amount: 499,  status: "failed",  description: "Seat upgrade × 5"            },
  { id: "INV-0037", date: "Mar 1, 2026",  amount: 149,  status: "paid",    description: "Pro plan · March 2026"       },
  { id: "INV-0036", date: "Feb 1, 2026",  amount: 49,   status: "pending", description: "Starter plan · Feb 2026"     },
];

async function retryPayment(invoiceId: string): Promise<void> {
  await new Promise((r) => setTimeout(r, 1200));
  if (invoiceId === "INV-0038") {
    throw new AppError(
      "BILLING_CARD_DECLINED",
      "Your card was declined. Please update your payment method.",
      402,
      { invoiceId, last4: "4242" }
    );
  }
}

async function downloadInvoice(invoiceId: string): Promise<void> {
  await new Promise((r) => setTimeout(r, 600));
  if (invoiceId === "INV-0036") {
    throw new AppError(
      "BILLING_INVOICE_NOT_FOUND",
      "This invoice is still being generated. Try again in a moment.",
      404
    );
  }
}

export default function BillingPage() {
  const [loading, setLoading] = useState<Record<string, boolean>>({});
  const [errors, setErrors] = useState<Record<string, AppError>>({});
  const [paid, setPaid] = useState<Set<string>>(new Set());

  async function handleRetry(id: string) {
    setLoading((l) => ({ ...l, [id]: true }));
    setErrors((e) => { const n = { ...e }; delete n[id]; return n; });
    try {
      await retryPayment(id);
      setPaid((p) => new Set([...p, id]));
    } catch (err) {
      setErrors((e) => ({ ...e, [id]: handleError(err) }));
    } finally {
      setLoading((l) => ({ ...l, [id]: false }));
    }
  }

  async function handleDownload(id: string) {
    setLoading((l) => ({ ...l, [`dl-${id}`]: true }));
    setErrors((e) => { const n = { ...e }; delete n[`dl-${id}`]; return n; });
    try {
      await downloadInvoice(id);
    } catch (err) {
      setErrors((e) => ({ ...e, [`dl-${id}`]: handleError(err) }));
    } finally {
      setLoading((l) => ({ ...l, [`dl-${id}`]: false }));
    }
  }

  const total = INVOICES.filter((i) => i.status === "paid").reduce((s, i) => s + i.amount, 0);

  return (
    <div className="billing-page">
      <div className="billing-main">
        <div className="page-header">
          <div>
            <h1>Billing</h1>
            <p>Manage your subscription and invoices.</p>
          </div>
          <div className="plan-badge">Pro plan</div>
        </div>

        <div className="stats-row">
          <div className="stat-card">
            <span className="stat-label">Total paid (YTD)</span>
            <span className="stat-value">${total}</span>
          </div>
          <div className="stat-card">
            <span className="stat-label">Current plan</span>
            <span className="stat-value">$149 / mo</span>
          </div>
          <div className="stat-card">
            <span className="stat-label">Next billing date</span>
            <span className="stat-value">Jul 1, 2026</span>
          </div>
          <div className="stat-card warn">
            <span className="stat-label">Failed payments</span>
            <span className="stat-value stat-warn">1</span>
          </div>
        </div>

        <div className="invoices-card">
          <div className="invoices-header">
            <h2>Invoices</h2>
            <span className="invoice-count">{INVOICES.length} total</span>
          </div>
          <table className="invoices-table">
            <thead>
              <tr>
                <th>Invoice</th>
                <th>Date</th>
                <th>Description</th>
                <th>Amount</th>
                <th>Status</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {INVOICES.map((inv) => {
                const status = paid.has(inv.id) ? "paid" : inv.status;
                const err = errors[inv.id] || errors[`dl-${inv.id}`];
                return (
                  <>
                    <tr key={inv.id} className={err ? "row-error" : ""}>
                      <td className="invoice-id">{inv.id}</td>
                      <td className="invoice-date">{inv.date}</td>
                      <td>{inv.description}</td>
                      <td className="invoice-amount">${inv.amount}</td>
                      <td>
                        <span className={`status-badge status-${status}`}>
                          {status}
                        </span>
                      </td>
                      <td className="invoice-actions">
                        {status === "failed" && (
                          <button
                            className="action-btn retry"
                            disabled={!!loading[inv.id]}
                            onClick={() => handleRetry(inv.id)}
                          >
                            {loading[inv.id] ? "Retrying…" : "Retry"}
                          </button>
                        )}
                        <button
                          className="action-btn download"
                          disabled={!!loading[`dl-${inv.id}`]}
                          onClick={() => handleDownload(inv.id)}
                        >
                          {loading[`dl-${inv.id}`] ? "…" : "↓ PDF"}
                        </button>
                      </td>
                    </tr>
                    {err && (
                      <tr key={`${inv.id}-err`} className="error-row">
                        <td colSpan={6}>
                          <div className="inline-error">
                            <span className="error-code">{err.code}</span>
                            <span>{err.message}</span>
                          </div>
                        </td>
                      </tr>
                    )}
                  </>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      <div className="billing-sidebar">
        <div className="code-panel">
          <div className="code-panel-header">
            <span>feat/billing</span>
            <span className="file-tag">BillingPage.tsx</span>
          </div>
          <pre className="code-block">{`// Convention inherited from feat/auth
// via MemForks — zero re-documentation.

throw new AppError(
  "BILLING_CARD_DECLINED",
  "Your card was declined.",
  402,
  { invoiceId, last4: "4242" }
);`}</pre>
          <div className="memforks-badge">
            <span className="mf-dot" />
            <span>Convention recalled from <code>feat/auth</code></span>
          </div>
        </div>

        <div className="action-card">
          <div className="action-card-title">Payment method</div>
          <div className="card-row">
            <div className="card-icon">
              <svg width="28" height="18" viewBox="0 0 28 18" fill="none">
                <rect width="28" height="18" rx="3" fill="#1a1f71" />
                <rect x="0" y="6" width="28" height="4" fill="#F7B600" />
              </svg>
            </div>
            <div className="card-detail">
              <span>Visa ending in 4242</span>
              <span className="card-exp">Expires 09/27</span>
            </div>
          </div>
          <button className="update-btn">Update payment method</button>
        </div>
      </div>
    </div>
  );
}
