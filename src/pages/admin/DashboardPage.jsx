import { useEffect, useMemo, useState } from 'react'
import AdminSidebar from '../../components/common/AdminSidebar'
import { orderService, productService, transactionService, userService } from '../../services'
import useAuthStore from '../../store/authStore'
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts'

const COLORS = ['#22C55E', '#3B82F6', '#A855F7', '#F59E0B']

const normalizeOrderStatus = (order) => order.status || 'Pending'

const parseDate = (value) => {
  if (!value) return null
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? null : date
}

const monthKey = (date) => date.toLocaleString('en-US', { month: 'short', year: 'numeric' })

const buildMonthlySeries = (items, valueKey) => {
  const map = new Map()

  items.forEach((item) => {
    const date = parseDate(item.created_at || item.date || item.createdAt || item.last_login || item.lastLogin)
    if (!date) return
    const key = date.toISOString().slice(0, 7)
    const existing = map.get(key) || {
      month: monthKey(date),
      value: 0,
      order: date.getFullYear() * 12 + date.getMonth(),
    }
    existing.value += Number(item[valueKey] ?? 1)
    map.set(key, existing)
  })

  return [...map.values()]
    .sort((a, b) => a.order - b.order)
    .map(({ month, value }) => ({ month, [valueKey]: value }))
}

const buildCustomerGrowth = (users) => {
  const map = new Map()

  users.forEach((user) => {
    const date = parseDate(user.created_at || user.last_login || user.lastLogin)
    if (!date) return
    const key = date.toISOString().slice(0, 7)
    const existing = map.get(key) || {
      month: monthKey(date),
      customers: 0,
      order: date.getFullYear() * 12 + date.getMonth(),
    }
    existing.customers += 1
    map.set(key, existing)
  })

  const series = [...map.values()]
    .sort((a, b) => a.order - b.order)
    .map(({ month, customers }) => ({ month, customers }))
  return series.length > 0 ? series : [{ month: 'Current', customers: users.length }]
}

function StatCard({ label, value, icon, change, positive }) {
  return (
    <div className="bg-white rounded-2xl p-6 flex items-start justify-between">
      <div>
        <p className="text-sm text-gray-400 mb-1">{label}</p>
        <p className="text-2xl font-bold text-[#1C1F2E]">{value}</p>
        <p className={`text-xs mt-1 font-medium ${positive ? 'text-green-500' : 'text-red-500'}`}>{change}</p>
      </div>
      <div className="bg-[#F5F0E8] rounded-xl p-3 text-xl">{icon}</div>
    </div>
  )
}

function DashboardPage() {
  const { token } = useAuthStore()
  const [loading, setLoading] = useState(true)
  const [products, setProducts] = useState([])
  const [orders, setOrders] = useState([])
  const [transactions, setTransactions] = useState([])
  const [users, setUsers] = useState([])

  useEffect(() => {
    const fetchDashboard = async () => {
      setLoading(true)
      const [productsRes, ordersRes, transactionsRes, usersRes] = await Promise.all([
        productService.getAll(token),
        orderService.getAllAdmin(token),
        transactionService.getAll(token),
        userService.getAllAdmin(token),
      ])

      if (productsRes.data) setProducts(productsRes.data)
      if (ordersRes.data) setOrders(ordersRes.data)
      if (transactionsRes.data) setTransactions(transactionsRes.data)
      if (usersRes.data) setUsers(usersRes.data)
      setLoading(false)
    }

    fetchDashboard()
  }, [token])

  const normalizedTransactions = useMemo(
    () => transactions.map((txn) => ({
      ...txn,
      amount: Number(txn.amount ?? 0),
      status: txn.status || 'Pending',
      createdAt: parseDate(txn.created_at || txn.date),
    })),
    [transactions]
  )

  const totalRevenue = normalizedTransactions
    .filter((t) => t.status === 'Completed')
    .reduce((sum, t) => sum + t.amount, 0)

  const totalOrders = orders.length
  const activeCustomers = users.filter((u) => (u.role || 'customer') === 'customer' || u.role === 'user').length
  const productsInStock = products.filter((p) => Number(p.stock ?? 0) > 0).length
  const lowStockProducts = products.filter((p) => Number(p.stock ?? 0) > 0 && Number(p.stock ?? 0) <= 3)
  const outOfStockProducts = products.filter((p) => Number(p.stock ?? 0) <= 0)
  const topProducts = [...products].sort((a, b) => Number(b.price ?? 0) - Number(a.price ?? 0)).slice(0, 3)

  const orderStatusData = ['Delivered', 'Shipping', 'Manufacturing', 'Pending'].map((status) => ({
    name: status,
    value: orders.filter((order) => normalizeOrderStatus(order) === status).length,
  }))

  const revenueData = useMemo(() => buildMonthlySeries(normalizedTransactions, 'amount'), [normalizedTransactions])
  const customerGrowthData = useMemo(() => buildCustomerGrowth(users), [users])

  return (
    <div className="flex min-h-screen bg-[#F5F0E8]">
      <AdminSidebar />

      <div className="flex-1 p-8">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-[#1C1F2E]">Smart Analytics</h1>
          <p className="text-sm text-gray-400">Overview of your store's performance</p>
        </div>

        {loading ? (
          <div className="bg-white rounded-2xl p-12 text-center">
            <p className="text-gray-400">Loading dashboard...</p>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-4 gap-4 mb-8">
              <StatCard label="Total Revenue" value={`PHP ${totalRevenue.toLocaleString()}`} icon="Revenue" change="Based on completed transactions" positive={true} />
              <StatCard label="Total Orders" value={totalOrders} icon="Orders" change="Fetched from current orders" positive={true} />
              <StatCard label="Active Customers" value={activeCustomers} icon="Users" change="Synced from account records" positive={true} />
              <StatCard label="Products in Stock" value={productsInStock} icon="Stock" change="Updated from inventory data" positive={true} />
            </div>

            {(lowStockProducts.length > 0 || outOfStockProducts.length > 0) && (
              <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 mb-8 flex items-center justify-between gap-4">
                <div>
                  <p className="font-medium text-[#1C1F2E]">Inventory Alert</p>
                  <p className="text-sm text-amber-700">
                    {lowStockProducts.length} item(s) are low on stock and {outOfStockProducts.length} item(s) are out of stock.
                  </p>
                </div>
                <a href="/admin/inventory" className="text-sm font-medium text-[#B8860B] hover:underline">Open inventory</a>
              </div>
            )}

            <div className="grid grid-cols-2 gap-6 mb-6">
              <div className="bg-white rounded-2xl p-6">
                <h2 className="font-bold text-[#1C1F2E] mb-4">Revenue Overview</h2>
                <ResponsiveContainer width="100%" height={200}>
                  <LineChart data={revenueData}>
                    <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                    <YAxis tick={{ fontSize: 12 }} />
                    <Tooltip formatter={(v) => `PHP ${Number(v).toLocaleString()}`} />
                    <Line type="monotone" dataKey="amount" stroke="#B8860B" strokeWidth={2} dot={false} />
                  </LineChart>
                </ResponsiveContainer>
              </div>

              <div className="bg-white rounded-2xl p-6">
                <h2 className="font-bold text-[#1C1F2E] mb-4">Orders by Status</h2>
                <ResponsiveContainer width="100%" height={200}>
                  <PieChart>
                    <Pie data={orderStatusData} cx="50%" cy="50%" innerRadius={50} outerRadius={80} dataKey="value">
                      {orderStatusData.map((_, index) => (
                        <Cell key={index} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Legend iconSize={10} wrapperStyle={{ fontSize: 12 }} />
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-6">
              <div className="bg-white rounded-2xl p-6">
                <h2 className="font-bold text-[#1C1F2E] mb-4">Customer Growth</h2>
                <ResponsiveContainer width="100%" height={180}>
                  <LineChart data={customerGrowthData}>
                    <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                    <YAxis tick={{ fontSize: 12 }} />
                    <Tooltip />
                    <Line type="monotone" dataKey="customers" stroke="#1C1F2E" strokeWidth={2} dot={false} />
                  </LineChart>
                </ResponsiveContainer>
              </div>

              <div className="bg-white rounded-2xl p-6">
                <h2 className="font-bold text-[#1C1F2E] mb-4">Top Products</h2>
                <div className="flex flex-col gap-3">
                  {topProducts.map((p, i) => (
                    <div key={p.id} className="flex items-center gap-3">
                      <span className="text-sm font-bold text-gray-300 w-4">{i + 1}</span>
                      <img src={p.image} alt={p.name} className="w-10 h-10 rounded-lg object-cover" />
                      <div className="flex-1">
                        <p className="text-sm font-medium text-[#1C1F2E]">{p.name}</p>
                        <p className="text-xs text-gray-400">{p.category}</p>
                      </div>
                      <p className="text-sm font-bold text-[#1C1F2E]">PHP {Number(p.price ?? 0).toLocaleString()}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  )
}

export default DashboardPage
