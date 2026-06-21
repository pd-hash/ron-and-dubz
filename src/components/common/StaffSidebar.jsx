import { Link, useLocation, useNavigate } from 'react-router-dom'
import { Package, Users, ShoppingBag, CheckSquare, FileText } from 'lucide-react'
import useAuthStore from '../../store/authStore'

const navItems = [
  { label: 'Inventory', icon: Package, path: '/staff/inventory' },
  { label: 'CRM', icon: Users, path: '/staff/crm' },
  { label: 'Orders', icon: ShoppingBag, path: '/staff/orders' },
  { label: 'Approvals', icon: CheckSquare, path: '/staff/approvals' },
  { label: 'Transaction Record', icon: FileText, path: '/staff/transactions' },
]

function StaffSidebar() {
  const location = useLocation()
  const navigate = useNavigate()
  const { logout } = useAuthStore()

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  return (
    <div className="w-56 min-h-screen bg-white border-r border-gray-200 flex flex-col">
      {/* Logo */}
      <div className="p-6 border-b border-gray-100">
        <div className="flex items-center gap-2">
          <img
            src="/ron-and-dubz-logo.jpg"
            alt="Ron and Dubz"
            className="w-10 h-10 rounded-xl object-cover shadow-sm"
          />
          <div>
            <p className="font-bold text-[#1C1F2E] text-sm">Ron and Dubz</p>
            <p className="text-xs text-gray-400">Staff Portal</p>
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 p-4 flex flex-col gap-1">
        {navItems.map((item) => {
          const Icon = item.icon
          const active = location.pathname === item.path
          return (
            <Link key={item.path} to={item.path}
              className={`flex items-center gap-3 px-3 py-2 rounded-xl text-sm font-medium transition-colors
                ${active ? 'bg-[#F5F0E8] text-[#1C1F2E]' : 'text-gray-500 hover:bg-gray-50'}`}>
              <Icon size={18} />
              {item.label}
            </Link>
          )
        })}
      </nav>

      {/* Bottom */}
      <div className="p-4 border-t border-gray-100 flex flex-col gap-2">
        <Link to='/home' className="flex items-center gap-2 px-3 py-2 bg-[#1C1F2E] text-white rounded-xl text-sm font-medium hover:bg-[#2d3148]">
          View Storefront
        </Link>
        <button onClick={handleLogout}
          className="flex items-center gap-2 px-3 py-2 text-red-500 hover:bg-red-50 rounded-xl text-sm font-medium">
          ↪ Logout
        </button>
      </div>
    </div>
  )
}

export default StaffSidebar
