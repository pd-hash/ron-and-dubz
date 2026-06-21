import { useEffect, useState } from 'react'
import StaffSidebar from '../../components/common/StaffSidebar'
import { orderService } from '../../services'
import useAuthStore from '../../store/authStore'

const statusColor = (status) => {
  if (status === 'Delivered') return 'bg-green-100 text-green-600'
  if (status === 'Shipping') return 'bg-blue-100 text-blue-600'
  if (status === 'Manufacturing') return 'bg-purple-100 text-purple-600'
  return 'bg-yellow-100 text-yellow-600'
}

const normalizeOrder = (order) => ({
  id: order.id,
  orderCode: order.order_code || `ORD-${String(order.id).slice(-4).toUpperCase()}`,
  date: order.created_at ? new Date(order.created_at).toLocaleString() : order.date || '-',
  customer: order.customer_name || order.customer || 'Guest',
  items: order.order_items?.length ?? order.items ?? 0,
  total: Number(order.total ?? 0),
  status: order.status || 'Pending',
})

function TransactionRecordPage() {
  const { token } = useAuthStore()
  const [orders, setOrders] = useState([])
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchOrders = async () => {
      setLoading(true)
      const res = await orderService.getAllAdmin(token)
      if (res.data) setOrders(res.data.map(normalizeOrder))
      setLoading(false)
    }

    fetchOrders()
  }, [token])

  const filtered = orders.filter((o) =>
    o.orderCode.toLowerCase().includes(search.toLowerCase()) ||
    o.id.toLowerCase().includes(search.toLowerCase()) ||
    o.customer.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className="flex min-h-screen bg-[#F5F0E8]">
      <StaffSidebar />

      <div className="flex-1 p-8">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-[#1C1F2E]">Transaction Record</h1>
          <p className="text-sm text-gray-400">Daily operational log of all customer orders and fulfillment status.</p>
        </div>

        <div className="bg-white rounded-2xl p-6">
          <input
            type="text"
            placeholder="Search by Order ID or Customer..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="border border-gray-200 rounded-xl px-4 py-2 text-sm outline-none focus:border-[#B8860B] w-80 mb-6"
          />

          {loading ? (
            <div className="text-center py-12 text-gray-400">Loading records...</div>
          ) : (
            <table className="w-full">
              <thead>
                <tr className="text-left text-xs text-gray-400 border-b border-gray-100">
                  <th className="pb-3">Order ID</th>
                  <th className="pb-3">Date</th>
                  <th className="pb-3">Customer</th>
                  <th className="pb-3">Items</th>
                  <th className="pb-3">Total</th>
                  <th className="pb-3">Fulfillment Status</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((order) => (
                  <tr key={order.id} className="border-b border-gray-50 hover:bg-gray-50">
                    <td className="py-3 text-sm font-medium text-[#1C1F2E]">
                      <div>
                        <p>{order.orderCode}</p>
                        <p className="text-xs text-gray-400">{order.id.slice(0, 8)}</p>
                      </div>
                    </td>
                    <td className="py-3 text-sm text-gray-500">{order.date}</td>
                    <td className="py-3 text-sm text-gray-500">{order.customer}</td>
                    <td className="py-3 text-sm text-gray-500">{order.items}</td>
                    <td className="py-3 text-sm text-gray-500">PHP {order.total.toLocaleString()}</td>
                    <td className="py-3">
                      <span className={`text-xs px-2 py-1 rounded-full font-medium ${statusColor(order.status)}`}>
                        {order.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  )
}

export default TransactionRecordPage
