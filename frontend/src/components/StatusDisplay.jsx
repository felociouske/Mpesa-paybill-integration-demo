export default function StatusDisplay({ state, payment, error, onReset }) {
  if (state === 'idle' || state === 'loading') return null

  if (state === 'polling') {
    return (
      <div className="status-card polling">
        <div className="spinner" />
        <h3>Check your phone</h3>
        <p>An M-Pesa prompt has been sent. Enter your PIN to complete payment.</p>
        <p className="hint">This page updates automatically.</p>
      </div>
    )
  }

  if (state === 'success') {
    return (
      <div className="status-card success">
        <div className="icon">✓</div>
        <h3>Payment Successful!</h3>
        <p><strong>Receipt:</strong> {payment?.mpesa_receipt_number}</p>
        <p><strong>Amount:</strong> KES {payment?.amount}</p>
        <button className="btn-secondary" onClick={onReset}>Make another payment</button>
      </div>
    )
  }

  if (state === 'cancelled') {
    return (
      <div className="status-card cancelled">
        <div className="icon">✗</div>
        <h3>Payment Cancelled</h3>
        <p>{payment?.result_desc || 'You cancelled the payment.'}</p>
        <button className="btn-secondary" onClick={onReset}>Try again</button>
      </div>
    )
  }

  if (state === 'failed') {
    return (
      <div className="status-card failed">
        <div className="icon">✗</div>
        <h3>Payment Failed</h3>
        <p>{payment?.result_desc || error || 'Something went wrong.'}</p>
        <button className="btn-secondary" onClick={onReset}>Try again</button>
      </div>
    )
  }

  return null
}