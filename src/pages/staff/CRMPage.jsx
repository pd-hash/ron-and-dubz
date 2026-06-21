import { useEffect, useState } from 'react'
import StaffSidebar from '../../components/common/StaffSidebar'
import { orderService, userService } from '../../services'
import useAuthStore from '../../store/authStore'

function getSegment(totalSpent) {
  if (totalSpent >= 30000) return { label: 'Regular', color: 'bg-blue-100 text-blue-600' }
  return { label: 'New', color: 'bg-green-100 text-green-600' }
}

function normalizeCustomer(user) {
  return {
    id: user.id,
    name: user.name || user.full_name || user.email,
    email: user.email,
    role: user.role === 'user' ? 'customer' : (user.role || 'customer'),
    status: user.status || 'Active',
    createdAt: user.created_at ? new Date(user.created_at) : null,
  }
}

function normalizeOrder(order) {
  return {
    id: order.id,
    orderCode: order.order_code || `ORD-${String(order.id).slice(-4).toUpperCase()}`,
    customer: order.customer_name || order.customer_email || order.customer || '',
    total: Number(order.total ?? 0),
    date: order.created_at ? new Date(order.created_at).toLocaleDateString() : order.date || '-',
    status: order.status || 'Pending',
    items: order.order_items?.length ?? order.items ?? 0,
    delivery: order.delivery_type || order.delivery || 'Standard Delivery',
  }
}

function CRMPage() {
  const { token } = useAuthStore()
  const [customers, setCustomers] = useState([])
  const [orders, setOrders] = useState([])
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('All')
  const [expanded, setExpanded] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true)
      const [usersRes, ordersRes] = await Promise.all([
        userService.getCustomers(token),
        orderService.getAllAdmin(token),
      ])

      if (usersRes.data) {
        setCustomers(usersRes.data.map(normalizeCustomer))
      }

      if (ordersRes.data) {
        setOrders(ordersRes.data.map(normalizeOrder))
      }

      setLoading(false)
    }

    fetchData()
  }, [token])

  const customerData = customers.map((c) => {
    const customerOrders = orders.filter((o) => (
      o.customer === c.name || o.customer === c.email
    ))
    const totalSpent = customerOrders.reduce((sum, o) => sum + o.total, 0)
    const segment = getSegment(totalSpent)
    return { ...c, orders: customerOrders, totalSpent, segment }
  })

  const filtered = customerData.filter((c) => {
    const matchSearch = c.name.toLowerCase().includes(search.toLowerCase()) ||
      c.email.toLowerCase().includes(search.toLowerCase())
    const matchFilter = filter === 'All' || c.segment.label === filter
    return matchSearch && matchFilter
  })

  const total = customerData.length
  const regular = customerData.filter((c) => c.segment.label === 'Regular').length
  const newCount = customerData.filter((c) => c.segment.label === 'New').length
  const lowCount = orders.filter((o) => o.status !== 'Delivered').length

  return (
    <div className="flex min-h-screen bg-[#F5F0E8]">
      <StaffSidebar />

      <div className="flex-1 p-8">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-[#1C1F2E]">Customer Relationship Management</h1>
          <p className="text-sm text-gray-400">Manage your customer base and view their order history</p>
        </div>

        <div className="flex gap-4 mb-6">
          {[
            { label: 'Total Customers', value: total, tag: 'All', color: 'bg-white' },
            { label: 'Regular Customers', value: regular, tag: 'Regular', color: 'bg-blue-50' },
            { label: 'New Customers', value: newCount, tag: 'New', color: 'bg-green-50' },
          ].map((stat) => (
            <button key={stat.tag} onClick={() => setFilter(stat.tag)}
              className={`flex-1 rounded-2xl p-4 text-left border-2 transition-colors
                ${filter === stat.tag ? 'border-[#B8860B]' : 'border-transparent'} ${stat.color}`}>
              <p className="text-sm text-gray-400">{stat.label}</p>
              <p className="text-2xl font-bold text-[#1C1F2E]">{stat.value}</p>
              <span className={`text-xs px-2 py-0.5 rounded-full font-medium mt-1 inline-block
                ${stat.tag === 'Regular' ? 'bg-blue-100 text-blue-600' :
                  stat.tag === 'New' ? 'bg-green-100 text-green-600' : 'bg-gray-100 text-gray-600'}`}>
                {stat.tag}
              </span>
            </button>
          ))}
        </div>

        <div className="bg-white rounded-2xl p-4 mb-6 border border-amber-200">
          <p className="text-sm font-medium text-[#1C1F2E] mb-1">Customer Registry</p>
          <p className="text-sm text-gray-500">
            Showing {total} registered customers and {lowCount} active order records from the system.
          </p>
        </div>

        <div className="bg-white rounded-2xl p-6">
          <input
            type="text"
            placeholder="Search customers by name or email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="border border-gray-200 rounded-xl px-4 py-2 text-sm outline-none focus:border-[#B8860B] w-80 mb-4"
          />

          {loading ? (
            <div className="text-center py-12 text-gray-400">Loading customers...</div>
          ) : (
            <div className="flex flex-col gap-3">
              {filtered.map((customer) => (
                <div key={customer.id}>
                  <div
                    onClick={() => setExpanded(expanded === customer.id ? null : customer.id)}
                    className="flex items-center justify-between p-4 rounded-xl hover:bg-gray-50 cursor-pointer border border-gray-100"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-full bg-[#1C1F2E] text-white flex items-center justify-center font-bold text-sm">
                        {customer.name.charAt(0)}
                      </div>
                      <div>
                        <p className="font-medium text-[#1C1F2E] text-sm">{customer.name}</p>
                        <p className="text-xs text-gray-400">{customer.email}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-8 text-sm">
                      <div className="text-center">
                        <p className="text-xs text-gray-400">Orders</p>
                        <p className="font-bold text-[#1C1F2E]">{customer.orders.length}</p>
                      </div>
                      <div className="text-center">
                        <p className="text-xs text-gray-400">Total Spent</p>
                        <p className="font-bold text-[#1C1F2E]">PHP {customer.totalSpent.toLocaleString()}</p>
                      </div>
                      <span className={`text-xs px-2 py-1 rounded-full font-medium ${customer.segment.color}`}>
                        {customer.segment.label}
                      </span>
                      <span className="text-gray-300">{expanded === customer.id ? '▲' : '▼'}</span>
                    </div>
                  </div>

                  {expanded === customer.id && (
                    <div className="mt-1 ml-12 bg-gray-50 rounded-xl p-4">
                      {customer.orders.length === 0 ? (
                        <p className="text-sm text-gray-400">No orders yet.</p>
                      ) : (
                        <table className="w-full text-sm">
                          <thead>
                            <tr className="text-xs text-gray-400 text-left border-b border-gray-200">
                              <th className="pb-2">Order ID</th>
                              <th className="pb-2">Date</th>
                              <th className="pb-2">Items</th>
                              <th className="pb-2">Total</th>
                              <th className="pb-2">Status</th>
                            </tr>
                          </thead>
                          <tbody>
                            {customer.orders.map((order) => (
                              <tr key={order.id} className="border-b border-gray-100">
                                <td className="py-2 font-medium text-[#1C1F2E]">{order.orderCode}</td>
                                <td className="py-2 text-gray-500">{order.date}</td>
                                <td className="py-2 text-gray-500">{order.items}</td>
                                <td className="py-2 text-gray-500">PHP {order.total.toLocaleString()}</td>
                                <td className="py-2">
                                  <span className={`text-xs px-2 py-0.5 rounded-full font-medium
                                    ${order.status === 'Delivered' ? 'bg-green-100 text-green-600' :
                                      order.status === 'Shipping' ? 'bg-blue-100 text-blue-600' :
                                      order.status === 'Manufacturing' ? 'bg-purple-100 text-purple-600' :
                                      'bg-yellow-100 text-yellow-600'}`}>
                                    {order.status}
                                  </span>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default CRMPage
