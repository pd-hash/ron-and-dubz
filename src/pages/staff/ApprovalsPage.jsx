import { useEffect, useState } from 'react'
import StaffSidebar from '../../components/common/StaffSidebar'
import { approvalService } from '../../services'
import useAuthStore from '../../store/authStore'

const statusLabel = (status) => {
  if (!status) return 'Pending Review'
  if (status.toLowerCase().includes('approve')) return 'Approved'
  if (status.toLowerCase().includes('reject')) return 'Rejected'
  return status
}

function statusClass(status) {
  const normalized = statusLabel(status)
  if (normalized === 'Approved') return 'bg-green-100 text-green-600'
  if (normalized === 'Rejected') return 'bg-red-100 text-red-500'
  return 'bg-yellow-100 text-yellow-600'
}

function normalizeApproval(item) {
  return {
    id: item.id,
    status: statusLabel(item.status),
    customer: item.customer_name || item.customer || 'Unknown',
    date: item.created_at ? new Date(item.created_at).toLocaleDateString() : item.date || '-',
    product: item.product_name || item.product || `Order #${item.order_id || item.id}`,
    price: Number(item.price ?? item.total ?? 0),
    style: item.style,
    color: item.color,
    material: item.material,
    woodFinish: item.wood_finish || item.woodFinish,
    size: item.size,
    order_id: item.order_id,
  }
}

function ApprovalsPage() {
  const { token } = useAuthStore()
  const [approvals, setApprovals] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchApprovals = async () => {
      setLoading(true)
      const res = await approvalService.getAll(token)
      if (res.data) setApprovals(res.data.map(normalizeApproval))
      setLoading(false)
    }

    fetchApprovals()
  }, [token])

  const handleAction = async (id, action) => {
    const nextStatus = action === 'approve' ? 'Approved' : 'Rejected'
    const res = await approvalService.updateStatus(id, nextStatus, token)
    if (res.data) {
      setApprovals((current) => current.map((item) => (
        item.id === id ? { ...item, status: nextStatus } : item
      )))
    }
  }

  const pending = approvals.filter((a) => a.status === 'Pending Review' || a.status === 'Pending')
  const resolved = approvals.filter((a) => !pending.some((p) => p.id === a.id))

  return (
    <div className="flex min-h-screen bg-[#F5F0E8]">
      <StaffSidebar />

      <div className="flex-1 p-8">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-[#1C1F2E]">Order Customization Approval</h1>
          <p className="text-sm text-gray-400">Review and approve customer requested furniture customizations before manufacturing.</p>
        </div>

        {loading ? (
          <div className="bg-white rounded-2xl p-12 text-center">
            <p className="text-gray-400">Loading approvals...</p>
          </div>
        ) : (
          <>
            {pending.length > 0 && (
              <div className="grid grid-cols-2 gap-6 mb-8">
                {pending.map((item) => (
                  <div key={item.id} className="bg-white rounded-2xl p-6">
                    <div className="flex items-center justify-between mb-3">
                      <div>
                        <span className="text-sm font-bold text-[#1C1F2E]">{item.id}</span>
                        <span className={`ml-2 text-xs px-2 py-0.5 rounded-full font-medium ${statusClass(item.status)}`}>
                          {item.status}
                        </span>
                      </div>
                      <div className="text-right">
                        <p className="text-xs text-gray-400">Final Price</p>
                        <p className="font-bold text-[#1C1F2E]">PHP {item.price.toLocaleString()}</p>
                      </div>
                    </div>
                    <p className="text-xs text-gray-400 mb-3">Requested by <span className="font-medium text-[#1C1F2E]">{item.customer}</span> on {item.date}</p>

                    <div className="flex items-center gap-2 mb-4">
                      <span className="text-[#B8860B]">✦</span>
                      <p className="font-bold text-[#1C1F2E]">{item.product}</p>
                    </div>

                    <div className="grid grid-cols-2 gap-2 mb-4">
                      {item.style && <div><p className="text-xs text-gray-400">style</p><p className="text-sm font-medium text-[#1C1F2E]">{item.style}</p></div>}
                      {item.color && <div><p className="text-xs text-gray-400">color</p><p className="text-sm font-medium text-[#1C1F2E]">{item.color}</p></div>}
                      {item.material && <div><p className="text-xs text-gray-400">material</p><p className="text-sm font-medium text-[#1C1F2E]">{item.material}</p></div>}
                      {item.woodFinish && <div><p className="text-xs text-gray-400">wood Finish</p><p className="text-sm font-medium text-[#1C1F2E]">{item.woodFinish}</p></div>}
                      {item.size && <div><p className="text-xs text-gray-400">size</p><p className="text-sm font-medium text-[#1C1F2E]">{item.size}</p></div>}
                    </div>

                    <div className="flex gap-3">
                      <button onClick={() => handleAction(item.id, 'reject')}
                        className="flex-1 border border-red-300 text-red-500 py-2 rounded-xl text-sm font-medium hover:bg-red-50 transition-colors">
                        Reject
                      </button>
                      <button onClick={() => handleAction(item.id, 'approve')}
                        className="flex-1 bg-[#1C1F2E] text-white py-2 rounded-xl text-sm font-medium hover:bg-[#2d3148] transition-colors">
                        Approve
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {pending.length === 0 && (
              <div className="bg-white rounded-2xl p-12 text-center mb-8">
                <p className="text-gray-400">No pending approvals.</p>
              </div>
            )}

            {resolved.length > 0 && (
              <div>
                <h2 className="text-lg font-bold text-[#1C1F2E] mb-4">Resolved</h2>
                <div className="flex flex-col gap-3">
                  {resolved.map((item) => (
                    <div key={item.id} className="bg-white rounded-2xl p-4 flex items-center justify-between">
                      <div>
                        <span className="text-sm font-bold text-[#1C1F2E]">{item.id}</span>
                        <span className="ml-2 text-sm text-gray-400">- {item.product}</span>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="text-sm text-gray-400">{item.customer}</span>
                        <span className={`text-xs px-2 py-1 rounded-full font-medium ${statusClass(item.status)}`}>
                          {item.status}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  )
}

export default ApprovalsPage
