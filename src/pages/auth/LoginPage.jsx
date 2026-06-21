import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Eye, EyeOff } from 'lucide-react'
import useAuthStore from '../../store/authStore'
import logo from '../../assets/rescaps_logo.jpg'
import background from '../../assets/rescaps_background.jpg'

const API_URL = import.meta.env.VITE_API_BASE_URL

function LoginPage() {
  const [mode, setMode] = useState(null)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [showForgot, setShowForgot] = useState(false)
  const [forgotEmail, setForgotEmail] = useState('')
  const [forgotSent, setForgotSent] = useState(false)

  const navigate = useNavigate()
  const login = useAuthStore((state) => state.login)

  const handleLogin = async () => {
    setError('')
    setLoading(true)
    try {
      const res = await fetch(`${API_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      })
      const data = await res.json()
      if (!res.ok) {
        setError(data.message || 'Invalid email or password.')
        setLoading(false)
        return
      }
      const { user, token } = data

      // For customer mode, only allow 'user' role
      if (mode === 'customer' && user.role !== 'user') {
        setError('This account is not a customer account.')
        setLoading(false)
        return
      }

      // For staff mode, only allow 'staff' or 'admin' role
      if (mode === 'staff' && user.role !== 'staff' && user.role !== 'admin') {
        setError('This account is not a staff or admin account.')
        setLoading(false)
        return
      }

      login(user, token)

      // Auto redirect based on actual role from backend
      if (user.role === 'admin') navigate('/admin/dashboard')
      else if (user.role === 'staff') navigate('/staff/inventory')
      else navigate('/home')

    } catch (err) {
      setError('Cannot connect to server. Please try again.')
    }
    setLoading(false)
  }

  const handleForgot = () => {
    if (!forgotEmail) return
    setForgotSent(true)
  }

  const resetAll = () => {
    setMode(null)
    setEmail('')
    setPassword('')
    setShowPassword(false)
    setError('')
    setShowForgot(false)
    setForgotEmail('')
    setForgotSent(false)
  }

  return (
    <div className="min-h-screen flex">

      {/* Left Side */}
      <div
        className="flex-1 relative flex flex-col items-start justify-between p-12"
        style={{
          background: `linear-gradient(rgba(28,31,46,0.65), rgba(28,31,46,0.85)), url(${background}) center/cover`
        }}
      >
        {/* Logo */}
        <div className="flex items-center gap-3">
          <img src={logo} alt="Ron and Dubz" className="w-12 h-12 rounded-xl object-cover" />
          <div>
            <p className="font-bold text-white text-lg">Ron and Dubz</p>
            <p className="text-gray-300 text-xs">Furniture Shop</p>
          </div>
        </div>

        {/* Middle Content */}
        <div>
          <p className="text-[#B8860B] text-sm font-medium tracking-widest uppercase mb-3">
            {mode === 'staff' ? 'Staff & Admin Portal' : mode === 'customer' ? 'Customer Portal' : 'Welcome'}
          </p>
          <h1 className="text-4xl font-bold text-white mb-4 leading-tight">
            {mode === 'staff'
              ? 'Login for Admin/Staff.'
              : mode === 'customer'
              ? 'Login for Customer.'
              : 'Design Your Dream Space with Ron and Dubz Furniture.'}
          </h1>
          <p className="text-gray-300 text-sm max-w-sm leading-relaxed mb-8">
            {mode === 'staff'
              ? 'Manage inventory, orders, customers, and system settings. Your role will be automatically detected upon login.'
              : mode === 'customer'
              ? 'Access your shopping cart, saved designs and orders using your customer account.'
              : 'Transform your interior design ideas into reality through intelligent furniture layout recommendations, interactive 3D room visualization, and Augmented Reality furniture customization.'}
          </p>

        </div>

        {/* Bottom Info */}
        <div>
          {mode && (
            <button
              onClick={resetAll}
              className="text-gray-300 hover:text-white text-sm flex items-center gap-2 transition-colors mb-4"
            >
              ← Back to options
            </button>
          )}
          <div className="flex items-center gap-4 text-xs text-gray-400">
            <span>📍 Tanza, Cavite</span>
            <span>•</span>
            <span>📞 09101898431</span>
            <span>•</span>
            <span>Mon–Sat: 8AM–5PM</span>
          </div>
        </div>
      </div>

      {/* Right Side */}
      <div className="w-110 bg-[#F5F0E8] flex items-center justify-center p-8">

        {/* Default - no mode selected */}
        {!mode && (
          <div className="text-center w-full">
            <img src={logo} alt="Logo" className="w-20 h-20 rounded-2xl object-cover mx-auto mb-4 shadow-sm" />
            <h2 className="text-xl font-bold text-[#1C1F2E] mb-2">Ron and Dubz Furniture</h2>
            <p className="text-sm text-gray-400 mb-8">Please select how you want to login.</p>
            <div className="flex flex-col gap-3">
              <button
                onClick={() => setMode('customer')}
                className="bg-[#1C1F2E] text-white py-3 rounded-xl font-medium hover:bg-[#2d3148] transition-colors"
              >
                Login for Customer
              </button>
              <button
                onClick={() => setMode('staff')}
                className="border-2 border-[#1C1F2E] text-[#1C1F2E] py-3 rounded-xl font-medium hover:bg-[#1C1F2E] hover:text-white transition-colors"
              >
                Login for Admin/Staff
              </button>
            </div>
          </div>
        )}

        {/* Forgot Password */}
        {mode && showForgot && (
          <div className="w-full">
            <button
              onClick={() => { setShowForgot(false); setForgotSent(false); setForgotEmail('') }}
              className="text-sm text-gray-400 hover:text-[#1C1F2E] mb-6 flex items-center gap-1"
            >
              ← Back to Login
            </button>
            <img src={logo} alt="Logo" className="w-12 h-12 rounded-xl object-cover mb-3 shadow-sm" />
            <h2 className="text-2xl font-bold text-[#1C1F2E] mb-1">Forgot Password</h2>
            <p className="text-sm text-gray-400 mb-6">Enter your email and we will send you a reset link.</p>

            {forgotSent ? (
              <div className="bg-green-50 border border-green-200 rounded-xl p-4 text-center">
                <p className="text-green-600 font-medium text-sm">Reset link sent!</p>
                <p className="text-green-500 text-xs mt-1">Check your email at {forgotEmail}</p>
                <button
                  onClick={() => { setShowForgot(false); setForgotSent(false); setForgotEmail('') }}
                  className="mt-4 bg-[#1C1F2E] text-white px-6 py-2 rounded-xl text-sm font-medium"
                >
                  Back to Login
                </button>
              </div>
            ) : (
              <div>
                <label className="text-sm font-medium text-[#1C1F2E] mb-1 block">Email</label>
                <input
                  type="email"
                  placeholder="Enter your email"
                  value={forgotEmail}
                  onChange={(e) => setForgotEmail(e.target.value)}
                  className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm outline-none focus:border-[#B8860B] bg-white mb-4"
                />
                <button
                  onClick={handleForgot}
                  className="w-full bg-[#1C1F2E] text-white py-3 rounded-xl font-medium hover:bg-[#2d3148] transition-colors"
                >
                  Send Reset Link
                </button>
              </div>
            )}
          </div>
        )}

        {/* Login Form */}
        {mode && !showForgot && (
          <div className="w-full">
            <button
              onClick={resetAll}
              className="text-sm text-gray-400 hover:text-[#1C1F2E] mb-6 flex items-center gap-1 transition-colors"
            >
              ← Back
            </button>

            <img src={logo} alt="Logo" className="w-12 h-12 rounded-xl object-cover mb-3 shadow-sm" />
            <h2 className="text-2xl font-bold text-[#1C1F2E] mb-1">Welcome back!</h2>
            <p className="text-sm text-gray-400 mb-6">
              {mode === 'staff'
                ? 'Sign in with your staff or admin credentials. Your role will be detected automatically.'
                : 'Please enter your details.'}
            </p>

            {/* Email */}
            <div className="mb-4">
              <label className="text-sm font-medium text-[#1C1F2E] mb-1 block">Email</label>
              <input
                type="email"
                placeholder="Enter your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm outline-none focus:border-[#B8860B] bg-white"
              />
            </div>

            {/* Password */}
            <div className="mb-2">
              <label className="text-sm font-medium text-[#1C1F2E] mb-1 block">Password</label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleLogin()}
                  className="w-full border border-gray-200 rounded-xl px-4 py-3 pr-12 text-sm outline-none focus:border-[#B8860B] bg-white"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 flex items-center justify-center px-4 text-gray-400 hover:text-[#1C1F2E]"
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            {/* Forgot Password */}
            <div className="flex justify-end mb-4">
              <button
                onClick={() => setShowForgot(true)}
                className="text-xs text-[#B8860B] hover:underline"
              >
                Forgot password?
              </button>
            </div>

            {/* Error */}
            {error && <p className="text-red-500 text-sm mb-3">{error}</p>}

            {/* Sign In */}
            <button
              onClick={handleLogin}
              disabled={loading}
              className="w-full bg-[#1C1F2E] text-white py-3 rounded-xl font-medium hover:bg-[#2d3148] transition-colors disabled:opacity-50 mb-4"
            >
              {loading ? 'Signing in...' : 'Sign In'}
            </button>

            {/* Sign Up - customer only */}
            {mode === 'customer' && (
              <p className="text-center text-sm text-gray-400">
                Don't have an account?{' '}
                <button
                  onClick={() => navigate('/signup')}
                  className="text-[#B8860B] font-medium hover:underline"
                >
                  Sign up
                </button>
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  )
}

export default LoginPage