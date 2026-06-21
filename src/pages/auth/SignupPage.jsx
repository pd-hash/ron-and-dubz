import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Eye, EyeOff } from 'lucide-react'
import { authService } from '../../services'

function SignupPage() {
  const navigate = useNavigate()
  const [form, setForm] = useState({
    first_name: '',
    last_name: '',
    middle_initial: '',
    email: '',
    contact_number: '',
    password: '',
    confirm_password: '',
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)

  const handleChange = (key) => (e) => {
    setForm((current) => ({ ...current, [key]: e.target.value }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSuccess('')

    if (form.password !== form.confirm_password) {
      setError('Passwords do not match.')
      return
    }

    setLoading(true)

    try {
      const res = await authService.signup(form)

      if (!res.ok) {
        setError(res.message || 'Unable to create account.')
        return
      }

      setSuccess(res.message || 'Account created. Please verify your email.')
      setTimeout(() => navigate('/login/customer'), 1800)
    } catch {
      setError('Unable to reach the server. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-[#F5F0E8] flex items-center justify-center px-4 py-8">
      <div className="bg-white rounded-[28px] shadow-[0_18px_50px_rgba(28,31,46,0.14)] p-8 w-full max-w-2xl border border-white/70">
        <div className="flex flex-col items-center mb-6 text-center">
          <img src="/ron-and-dubz-logo.jpg" alt="Ron and Dubz" className="h-16 w-16 rounded-2xl object-cover shadow-sm mb-3" />
          <h1 className="text-xl font-bold text-[#1C1F2E]">Create your account</h1>
          <p className="text-sm text-gray-400">Join Ron and Dubz and verify your email to get started.</p>
        </div>

        <form onSubmit={handleSubmit} className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-[#1C1F2E] mb-1">First Name</label>
            <input
              required
              value={form.first_name}
              onChange={handleChange('first_name')}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-[#B8860B]"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-[#1C1F2E] mb-1">Last Name</label>
            <input
              required
              value={form.last_name}
              onChange={handleChange('last_name')}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-[#B8860B]"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-[#1C1F2E] mb-1">Middle Initial</label>
            <input
              maxLength={1}
              value={form.middle_initial}
              onChange={handleChange('middle_initial')}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-[#B8860B]"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-[#1C1F2E] mb-1">Contact Number</label>
            <input
              type="tel"
              required
              value={form.contact_number}
              onChange={handleChange('contact_number')}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-[#B8860B]"
            />
          </div>

          <div className="col-span-2">
            <label className="block text-sm font-medium text-[#1C1F2E] mb-1">Email Address</label>
            <input
              type="email"
              required
              value={form.email}
              onChange={handleChange('email')}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-[#B8860B]"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-[#1C1F2E] mb-1">Password</label>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                required
                value={form.password}
                onChange={handleChange('password')}
                className="w-full border border-gray-200 rounded-lg px-3 py-2 pr-11 text-sm outline-none focus:border-[#B8860B]"
              />
              <button
                type="button"
                onClick={() => setShowPassword((current) => !current)}
                className="absolute inset-y-0 right-0 flex items-center justify-center px-3 text-gray-400 hover:text-[#1C1F2E]"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-[#1C1F2E] mb-1">Confirm Password</label>
            <div className="relative">
              <input
                type={showConfirmPassword ? 'text' : 'password'}
                required
                value={form.confirm_password}
                onChange={handleChange('confirm_password')}
                className="w-full border border-gray-200 rounded-lg px-3 py-2 pr-11 text-sm outline-none focus:border-[#B8860B]"
              />
              <button
                type="button"
                onClick={() => setShowConfirmPassword((current) => !current)}
                className="absolute inset-y-0 right-0 flex items-center justify-center px-3 text-gray-400 hover:text-[#1C1F2E]"
                aria-label={showConfirmPassword ? 'Hide confirmation password' : 'Show confirmation password'}
              >
                {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          {error && <p className="col-span-2 text-red-500 text-sm">{error}</p>}
          {success && <p className="col-span-2 text-green-600 text-sm">{success}</p>}

          <button
            type="submit"
            disabled={loading}
            className="col-span-2 w-full bg-[#1C1F2E] text-white py-2 rounded-lg font-medium hover:bg-[#2d3148] transition-colors disabled:opacity-60"
          >
            {loading ? 'Creating Account...' : 'Create Account'}
          </button>
        </form>

        <p className="text-center text-sm text-gray-400 mt-4">
          Already have an account?{' '}
          <Link to="/login/customer" className="text-[#B8860B] font-medium hover:underline">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  )
}

export default SignupPage
