const express = require('express')
const router = express.Router()
const { requireAuth } = require('../middleware/auth')

const paymongoAuth = () => {
  const secretKey = process.env.PAYMONGO_SECRET_KEY
  if (!secretKey) return null
  return `Basic ${Buffer.from(`${secretKey}:`).toString('base64')}`
}

router.post('/paymongo/qrph-intent', requireAuth, async (req, res) => {
  try {
    const { amount, description } = req.body
    const authHeader = paymongoAuth()

    if (!authHeader) {
      return res.status(500).json({ message: 'PayMongo secret key is not configured' })
    }

    const amountValue = Math.max(0, Number(amount) || 0)
    if (!amountValue) {
      return res.status(400).json({ message: 'Amount is required' })
    }

    const intentResponse = await fetch('https://api.paymongo.com/v1/payment_intents', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: authHeader,
      },
      body: JSON.stringify({
        data: {
          attributes: {
            amount: Math.round(amountValue * 100),
            currency: 'PHP',
            payment_method_allowed: ['qrph'],
            description: description || 'Ron and Dubz order payment',
          },
        },
      }),
    })

    const intentData = await intentResponse.json().catch(() => ({}))

    if (!intentResponse.ok) {
      console.error('PayMongo intent error:', intentResponse.status, JSON.stringify(intentData))
      return res.status(intentResponse.status).json({
        message: intentData?.errors?.[0]?.detail || intentData?.errors?.[0]?.message || intentData?.message || 'Unable to create PayMongo payment intent',
        errors: intentData?.errors || [],
      })
    }

    return res.status(201).json({
      data: {
        id: intentData.data.id,
        client_key: intentData.data.attributes.client_key,
        amount: intentData.data.attributes.amount,
        currency: intentData.data.attributes.currency,
      },
    })
  } catch (err) {
    return res.status(500).json({ message: 'Server error' })
  }
})

module.exports = router
