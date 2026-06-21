const express = require('express')
const cors = require('cors')
require('dotenv').config()

const app = express()

const allowedOrigins = new Set([
  process.env.FRONTEND_URL,
  'http://localhost:5173',
  'http://localhost:5174',
  'http://localhost:5175',
  'http://localhost:5176',
  'http://127.0.0.1:5173',
  'http://127.0.0.1:5174',
  'http://127.0.0.1:5175',
  'http://127.0.0.1:5176',
].filter(Boolean))

// Middleware
app.use(cors({
  origin: (origin, callback) => {
    if (!origin || allowedOrigins.has(origin)) {
      return callback(null, true)
    }
    return callback(new Error(`CORS blocked for origin ${origin}`))
  },
}))
app.use(express.json())

// Routes
app.use('/auth', require('./src/routes/auth'))
app.use('/products', require('./src/routes/products'))
app.use('/orders', require('./src/routes/orders'))
app.use('/payments', require('./src/routes/payments'))
app.use('/admin', require('./src/routes/admin'))

// Health check
app.get('/', (req, res) => {
  res.json({ message: 'Ron and Dubz API is running!' })
})

const PORT = process.env.PORT || 3000
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`)
})
