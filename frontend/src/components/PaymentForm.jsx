import { useState } from 'react'

export default function PaymentForm({ onSubmit, disabled, error }) {
  const [form, setForm] = useState({
    phone: '',
    amount: '',
    reference: 'DEMO-001',
    description: 'Demo payment',
  })

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const handleSubmit = (e) => {
    e.preventDefault()
    onSubmit(form)
  }

  return (
    <form className="form" onSubmit={handleSubmit}>
      <label>
        Phone Number
        <input
          name="phone"
          type="tel"
          placeholder="0712 345 678"
          value={form.phone}
          onChange={handleChange}
          disabled={disabled}
          required
        />
      </label>

      <label>
        Amount (KES)
        <input
          name="amount"
          type="number"
          min="1"
          placeholder="100"
          value={form.amount}
          onChange={handleChange}
          disabled={disabled}
          required
        />
      </label>

      <label>
        Reference
        <input
          name="reference"
          type="text"
          maxLength={12}
          value={form.reference}
          onChange={handleChange}
          disabled={disabled}
          required
        />
      </label>

      <label>
        Description
        <input
          name="description"
          type="text"
          maxLength={20}
          value={form.description}
          onChange={handleChange}
          disabled={disabled}
          required
        />
      </label>

      {error && <div className="error">{error}</div>}

      <button className="btn-primary" type="submit" disabled={disabled}>
        {disabled ? 'Sending...' : 'Pay with M-Pesa'}
      </button>
    </form>
  )
}