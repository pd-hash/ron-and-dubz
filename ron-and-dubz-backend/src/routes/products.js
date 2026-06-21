const express = require('express')
const router = express.Router()
const { supabaseAdmin } = require('../config/supabase')
const { requireAuth, requireRole } = require('../middleware/auth')
const defaultProducts = require('../data/defaultProducts')

const normalizeStock = (stock) => {
  const parsed = Number(stock)
  return Number.isFinite(parsed) ? parsed : 0
}

const deriveStatus = (stock) => {
  const value = normalizeStock(stock)
  if (value <= 0) return 'Out of Stock'
  if (value <= 3) return 'Limited'
  return 'In Stock'
}

const HIDDEN_PRODUCT_NAME = 'Archived Product'

const getHiddenProductId = async () => {
  const { data: existing, error: fetchError } = await supabaseAdmin
    .from('products')
    .select('id')
    .eq('name', HIDDEN_PRODUCT_NAME)
    .maybeSingle()

  if (!fetchError && existing?.id) {
    return existing.id
  }

  const { data: created, error: createError } = await supabaseAdmin
    .from('products')
    .insert([{
      name: HIDDEN_PRODUCT_NAME,
      category: 'System',
      price: 0,
      stock: 0,
      status: 'Archived',
      image: 'https://placehold.co/400x400?text=Archived',
      description: 'System placeholder for removed products.',
    }])
    .select('id')
    .single()

  if (createError) {
    throw createError
  }

  return created.id
}

const seedDefaultProducts = async () => {
  const { count, error: countError } = await supabaseAdmin
    .from('products')
    .select('id', { count: 'exact', head: true })

  if (countError) {
    return
  }

  if (Number(count || 0) > 0) {
    return
  }

  const payload = defaultProducts.map((product) => ({
    ...product,
    stock: normalizeStock(product.stock),
    status: deriveStatus(product.stock),
  }))

  await supabaseAdmin.from('products').insert(payload)
}

// GET /products
router.get('/', async (req, res) => {
  try {
    await seedDefaultProducts()

    const { data, error } = await supabaseAdmin
      .from('products')
      .select('*')
      .neq('status', 'Archived')
      .order('created_at', { ascending: false })

    if (error) return res.status(500).json({ message: error.message })
    return res.json({ data })
  } catch (err) {
    return res.status(500).json({ message: 'Server error' })
  }
})

// GET /products/featured
router.get('/featured', async (req, res) => {
  try {
    const { data, error } = await supabaseAdmin
      .from('products')
      .select('*')
      .neq('status', 'Archived')
      .neq('status', 'Out of Stock')
      .limit(4)

    if (error) return res.status(500).json({ message: error.message })
    return res.json({ data })
  } catch (err) {
    return res.status(500).json({ message: 'Server error' })
  }
})

// GET /products/search
router.get('/search', async (req, res) => {
  try {
    const { q } = req.query
    const { data, error } = await supabaseAdmin
      .from('products')
      .select('*')
      .neq('status', 'Archived')
      .ilike('name', `%${q}%`)

    if (error) return res.status(500).json({ message: error.message })
    return res.json({ data })
  } catch (err) {
    return res.status(500).json({ message: 'Server error' })
  }
})

// GET /products/:id
router.get('/:id', async (req, res) => {
  try {
    const { data, error } = await supabaseAdmin
      .from('products')
      .select('*')
      .neq('status', 'Archived')
      .eq('id', req.params.id)
      .single()

    if (error) return res.status(404).json({ message: 'Product not found' })
    return res.json({ data })
  } catch (err) {
    return res.status(500).json({ message: 'Server error' })
  }
})

// POST /products (staff only)
router.post('/', requireAuth, requireRole('staff', 'admin'), async (req, res) => {
  try {
    const { name, category, price, stock, image, description } = req.body
    const normalizedStock = normalizeStock(stock)
    const { data, error } = await supabaseAdmin
      .from('products')
      .insert([{
        name,
        category,
        price,
        stock: normalizedStock,
        status: deriveStatus(normalizedStock),
        image,
        description,
      }])
      .select()
      .single()

    if (error) return res.status(500).json({ message: error.message })
    return res.status(201).json({ data })
  } catch (err) {
    return res.status(500).json({ message: 'Server error' })
  }
})

// PUT /products/:id (staff only)
router.put('/:id', requireAuth, requireRole('staff', 'admin'), async (req, res) => {
  try {
    const { name, category, price, stock, image, description } = req.body
    const normalizedStock = normalizeStock(stock)
    const { data, error } = await supabaseAdmin
      .from('products')
      .update({
        name,
        category,
        price,
        stock: normalizedStock,
        status: deriveStatus(normalizedStock),
        image,
        description,
      })
      .eq('id', req.params.id)
      .select()
      .single()

    if (error) return res.status(500).json({ message: error.message })
    return res.json({ data })
  } catch (err) {
    return res.status(500).json({ message: 'Server error' })
  }
})

// DELETE /products/:id (staff only)
router.delete('/:id', requireAuth, requireRole('staff', 'admin'), async (req, res) => {
  try {
    const hiddenProductId = await getHiddenProductId()

    await supabaseAdmin
      .from('order_items')
      .update({ product_id: hiddenProductId })
      .eq('product_id', req.params.id)

    const { error } = await supabaseAdmin
      .from('products')
      .delete()
      .eq('id', req.params.id)

    if (error) return res.status(500).json({ message: error.message })
    return res.json({ message: 'Product deleted successfully' })
  } catch (err) {
    return res.status(500).json({ message: 'Server error' })
  }
})

module.exports = router
