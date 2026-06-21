const express = require('express')
const router = express.Router()
const { supabaseAdmin } = require('../config/supabase')
const { requireAuth, requireRole } = require('../middleware/auth')

const toDbRole = (role) => (role === 'customer' ? 'user' : role)

const toOrderCode = (order, categoryMap = {}) => {
  const firstItem = order.order_items?.[0]
  const category = categoryMap[firstItem?.product_id] || firstItem?.category || firstItem?.product_name || 'ORDER'
  const prefix = String(category).replace(/[^a-z0-9]/gi, '').slice(0, 3).toUpperCase() || 'ORD'
  const suffix = String(order.id).slice(-4).toUpperCase()
  return `ORD-${prefix}-${suffix}`
}

const enrichOrders = async (orders) => {
  const productIds = [...new Set(
    orders.flatMap((order) => (order.order_items || []).map((item) => item.product_id).filter(Boolean))
  )]

  let categoryMap = {}

  if (productIds.length > 0) {
    const { data: products } = await supabaseAdmin
      .from('products')
      .select('id, category')
      .in('id', productIds)

    categoryMap = Object.fromEntries((products || []).map((product) => [product.id, product.category]))
  }

  return orders.map((order) => ({
    ...order,
    order_code: toOrderCode(order, categoryMap),
  }))
}

// GET /admin/orders (staff + admin)
router.get('/orders', requireAuth, requireRole('staff', 'admin'), async (req, res) => {
  try {
    const { data, error } = await supabaseAdmin
      .from('orders')
      .select('*, order_items(*)')
      .order('created_at', { ascending: false })

    if (error) return res.status(500).json({ message: error.message })
    return res.json({ data: await enrichOrders(data || []) })
  } catch (err) {
    return res.status(500).json({ message: 'Server error' })
  }
})

// GET /admin/users (admin only)
router.get('/users', requireAuth, requireRole('admin'), async (req, res) => {
  try {
    const { data, error } = await supabaseAdmin
      .from('profiles')
      .select('*')
      .order('created_at', { ascending: false })

    if (error) return res.status(500).json({ message: error.message })
    return res.json({ data })
  } catch (err) {
    return res.status(500).json({ message: 'Server error' })
  }
})

// GET /admin/customers (staff + admin)
router.get('/customers', requireAuth, requireRole('staff', 'admin'), async (req, res) => {
  try {
    const { data, error } = await supabaseAdmin
      .from('profiles')
      .select('*')
      .in('role', ['user', 'customer'])
      .order('created_at', { ascending: false })

    if (error) return res.status(500).json({ message: error.message })
    return res.json({ data })
  } catch (err) {
    return res.status(500).json({ message: 'Server error' })
  }
})

// POST /admin/users (admin only)
router.post('/users', requireAuth, requireRole('admin'), async (req, res) => {
  try {
    const { name, email, password, role = 'customer', status = 'Active' } = req.body
    const dbRole = toDbRole(role)

    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Name, email, and password are required' })
    }

    const { data: authUser, error: createAuthError } = await supabaseAdmin.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      user_metadata: { name },
      app_metadata: { role: dbRole },
    })

    if (createAuthError) {
      return res.status(400).json({ message: createAuthError.message })
    }

    const createdUser = authUser.user

    const { data, error } = await supabaseAdmin
      .from('profiles')
      .insert([{
        id: createdUser.id,
        name,
        email,
        role: dbRole,
        status,
      }])
      .select()
      .single()

    if (error) {
      await supabaseAdmin.auth.admin.deleteUser(createdUser.id, false)
      return res.status(500).json({ message: error.message })
    }

    await supabaseAdmin.from('audit_logs').insert([{
      actor: req.user.email,
      role: req.user.role,
      action: `Created user ${email}`,
      entity: createdUser.id,
    }])

    return res.status(201).json({ data })
  } catch (err) {
    return res.status(500).json({ message: 'Server error' })
  }
})

// PATCH /admin/users/:id (admin only)
router.patch('/users/:id', requireAuth, requireRole('admin'), async (req, res) => {
  try {
    const { name, email, password, role, status } = req.body
    const dbRole = role !== undefined ? toDbRole(role) : undefined

    const updates = {}
    if (name !== undefined) updates.name = name
    if (email !== undefined) updates.email = email
    if (dbRole !== undefined) updates.role = dbRole
    if (status !== undefined) updates.status = status

    const { data: existingUser, error: fetchError } = await supabaseAdmin
      .from('profiles')
      .select('id, email, role, status, name')
      .eq('id', req.params.id)
      .maybeSingle()

    if (fetchError) {
      return res.status(500).json({ message: fetchError.message })
    }

    if (!existingUser) {
      return res.status(404).json({ message: 'User not found' })
    }

    const authUpdates = {}
    if (email !== undefined) authUpdates.email = email
    if (password) authUpdates.password = password
    if (dbRole !== undefined) authUpdates.app_metadata = { role: dbRole }
    if (name !== undefined) authUpdates.user_metadata = { name }

    if (Object.keys(authUpdates).length > 0) {
      const { error: authError } = await supabaseAdmin.auth.admin.updateUserById(req.params.id, authUpdates)
      if (authError) {
        return res.status(400).json({ message: authError.message })
      }
    }

    const { data, error } = await supabaseAdmin
      .from('profiles')
      .update(updates)
      .eq('id', req.params.id)
      .select()
      .single()

    if (error) return res.status(500).json({ message: error.message })

    await supabaseAdmin.from('audit_logs').insert([{
      actor: req.user.email,
      role: req.user.role,
      action: `Updated user ${req.params.id}`,
      entity: req.params.id,
    }])

    return res.json({ data })
  } catch (err) {
    return res.status(500).json({ message: 'Server error' })
  }
})

// POST /admin/users/:id/role (admin only, backwards compatible)
router.post('/users/:id/role', requireAuth, requireRole('admin'), async (req, res) => {
  try {
    const { role } = req.body
    const dbRole = toDbRole(role)
    const { error } = await supabaseAdmin.auth.admin.updateUserById(req.params.id, {
      app_metadata: { role: dbRole },
    })

    if (error) return res.status(500).json({ message: error.message })

    await supabaseAdmin
      .from('profiles')
      .update({ role: dbRole })
      .eq('id', req.params.id)

    await supabaseAdmin.from('audit_logs').insert([{
      actor: req.user.email,
      role: req.user.role,
      action: `Updated user role to ${role}`,
      entity: req.params.id,
    }])

    return res.json({ message: 'Role updated successfully' })
  } catch (err) {
    return res.status(500).json({ message: 'Server error' })
  }
})

// GET /admin/audit-logs (admin only)
router.get('/audit-logs', requireAuth, requireRole('admin'), async (req, res) => {
  try {
    const { data, error } = await supabaseAdmin
      .from('audit_logs')
      .select('*')
      .order('created_at', { ascending: false })

    if (error) return res.status(500).json({ message: error.message })
    return res.json({ data })
  } catch (err) {
    return res.status(500).json({ message: 'Server error' })
  }
})

// GET /admin/transactions (admin only)
router.get('/transactions', requireAuth, requireRole('admin'), async (req, res) => {
  try {
    const { data, error } = await supabaseAdmin
      .from('transactions')
      .select('*')
      .order('created_at', { ascending: false })

    if (error) return res.status(500).json({ message: error.message })

    const orderIds = [...new Set((data || []).map((txn) => txn.order_id).filter(Boolean))]
    let orderMap = {}

    if (orderIds.length > 0) {
      const { data: orders, error: ordersError } = await supabaseAdmin
        .from('orders')
        .select('id, status, created_at')
        .in('id', orderIds)

      if (!ordersError) {
        orderMap = Object.fromEntries((orders || []).map((order) => [order.id, order]))
      }
    }

    return res.json({
      data: (data || []).map((txn) => ({
        ...txn,
        order_status: orderMap[txn.order_id]?.status || txn.status,
      })),
    })
  } catch (err) {
    return res.status(500).json({ message: 'Server error' })
  }
})

// GET /admin/approvals (staff + admin)
router.get('/approvals', requireAuth, requireRole('staff', 'admin'), async (req, res) => {
  try {
    const { data, error } = await supabaseAdmin
      .from('approvals')
      .select('*')
      .order('created_at', { ascending: false })

    if (error) return res.status(500).json({ message: error.message })
    return res.json({ data })
  } catch (err) {
    return res.status(500).json({ message: 'Server error' })
  }
})

// PATCH /admin/approvals/:id (staff + admin)
router.patch('/approvals/:id', requireAuth, requireRole('staff', 'admin'), async (req, res) => {
  try {
    const { status } = req.body
    const { data, error } = await supabaseAdmin
      .from('approvals')
      .update({ status })
      .eq('id', req.params.id)
      .select()
      .single()

    if (error) return res.status(500).json({ message: error.message })

    await supabaseAdmin.from('audit_logs').insert([{
      actor: req.user.email,
      role: req.user.role,
      action: `${status} order customization`,
      entity: `Order #${data.order_id}`,
    }])

    return res.json({ data })
  } catch (err) {
    return res.status(500).json({ message: 'Server error' })
  }
})

module.exports = router
