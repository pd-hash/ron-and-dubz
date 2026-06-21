const BASE_URL = (import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000').replace(/\/$/, '')
const PAYMONGO_PUBLIC_KEY = (import.meta.env.VITE_PAYMONGO_PUBLIC_KEY || '').trim()
const encodeBase64 = (value) => {
  if (typeof globalThis.btoa === 'function') {
    return globalThis.btoa(value)
  }

  throw new Error('Base64 encoding is unavailable in this environment')
}

const headers = (token) => ({
  'Content-Type': 'application/json',
  ...(token && { Authorization: `Bearer ${token}` }),
})

const requestJson = async (path, options = {}) => {
  const { token, body, ...fetchOptions } = options
  const res = await fetch(`${BASE_URL}${path}`, {
    ...fetchOptions,
    headers: headers(token),
    ...(body !== undefined && { body: JSON.stringify(body) }),
  })

  const data = await res.json().catch(() => ({}))
  return {
    ...data,
    ok: res.ok,
    status: res.status,
  }
}

const paymongoHeaders = () => {
  if (!PAYMONGO_PUBLIC_KEY) {
    return null
  }

  return {
    Authorization: `Basic ${encodeBase64(`${PAYMONGO_PUBLIC_KEY}:`)}`,
    'Content-Type': 'application/json',
  }
}

const requestPaymongoJson = async (path, body) => {
  const headers = paymongoHeaders()
  if (!headers) {
    return { ok: false, status: 500, message: 'PayMongo public key is not configured' }
  }

  const res = await fetch(`https://api.paymongo.com${path}`, {
    method: 'POST',
    headers,
    body: JSON.stringify(body),
  })

  const data = await res.json().catch(() => ({}))
  return {
    ...data,
    ok: res.ok,
    status: res.status,
  }
}

// AUTH
export const authService = {
  login: async (email, password) => {
    return requestJson('/auth/login', {
      method: 'POST',
      body: { email, password },
    })
  },

  signup: async (data) => {
    return requestJson('/auth/signup', {
      method: 'POST',
      body: data,
    })
  },

  forgotPassword: async (email) => {
    return requestJson('/auth/forgot-password', {
      method: 'POST',
      body: { email },
    })
  },

  logout: async (token) => {
    return requestJson('/auth/logout', {
      method: 'POST',
      token,
    })
  },
}

// PRODUCTS
export const productService = {
  getAll: async (token) => {
    return requestJson('/products', { token })
  },

  getOne: async (id, token) => {
    return requestJson(`/products/${id}`, { token })
  },

  search: async (query, token) => {
    const params = new URLSearchParams({ q: query })
    return requestJson(`/products/search?${params.toString()}`, { token })
  },

  getFeatured: async (token) => {
    return requestJson('/products/featured', { token })
  },

  create: async (data, token) => {
    return requestJson('/products', {
      method: 'POST',
      token,
      body: data,
    })
  },

  update: async (id, data, token) => {
    return requestJson(`/products/${id}`, {
      method: 'PUT',
      token,
      body: data,
    })
  },

  delete: async (id, token) => {
    return requestJson(`/products/${id}`, {
      method: 'DELETE',
      token,
    })
  },
}

// ORDERS
export const orderService = {
  getAll: async (token) => {
    return requestJson('/orders', { token })
  },

  create: async (data, token) => {
    return requestJson('/orders', {
      method: 'POST',
      token,
      body: data,
    })
  },

  getAllAdmin: async (token) => {
    return requestJson('/admin/orders', { token })
  },

  updateStatus: async (id, status, token) => {
    return requestJson(`/orders/${id}/status`, {
      method: 'PATCH',
      token,
      body: { status },
    })
  },
}

// USERS
export const userService = {
  getAllAdmin: async (token) => {
    return requestJson('/admin/users', { token })
  },

  getCustomers: async (token) => {
    return requestJson('/admin/customers', { token })
  },

  create: async (data, token) => {
    return requestJson('/admin/users', {
      method: 'POST',
      token,
      body: data,
    })
  },

  update: async (id, data, token) => {
    return requestJson(`/admin/users/${id}`, {
      method: 'PATCH',
      token,
      body: data,
    })
  },

  updateRole: async (id, role, token) => {
    return requestJson(`/admin/users/${id}/role`, {
      method: 'POST',
      token,
      body: { role },
    })
  },
}

// AUDIT LOG
export const auditService = {
  getAll: async (token) => {
    return requestJson('/admin/audit-logs', { token })
  },
}

// TRANSACTIONS
export const transactionService = {
  getAll: async (token) => {
    return requestJson('/admin/transactions', { token })
  },
}

// PAYMENTS
export const paymentService = {
  createQrphIntent: async ({ amount, description }, token) => {
    return requestJson('/payments/paymongo/qrph-intent', {
      method: 'POST',
      token,
      body: { amount, description },
    })
  },

  createQrphPaymentMethod: async ({ billing }) => {
    return requestPaymongoJson('/v1/payment_methods', {
      data: {
        attributes: {
          type: 'qrph',
          billing,
        },
      },
    })
  },

  attachQrphPaymentMethod: async ({ intentId, clientKey, paymentMethodId }) => {
    return requestPaymongoJson(`/v1/payment_intents/${intentId}/attach`, {
      data: {
        attributes: {
          payment_method: paymentMethodId,
          client_key: clientKey,
        },
      },
    })
  },
}

// APPROVALS
export const approvalService = {
  getAll: async (token) => {
    return requestJson('/admin/approvals', { token })
  },

  updateStatus: async (id, status, token) => {
    return requestJson(`/admin/approvals/${id}`, {
      method: 'PATCH',
      token,
      body: { status },
    })
  },
}
