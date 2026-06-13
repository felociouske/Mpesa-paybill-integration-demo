import { useState } from 'react'
import { useMpesaPayment } from './hooks/useMpesaPayment'
import PaymentForm from './components/PaymentForm'
import StatusDisplay from './components/StatusDisplay'
import './index.css'

export default function App() {
  const { state, payment, error, pay, reset } = useMpesaPayment()

  return (
    <div className="app">
      <div className="card">
        <div className="header">
          <span className="logo">M-PESA</span>
          <h1>STK Push Demo</h1>
          <p className="subtitle">Daraja sandbox integration</p>
        </div>

        <StatusDisplay state={state} payment={payment} error={error} onReset={reset} />

        {(state === 'idle' || state === 'loading') && (
          <PaymentForm onSubmit={pay} disabled={state === 'loading'} error={error} />
        )}
      </div>
    </div>
  )
}