const express = require('express')
const router = express.Router()
const { supabaseAdmin } = require('../config/supabase')
const { requireAuth } = require('../middleware/auth')

const toOrderCode = (order, categoryMap = {}) => {
    const firstItem = order.order_items?.[0]
    const category = categoryMap[firstItem?.product_id] || firstItem?.category || firstItem?.product_name || 'ORDER'
    const prefix = String(category)
        .replace(/[^a-z0-9]/gi, '')
        .slice(0, 3)
        .toUpperCase() || 'ORD'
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

// GET /orders (customer sees own orders)
router.get('/', requireAuth, async (req, res) => {
    try {
        const { data, error } = await supabaseAdmin
            .from('orders')
            .select('*, order_items(*)')
            .eq('customer_id', req.user.id)
            .order('created_at', { ascending: false })

        if (error) return res.status(500).json({ message: error.message })
        return res.json({ data: await enrichOrders(data || []) })
    } catch (err) {
        return res.status(500).json({ message: 'Server error' })
    }
})

// POST /orders
router.post('/', requireAuth, async (req, res) => {
    try {
        const { items, total, delivery_type, payment_method, address } = req.body

        const { data: order, error: orderError } = await supabaseAdmin
            .from('orders')
            .insert([{
                customer_id: req.user.id,
                customer_name: req.user.name || req.user.email,
                total: Number(total),
                delivery_type,
                payment_method,
                address,
                status: 'Pending',
            }])
            .select()
            .single()

        if (orderError) return res.status(500).json({ message: orderError.message })

        // Insert order items
        const orderItems = items.map((item) => ({
            order_id: order.id,
            product_id: item.id || null,
            product_name: item.name,
            quantity: item.quantity,
            price: Number(item.price),
            customization: item.customization || null,
        }))

        const { error: itemsError } = await supabaseAdmin
            .from('order_items')
            .insert(orderItems)

        if (itemsError) return res.status(500).json({ message: itemsError.message })

        const { data: productRows } = await supabaseAdmin
            .from('products')
            .select('id, category')
            .in('id', items.map((item) => item.id).filter(Boolean))

        const categoryMap = Object.fromEntries((productRows || []).map((product) => [product.id, product.category]))
        const orderCode = toOrderCode({ ...order, order_items: orderItems }, categoryMap)

        // Insert transaction
        await supabaseAdmin.from('transactions').insert([{
            order_id: order.id,
            customer_name: req.user.name || req.user.email,
            amount: total,
            method: payment_method,
            status: 'Pending',
        }])

        // Insert audit log
        await supabaseAdmin.from('audit_logs').insert([{
            actor: req.user.name || req.user.email,
            role: req.user.role,
            action: 'Placed new order',
            entity: orderCode,
        }])

        return res.status(201).json({ data: { ...order, order_code: orderCode } })
    } catch (err) {
        return res.status(500).json({ message: 'Server error' })
    }
})

// PATCH /orders/:id/status (staff only)
router.patch('/:id/status', requireAuth, async (req, res) => {
    try {
        const { status } = req.body

        const { data: existingOrder, error: existingError } = await supabaseAdmin
            .from('orders')
            .select('id, status, order_items(product_id, quantity)')
            .eq('id', req.params.id)
            .maybeSingle()

        if (existingError) return res.status(500).json({ message: existingError.message })
        if (!existingOrder) return res.status(404).json({ message: 'Order not found' })

        const { data: productRows } = await supabaseAdmin
            .from('products')
            .select('id, category')
            .in('id', (existingOrder.order_items || []).map((item) => item.product_id).filter(Boolean))

        const categoryMap = Object.fromEntries((productRows || []).map((product) => [product.id, product.category]))
        const orderCode = toOrderCode(existingOrder, categoryMap)

        const { data, error } = await supabaseAdmin
            .from('orders')
            .update({ status })
            .eq('id', req.params.id)
            .select()
            .single()

        if (error) return res.status(500).json({ message: error.message })

        if (existingOrder.status !== 'Delivered' && status === 'Delivered') {
            const items = existingOrder.order_items || []

            for (const item of items) {
                if (!item.product_id) continue

                const { data: product, error: productError } = await supabaseAdmin
                    .from('products')
                    .select('stock')
                    .eq('id', item.product_id)
                    .maybeSingle()

                if (productError || !product) {
                    continue
                }

                const nextStock = Math.max(0, Number(product.stock ?? 0) - Number(item.quantity ?? 0))

                await supabaseAdmin
                    .from('products')
                    .update({ stock: nextStock, status: nextStock <= 0 ? 'Out of Stock' : nextStock <= 3 ? 'Limited' : 'In Stock' })
                    .eq('id', item.product_id)
            }

            await supabaseAdmin
                .from('transactions')
                .update({ status: 'Completed' })
                .eq('order_id', req.params.id)
        } else {
            await supabaseAdmin
                .from('transactions')
                .update({ status })
                .eq('order_id', req.params.id)
        }

        // Audit log
        await supabaseAdmin.from('audit_logs').insert([{
            actor: req.user.name || req.user.email,
            role: req.user.role,
            action: `Changed order status to ${status}`,
            entity: orderCode,
        }])

        return res.json({ data })
    } catch (err) {
        return res.status(500).json({ message: 'Server error' })
    }
})

module.exports = router
