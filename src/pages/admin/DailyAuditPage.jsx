import { useCallback, useEffect, useState } from 'react'
import { Clock3, ChevronLeft, ChevronRight, RotateCcw } from 'lucide-react'
import AdminSidebar from '../../components/common/AdminSidebar'
import { auditService } from '../../services'
import useAuthStore from '../../store/authStore'

const roleColor = (role) => {
  if (role === 'admin') return 'bg-orange-100 text-orange-600'
  if (role === 'staff') return 'bg-blue-100 text-blue-600'
  return 'bg-gray-100 text-gray-600'
}

function normalizeLog(log) {
  return {
    id: log.id,
    actor: log.actor || log.user || 'Unknown',
    role: log.role || 'user',
    action: log.action || '-',
    entity: log.entity || '-',
    createdAt: log.created_at ? new Date(log.created_at) : (log.date ? new Date(log.date) : null),
    date: log.created_at ? new Date(log.created_at).toLocaleString() : log.date || '-',
  }
}

const toDateKey = (value) => {
  if (!value) return ''
  const date = new Date(value)
  const offset = date.getTimezoneOffset() * 60000
  return new Date(date.getTime() - offset).toISOString().slice(0, 10)
}

const todayKey = () => toDateKey(new Date())

function DailyAuditPage() {
  const { token } = useAuthStore()
  const [search, setSearch] = useState('')
  const [logs, setLogs] = useState([])
  const [loading, setLoading] = useState(true)
  const [selectedDate, setSelectedDate] = useState(todayKey())

  const fetchLogs = useCallback(async () => {
    setLoading(true)
    const res = await auditService.getAll(token)
    if (res.data) setLogs(res.data.map(normalizeLog))
    setLoading(false)
  }, [token])

  useEffect(() => {
    const timeout = setTimeout(() => {
      void fetchLogs()
    }, 0)

    return () => clearTimeout(timeout)
  }, [fetchLogs])

  useEffect(() => {
    const timer = setInterval(() => {
      const currentToday = todayKey()
      if (currentToday !== selectedDate) {
        setSelectedDate(currentToday)
        void fetchLogs()
      }
    }, 60 * 1000)

    return () => clearInterval(timer)
  }, [fetchLogs, selectedDate])

  const shiftDate = (days) => {
    const date = new Date(`${selectedDate}T00:00:00`)
    date.setDate(date.getDate() + days)
    setSelectedDate(toDateKey(date))
  }

  const filtered = logs.filter((log) =>
    (!log.createdAt || toDateKey(log.createdAt) === selectedDate) &&
    (
      log.actor.toLowerCase().includes(search.toLowerCase()) ||
      log.action.toLowerCase().includes(search.toLowerCase()) ||
      log.entity.toLowerCase().includes(search.toLowerCase())
    )
  )

  return (
    <div className="flex min-h-screen bg-[#F5F0E8]">
      <AdminSidebar />

      <div className="flex-1 p-8">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-[#1C1F2E]">Daily Audit Log</h1>
          <p className="text-sm text-gray-400">Chronological record of all system activities and changes.</p>
        </div>

        <div className="bg-white rounded-2xl p-6">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
            <input
              type="text"
              placeholder="Search by actor, action, or entity..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="border border-gray-200 rounded-xl px-4 py-2 text-sm outline-none focus:border-[#B8860B] w-96"
            />
            <div className="flex items-center gap-2">
              <button onClick={() => shiftDate(-1)} className="flex items-center gap-1 border border-gray-200 rounded-xl px-3 py-2 text-sm text-gray-600 hover:bg-gray-50">
                <ChevronLeft size={16} />
                Previous
              </button>
              <button onClick={() => setSelectedDate(todayKey())} className="flex items-center gap-1 border border-gray-200 rounded-xl px-3 py-2 text-sm text-gray-600 hover:bg-gray-50">
                <RotateCcw size={16} />
                Today
              </button>
              <button onClick={() => shiftDate(1)} className="flex items-center gap-1 border border-gray-200 rounded-xl px-3 py-2 text-sm text-gray-600 hover:bg-gray-50">
                Next
                <ChevronRight size={16} />
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between mb-4">
            <p className="text-sm text-gray-400">
              Showing logs for <span className="font-medium text-[#1C1F2E]">{new Date(`${selectedDate}T00:00:00`).toLocaleDateString()}</span>
            </p>
            <button onClick={fetchLogs} className="flex items-center gap-2 text-sm text-[#B8860B] hover:underline">
              Refresh logs
            </button>
          </div>

          {loading ? (
            <div className="text-center py-12 text-gray-400">Loading audit logs...</div>
          ) : (
            <div className="flex flex-col gap-4">
              {filtered.map((log) => (
                <div key={log.id} className="flex items-start gap-4 border-b border-gray-50 pb-4">
                  <div className="w-8 h-8 rounded-full bg-[#F5F0E8] flex items-center justify-center text-sm mt-0.5">
                    <Clock3 size={14} />
                  </div>

                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-sm font-medium text-[#1C1F2E]">{log.actor}</span>
                      <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${roleColor(log.role)}`}>
                        {log.role}
                      </span>
                    </div>
                    <p className="text-sm text-gray-500">
                      {log.action}{' '}
                      <span className="text-[#B8860B] font-medium">{log.entity}</span>
                    </p>
                  </div>

                  <span className="text-xs text-gray-400 whitespace-nowrap">{log.date}</span>
                </div>
              ))}

              {filtered.length === 0 && (
                <p className="text-center text-gray-400 py-8">No audit logs found.</p>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default DailyAuditPage
