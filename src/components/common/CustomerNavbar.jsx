import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ShoppingCart } from 'lucide-react'
import useAuthStore from '../../store/authStore'
import useCartStore from '../../store/cartStore'

function CustomerNavbar() {
  const navigate = useNavigate()
  const { user, logout } = useAuthStore()
  const items = useCartStore((state) => state.items)
  const cartCount = items.reduce((sum, i) => sum + i.quantity, 0)
  const [dropdownOpen, setDropdownOpen] = useState(false)

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  const initials = user?.email?.charAt(0).toUpperCase()

  return (
    <nav className="bg-white border-b border-gray-200 px-8 py-4 flex items-center justify-between sticky top-0 z-50">
      {/* Logo */}
      <Link to='/home' className="flex items-center gap-2">
        <img src="/logo-icon.svg" alt="Ron and Dubz" className="w-9 h-9 rounded-xl object-cover bg-[#1C1F2E]" />
        <span className="font-bold text-[#1C1F2E]">Ron and Dubz</span>
      </Link>

      {/* Links */}
      <div className="flex items-center gap-8">
          <Link to='/home' className="text-sm text-gray-600 hover:text-[#B8860B] font-medium">Home</Link>
          <Link to='/shop' className="text-sm text-gray-600 hover:text-[#B8860B] font-medium">Shop</Link>
          <Link to='/categories' className="text-sm text-gray-600 hover:text-[#B8860B] font-medium">Categories</Link>
          <Link to='/designer' className="text-sm text-gray-600 hover:text-[#B8860B] font-medium flex items-center gap-1">Designer</Link>
          <Link to='/my-designs' className="text-sm text-gray-600 hover:text-[#B8860B] font-medium">My Designs</Link>
      </div>

      {/* Right side */}
      <div className="flex items-center gap-4">
        {/* Cart */}
        <Link to='/cart' className="relative">
          <ShoppingCart size={20} className="text-gray-600 hover:text-[#B8860B]" />
          {cartCount > 0 && (
            <span className="absolute -top-2 -right-2 bg-[#B8860B] text-white text-xs rounded-full w-4 h-4 flex items-center justify-center">
              {cartCount}
            </span>
          )}
        </Link>

        {/* User dropdown */}
        <div className="relative">
          <button
            onClick={() => setDropdownOpen(!dropdownOpen)}
            className="flex items-center gap-2"
          >
            <div className="w-8 h-8 rounded-full bg-[#1C1F2E] text-white flex items-center justify-center text-sm font-bold">
              {initials}
            </div>
            <span className="text-sm text-gray-600">{user?.email?.split('@')[0]}</span>
          </button>

          {dropdownOpen && (
            <div className="absolute right-0 mt-2 w-36 bg-white border border-gray-200 rounded-xl shadow-lg z-50">
              <Link
                to="/my-orders"
                className="block px-4 py-3 text-sm text-gray-600 hover:bg-gray-50 rounded-xl"
                onClick={() => setDropdownOpen(false)}
              >
                My Orders
              </Link>
              <button
                onClick={handleLogout}
                className="w-full text-left px-4 py-3 text-sm text-red-500 hover:bg-gray-50 rounded-xl"
              >
                Logout
              </button>
            </div>
          )}
        </div>
      </div>
    </nav>
  )
}

export default CustomerNavbar
