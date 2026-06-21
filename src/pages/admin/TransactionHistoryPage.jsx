import { useEffect, useMemo, useState } from 'react'
import AdminSidebar from '../../components/common/AdminSidebar'
import { transactionService } from '../../services'
import useAuthStore from '../../store/authStore'

const statusColor = (status) => {
  if (status === 'Completed') return 'bg-green-100 text-green-600'
  if (status === 'Pending') return 'bg-yellow-100 text-yellow-600'
  if (status === 'Manufacturing') return 'bg-purple-100 text-purple-600'
  return 'bg-red-100 text-red-500'
}

function normalizeTransaction(txn) {
  const timestamp = txn.created_at ? new Date(txn.created_at) : (txn.date ? new Date(txn.date) : null)

  return {
    id: txn.id,
    timestamp,
    date: timestamp ? timestamp.toLocaleString() : txn.date || '-',
    customer: txn.customer_name || txn.customer || 'Unknown',
    method: txn.method || txn.payment_method || '-',
    amount: Number(txn.amount ?? 0),
    status: txn.order_status || txn.status || 'Pending',
  }
}

const quoteCsv = (value) => `"${String(value ?? '').replaceAll('"', '""')}"`

const startOfDay = (date) => new Date(date.getFullYear(), date.getMonth(), date.getDate())
const endOfDay = (date) => new Date(date.getFullYear(), date.getMonth(), date.getDate(), 23, 59, 59, 999)

const startOfWeek = (date) => {
  const result = startOfDay(date)
  result.setDate(result.getDate() - result.getDay())
  return result
}

const endOfWeek = (date) => {
  const result = startOfWeek(date)
  result.setDate(result.getDate() + 6)
  return endOfDay(result)
}

const startOfMonth = (date) => new Date(date.getFullYear(), date.getMonth(), 1)
const endOfMonth = (date) => new Date(date.getFullYear(), date.getMonth() + 1, 0, 23, 59, 59, 999)
const startOfYear = (date) => new Date(date.getFullYear(), 0, 1)
const endOfYear = (date) => new Date(date.getFullYear(), 11, 31, 23, 59, 59, 999)

const getPeriodBounds = (period, customStart, customEnd) => {
  const now = new Date()

  if (period === 'day') return { start: startOfDay(now), end: endOfDay(now) }
  if (period === 'week') return { start: startOfWeek(now), end: endOfWeek(now) }
  if (period === 'month') return { start: startOfMonth(now), end: endOfMonth(now) }
  if (period === 'year') return { start: startOfYear(now), end: endOfYear(now) }
  if (period === 'custom' && customStart && customEnd) {
    return { start: new Date(`${customStart}T00:00:00`), end: new Date(`${customEnd}T23:59:59.999`) }
  }

  return { start: null, end: null }
}

const formatRangeLabel = (period, start, end) => {
  if (period === 'all') return 'All time'
  if (period === 'day') return 'Today'
  if (period === 'week') return 'This week'
  if (period === 'month') return 'This month'
  if (period === 'year') return 'This year'
  if (period === 'custom' && start && end) {
    return `${new Date(`${start}T00:00:00`).toLocaleDateString()} - ${new Date(`${end}T00:00:00`).toLocaleDateString()}`
  }
  return 'Custom range'
}

function TransactionHistoryPage() {
  const { token } = useAuthStore()
  const [search, setSearch] = useState('')
  const [transactions, setTransactions] = useState([])
  const [loading, setLoading] = useState(true)
  const [period, setPeriod] = useState('month')
  const [customStart, setCustomStart] = useState('')
  const [customEnd, setCustomEnd] = useState('')
  const [statusFilter, setStatusFilter] = useState('All')

  useEffect(() => {
    const fetchTransactions = async () => {
      setLoading(true)
      const res = await transactionService.getAll(token)
      if (res.data) setTransactions(res.data.map(normalizeTransaction))
      setLoading(false)
    }

    fetchTransactions()
  }, [token])

  const { start, end } = getPeriodBounds(period, customStart, customEnd)

  const filtered = useMemo(() => {
    return transactions.filter((txn) => {
      const dateOk = !start || !end || !txn.timestamp || (txn.timestamp >= start && txn.timestamp <= end)
      const searchOk = txn.id.toLowerCase().includes(search.toLowerCase()) || txn.customer.toLowerCase().includes(search.toLowerCase())
      const statusOk = statusFilter === 'All' || txn.status === statusFilter
      return dateOk && searchOk && statusOk
    }).sort((a, b) => (b.timestamp?.getTime?.() || 0) - (a.timestamp?.getTime?.() || 0))
  }, [transactions, search, statusFilter, start, end])

  const totalRevenue = filtered.reduce((sum, t) => sum + t.amount, 0)
  const pending = filtered.filter((t) => t.status === 'Pending').reduce((sum, t) => sum + t.amount, 0)
  const refunds = filtered.filter((t) => t.status === 'Refunded').reduce((sum, t) => sum + t.amount, 0)

  const exportRows = filtered.map((t) => [
    t.id,
    t.date,
    t.timestamp ? t.timestamp.getFullYear() : 'N/A',
    t.timestamp ? t.timestamp.toLocaleString('en-US', { month: 'long' }) : 'N/A',
    t.timestamp ? `W${String(Math.ceil(((t.timestamp.getDate() + 6 - t.timestamp.getDay()) / 7))).padStart(2, '0')}` : 'N/A',
    t.customer,
    t.method,
    t.amount,
    t.status,
  ])

  const handleExport = () => {
    const csv = [
      ['Transaction ID', 'Date', 'Year', 'Month', 'Week', 'Customer', 'Method', 'Amount', 'Status'],
      ...exportRows,
    ].map((row) => row.map(quoteCsv).join(',')).join('\r\n')

    const blob = new Blob(['\uFEFF', csv], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `transactions-${period}.csv`
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="flex min-h-screen bg-[#F5F0E8]">
      <AdminSidebar />

      <div className="flex-1 p-8">
        <div className="flex items-start justify-between gap-4 mb-6">
          <div>
            <h1 className="text-2xl font-bold text-[#1C1F2E]">Shop Transaction History</h1>
            <p className="text-sm text-gray-400">Filtered by date, search, and payment status.</p>
          </div>
          <button
            onClick={handleExport}
            className="flex items-center gap-2 border border-gray-200 bg-white rounded-xl px-4 py-2 text-sm text-gray-600 hover:bg-gray-50"
          >
            Export CSV
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2 mb-6">
          {['day', 'week', 'month', 'year', 'all', 'custom'].map((item) => (
            <button
              key={item}
              onClick={() => setPeriod(item)}
              className={`px-4 py-2 rounded-full text-sm font-medium transition-colors capitalize
                ${period === item ? 'bg-[#1C1F2E] text-white' : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50'}`}
            >
              {item}
            </button>
          ))}

          {period === 'custom' && (
            <div className="flex flex-wrap items-center gap-2">
              <input
                type="date"
                value={customStart}
                onChange={(e) => setCustomStart(e.target.value)}
                className="border border-gray-200 rounded-xl px-3 py-2 text-sm outline-none focus:border-[#B8860B] bg-white"
              />
              <span className="text-sm text-gray-400">to</span>
              <input
                type="date"
                value={customEnd}
                onChange={(e) => setCustomEnd(e.target.value)}
                className="border border-gray-200 rounded-xl px-3 py-2 text-sm outline-none focus:border-[#B8860B] bg-white"
              />
            </div>
          )}
        </div>

        <div className="grid grid-cols-4 gap-4 mb-6">
          {[
            { label: 'Total Revenue', value: `PHP ${totalRevenue.toLocaleString()}`, sub: 'Selected period total', color: 'text-green-500' },
            { label: 'Pending Funds', value: `PHP ${pending.toLocaleString()}`, sub: 'Awaiting clearance', color: 'text-yellow-500' },
            { label: 'Refunds', value: `PHP ${refunds.toLocaleString()}`, sub: 'Refunded transactions', color: 'text-red-500' },
            { label: 'Records', value: filtered.length, sub: formatRangeLabel(period, customStart, customEnd), color: 'text-blue-500' },
          ].map((card) => (
            <div key={card.label} className="bg-white rounded-2xl p-4">
              <p className="text-xs text-gray-400 mb-1">{card.label}</p>
              <p className="text-xl font-bold text-[#1C1F2E]">{card.value}</p>
              <p className={`text-xs mt-1 ${card.color}`}>{card.sub}</p>
            </div>
          ))}
        </div>

        <div className="bg-white rounded-2xl p-6">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
            <input
              type="text"
              placeholder="Search by Transaction ID or Customer..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="border border-gray-200 rounded-xl px-4 py-2 text-sm outline-none focus:border-[#B8860B] w-80"
            />

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="border border-gray-200 rounded-xl px-4 py-2 text-sm outline-none focus:border-[#B8860B] bg-white"
            >
              <option value="All">All Statuses</option>
              <option value="Completed">Completed</option>
              <option value="Pending">Pending</option>
              <option value="Manufacturing">Manufacturing</option>
              <option value="Refunded">Refunded</option>
            </select>
          </div>

          {loading ? (
            <div className="text-center py-12 text-gray-400">Loading transactions...</div>
          ) : (
            <table className="w-full">
              <thead>
                <tr className="text-left text-xs text-gray-400 border-b border-gray-100">
                  <th className="pb-3">Transaction ID</th>
                  <th className="pb-3">Date & Time</th>
                  <th className="pb-3">Customer</th>
                  <th className="pb-3">Method</th>
                  <th className="pb-3">Amount</th>
                  <th className="pb-3">Status</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((txn) => (
                  <tr key={txn.id} className="border-b border-gray-50 hover:bg-gray-50">
                    <td className="py-3 text-sm font-medium text-[#1C1F2E]">{txn.id}</td>
                    <td className="py-3 text-sm text-gray-500">{txn.date}</td>
                    <td className="py-3 text-sm text-gray-500">{txn.customer}</td>
                    <td className="py-3 text-sm text-gray-500">{txn.method}</td>
                    <td className="py-3 text-sm font-medium text-[#1C1F2E]">PHP {txn.amount.toLocaleString()}</td>
                    <td className="py-3">
                      <span className={`text-xs px-2 py-1 rounded-full font-medium ${statusColor(txn.status)}`}>
                        {txn.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {!loading && filtered.length === 0 && (
            <div className="py-10 text-center text-gray-400">No transactions match the selected filters.</div>
          )}
        </div>
      </div>
    </div>
  )
}

export default TransactionHistoryPage
