import { useEffect, useState } from 'react'
import CustomerNavbar from '../../components/common/CustomerNavbar'
import { orderService } from '../../services'
import useAuthStore from '../../store/authStore'

function normalizeOrder(order) {
  return {
    id: order.id,
    orderCode: order.order_code || `ORD-${String(order.id).slice(-4).toUpperCase()}`,
    status: order.status || 'Pending',
    total: Number(order.total ?? 0),
    deliveryType: order.delivery_type || 'Standard Delivery',
    paymentMethod: order.payment_method || 'COD',
    address: order.address || '-',
    createdAt: order.created_at ? new Date(order.created_at) : null,
    items: order.order_items || [],
  }
}

function MyOrdersPage() {
  const { token } = useAuthStore()
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchOrders = async () => {
      setLoading(true)
      const res = await orderService.getAll(token)
      if (res.data) setOrders(res.data.map(normalizeOrder))
      setLoading(false)
    }

    fetchOrders()
  }, [token])

  return (
    <div className="min-h-screen bg-[#F5F0E8]">
      <CustomerNavbar />

      <div className="max-w-6xl mx-auto px-8 py-12">
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-[#1C1F2E]">My Orders</h1>
          <p className="text-sm text-gray-400">Your placed orders and their current status.</p>
        </div>

        {loading ? (
          <div className="bg-white rounded-2xl p-8 text-center text-gray-400">Loading your orders...</div>
        ) : orders.length === 0 ? (
          <div className="bg-white rounded-2xl p-8 text-center">
            <p className="text-gray-400">You have not placed any orders yet.</p>
          </div>
        ) : (
          <div className="flex flex-col gap-4">
            {orders.map((order) => (
              <div key={order.id} className="bg-white rounded-2xl p-6">
                <div className="flex items-center justify-between gap-4 mb-4">
                  <div>
                    <p className="text-xs text-gray-400">Order ID</p>
                    <p className="font-bold text-[#1C1F2E]">{order.orderCode}</p>
                    <p className="text-xs text-gray-400">{order.id.slice(0, 8)}</p>
                  </div>
                  <span className={`text-xs px-2 py-1 rounded-full font-medium
                    ${order.status === 'Delivered' ? 'bg-green-100 text-green-600' :
                      order.status === 'Shipping' ? 'bg-blue-100 text-blue-600' :
                      order.status === 'Manufacturing' ? 'bg-purple-100 text-purple-600' :
                      'bg-yellow-100 text-yellow-600'}`}>
                    {order.status}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-4 text-sm text-gray-500 mb-4">
                  <p><span className="font-medium text-[#1C1F2E]">Date:</span> {order.createdAt ? order.createdAt.toLocaleString() : '-'}</p>
                  <p><span className="font-medium text-[#1C1F2E]">Payment:</span> {order.paymentMethod}</p>
                  <p><span className="font-medium text-[#1C1F2E]">Delivery:</span> {order.deliveryType}</p>
                  <p><span className="font-medium text-[#1C1F2E]">Total:</span> PHP {order.total.toLocaleString()}</p>
                  <p className="col-span-2"><span className="font-medium text-[#1C1F2E]">Address:</span> {order.address}</p>
                </div>

                <div className="border-t border-gray-100 pt-4">
                  <p className="text-sm font-medium text-[#1C1F2E] mb-3">Items</p>
                  <div className="flex flex-col gap-2">
                    {order.items.map((item) => (
                      <div key={item.id || `${item.product_name}-${item.quantity}`} className="flex items-center justify-between text-sm">
                        <div>
                          <p className="font-medium text-[#1C1F2E]">{item.product_name || item.name}</p>
                          <p className="text-xs text-gray-400">Qty: {item.quantity}</p>
                        </div>
                        <p className="font-medium text-[#1C1F2E]">PHP {(Number(item.price || 0) * Number(item.quantity || 0)).toLocaleString()}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export default MyOrdersPage
