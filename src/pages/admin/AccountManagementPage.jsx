import { useEffect, useState } from 'react'
import { Pencil, KeyRound, Ban } from 'lucide-react'
import AdminSidebar from '../../components/common/AdminSidebar'
import { userService } from '../../services'
import useAuthStore from '../../store/authStore'

const roleColor = (role) => {
  if (role === 'admin') return 'bg-orange-100 text-orange-600'
  if (role === 'staff') return 'bg-blue-100 text-blue-600'
  return 'bg-gray-100 text-gray-600'
}

function normalizeUser(user) {
  return {
    id: user.id,
    name: user.name || user.full_name || user.email,
    email: user.email,
    role: user.role === 'user' ? 'customer' : (user.role || 'customer'),
    status: user.status || 'Active',
    lastLogin: user.last_login || user.lastLogin || 'Never',
  }
}

const emptyForm = { name: '', email: '', password: '', role: 'customer', status: 'Active' }

function AccountManagementPage() {
  const { token } = useAuthStore()
  const [users, setUsers] = useState([])
  const [showModal, setShowModal] = useState(false)
  const [editUser, setEditUser] = useState(null)
  const [form, setForm] = useState(emptyForm)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    const fetchUsers = async () => {
      setLoading(true)
      const res = await userService.getAllAdmin(token)
      if (res.data) setUsers(res.data.map(normalizeUser))
      setLoading(false)
    }

    fetchUsers()
  }, [token])

  const fetchUsers = async () => {
    const res = await userService.getAllAdmin(token)
    if (res.data) setUsers(res.data.map(normalizeUser))
  }

  const handleOpenAdd = () => {
    setEditUser(null)
    setForm(emptyForm)
    setShowModal(true)
  }

  const handleOpenEdit = (user) => {
    setEditUser(user)
    setForm({
      name: user.name,
      email: user.email,
      password: '',
      role: user.role,
      status: user.status,
    })
    setShowModal(true)
  }

  const handleSave = async () => {
    setSaving(true)
    try {
      if (editUser) {
        const payload = {
          name: form.name,
          email: form.email,
          role: form.role,
          status: form.status,
        }

        if (form.password) {
          payload.password = form.password
        }

        const res = await userService.update(editUser.id, payload, token)
        if (res.ok) {
          await fetchUsers()
          setShowModal(false)
        }
      } else {
        const res = await userService.create(form, token)
        if (res.ok) {
          await fetchUsers()
          setShowModal(false)
        }
      }
    } finally {
      setSaving(false)
    }
  }

  const handleToggleStatus = async (user) => {
    const nextStatus = user.status === 'Active' ? 'Disabled' : 'Active'
    const res = await userService.update(user.id, { status: nextStatus }, token)
    if (res.ok) {
      setUsers((current) => current.map((u) => (
        u.id === user.id ? { ...u, status: nextStatus } : u
      )))
    }
  }

  const handleResetPassword = async (user) => {
    const nextPassword = window.prompt(`Set a new password for ${user.name}`)
    if (!nextPassword) return

    const res = await userService.update(user.id, { password: nextPassword }, token)
    if (res.ok) {
      alert(`Password updated for ${user.email}`)
    } else {
      alert(res.message || 'Unable to update password.')
    }
  }

  return (
    <div className="flex min-h-screen bg-[#F5F0E8]">
      <AdminSidebar />

      <div className="flex-1 p-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-[#1C1F2E]">Account Management</h1>
            <p className="text-sm text-gray-400">Manage system users, roles, and access permissions.</p>
          </div>
          <button
            onClick={handleOpenAdd}
            className="bg-[#1C1F2E] text-white px-4 py-2 rounded-xl text-sm font-medium hover:bg-[#2d3148] flex items-center gap-2"
          >
            + Add User
          </button>
        </div>

        <div className="bg-white rounded-2xl p-6">
          {loading ? (
            <div className="text-center py-12 text-gray-400">Loading users...</div>
          ) : (
            <table className="w-full">
              <thead>
                <tr className="text-left text-xs text-gray-400 border-b border-gray-100">
                  <th className="pb-3">User</th>
                  <th className="pb-3">Role</th>
                  <th className="pb-3">Status</th>
                  <th className="pb-3">Last Login</th>
                  <th className="pb-3">Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map((user) => (
                  <tr key={user.id} className="border-b border-gray-50 hover:bg-gray-50">
                    <td className="py-3">
                      <div>
                        <p className="text-sm font-medium text-[#1C1F2E]">{user.name}</p>
                        <p className="text-xs text-gray-400">{user.email}</p>
                      </div>
                    </td>
                    <td className="py-3">
                      <span className={`text-xs px-2 py-1 rounded-full font-medium ${roleColor(user.role)}`}>
                        {user.role}
                      </span>
                    </td>
                    <td className="py-3">
                      <span className={`text-xs px-2 py-1 rounded-full font-medium
                        ${user.status === 'Active' ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-500'}`}>
                        {user.status}
                      </span>
                    </td>
                    <td className="py-3 text-sm text-gray-500">{user.lastLogin}</td>
                    <td className="py-3">
                      <div className="flex items-center gap-2">
                        <button onClick={() => handleOpenEdit(user)}
                          className="text-gray-400 hover:text-[#1C1F2E]" title="Edit">
                          <Pencil size={15} />
                        </button>
                        <button onClick={() => handleResetPassword(user)}
                          className="text-gray-400 hover:text-[#B8860B]" title="Reset Password">
                          <KeyRound size={15} />
                        </button>
                        <button onClick={() => handleToggleStatus(user)}
                          className="text-gray-400 hover:text-red-500" title="Toggle Status">
                          <Ban size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl p-6 w-full max-w-md">
            <h2 className="text-lg font-bold text-[#1C1F2E] mb-4">{editUser ? 'Edit User' : 'Add User'}</h2>
            <div className="flex flex-col gap-3">
              {[['Full Name', 'name'], ['Email', 'email']].map(([label, key]) => (
                <div key={key}>
                  <label className="text-sm text-gray-500 mb-1 block">{label}</label>
                  <input
                    value={form[key]}
                    onChange={(e) => setForm({ ...form, [key]: e.target.value })}
                    className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm outline-none focus:border-[#B8860B]"
                  />
                </div>
              ))}

              <div>
                <label className="text-sm text-gray-500 mb-1 block">Password {editUser ? '(optional)' : ''}</label>
                <input
                  type="password"
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  placeholder={editUser ? 'Leave blank to keep current password' : 'Set temporary password'}
                  className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm outline-none focus:border-[#B8860B]"
                />
              </div>

              <div>
                <label className="text-sm text-gray-500 mb-1 block">Role</label>
                <select
                  value={form.role}
                  onChange={(e) => setForm({ ...form, role: e.target.value })}
                  className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm outline-none focus:border-[#B8860B]"
                >
                  <option value="admin">Admin</option>
                  <option value="staff">Staff</option>
                  <option value="customer">Customer</option>
                </select>
              </div>

              <div>
                <label className="text-sm text-gray-500 mb-1 block">Status</label>
                <select
                  value={form.status}
                  onChange={(e) => setForm({ ...form, status: e.target.value })}
                  className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm outline-none focus:border-[#B8860B]"
                >
                  <option value="Active">Active</option>
                  <option value="Disabled">Disabled</option>
                </select>
              </div>
            </div>

            <div className="flex justify-end gap-3 mt-6">
              <button onClick={() => setShowModal(false)} className="px-4 py-2 text-sm text-gray-500 hover:text-[#1C1F2E]">
                Cancel
              </button>
              <button
                onClick={handleSave}
                disabled={saving}
                className="bg-[#1C1F2E] text-white px-6 py-2 rounded-xl text-sm font-medium hover:bg-[#2d3148] disabled:opacity-60"
              >
                {saving ? 'Saving...' : 'Save'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default AccountManagementPage
