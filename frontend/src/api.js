import axios from 'axios'

export async function initiatePayment({ phone, amount, reference, description }) {
  const response = await axios.post('/api/mpesa/pay/', {
    phone,
    amount,
    reference,
    description,
  })
  return response.data
}

export async function getPaymentStatus(checkoutRequestId) {
  const response = await axios.get(`/api/mpesa/status/${checkoutRequestId}/`)
  return response.data
}