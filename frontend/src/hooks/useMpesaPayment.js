import { useState, useRef, useCallback } from 'react'
import { initiatePayment, getPaymentStatus } from '../api'

const POLL_INTERVAL = 3000   // check every 3 seconds
const POLL_TIMEOUT  = 120000 // give up after 2 minutes

export function useMpesaPayment() {
  const [state, setState]     = useState('idle')
  const [payment, setPayment] = useState(null)
  const [error, setError]     = useState(null)

  const pollTimer    = useRef(null)
  const timeoutTimer = useRef(null)

  const stopPolling = useCallback(() => {
    clearInterval(pollTimer.current)
    clearTimeout(timeoutTimer.current)
  }, [])

  const startPolling = useCallback((checkoutRequestId) => {
    setState('polling')

    // Give up after 2 minutes
    timeoutTimer.current = setTimeout(() => {
      stopPolling()
      setState('failed')
      setError('Payment timed out. Please try again.')
    }, POLL_TIMEOUT)

    pollTimer.current = setInterval(async () => {
      try {
        const data = await getPaymentStatus(checkoutRequestId)
        setPayment(data)

        if (data.status !== 'PENDING') {
          stopPolling()
          setState(data.status.toLowerCase()) // 'success' | 'failed' | 'cancelled'
        }
      } catch (err) {
        console.error('Polling error:', err)
      }
    }, POLL_INTERVAL)
  }, [stopPolling])

  const pay = useCallback(async (formData) => {
    setError(null)
    setState('loading')

    try {
      const result = await initiatePayment(formData)
      setPayment(result)
      startPolling(result.checkout_request_id)
    } catch (err) {
      const message =
        err.response?.data?.error || 'Something went wrong. Please try again.'
      setError(message)
      setState('idle')
    }
  }, [startPolling])

  const reset = useCallback(() => {
    stopPolling()
    setState('idle')
    setPayment(null)
    setError(null)
  }, [stopPolling])

  return { state, payment, error, pay, reset }
}