import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Mail } from 'lucide-react'
import { authService } from '../../services'

function ForgotPasswordPage() {
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')
    setSuccess('')
    setLoading(true)

    try {
      const res = await authService.forgotPassword(email)

      if (!res.ok) {
        setError(res.message || 'Unable to send reset email.')
        return
      }

      setSuccess(res.message || 'Password reset email sent. Check your inbox.')
    } catch {
      setError('Unable to reach the server. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div
      className="relative min-h-screen bg-cover bg-center px-4 py-10 flex items-center justify-center"
      style={{ backgroundImage: "url('/login-background.jpg')" }}
    >
      <div className="absolute inset-0 bg-[#1C1F2E]/20" />
      <div className="relative z-10 w-full max-w-md rounded-[28px] border border-white/80 bg-white/95 p-8 shadow-[0_18px_50px_rgba(28,31,46,0.16)] backdrop-blur-md">
        <div className="flex flex-col items-center text-center">
          <img
            src="/ron-and-dubz-logo.jpg"
            alt="Ron and Dubz"
            className="h-20 w-20 rounded-2xl object-cover shadow-sm"
          />
          <h1 className="mt-4 text-xl font-bold text-[#1C1F2E]">Forgot Password</h1>
          <p className="mt-2 text-sm text-gray-500">
            Enter your email address and we&apos;ll send a password reset link.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="mt-6">
          <label className="block text-sm font-medium text-[#1C1F2E] mb-1">Email Address</label>
          <div className="relative">
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 pl-10 text-sm outline-none focus:border-[#B8860B] bg-white"
              placeholder="Enter your email"
            />
            <Mail size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          </div>

          {error && <p className="mt-3 text-sm text-red-500">{error}</p>}
          {success && <p className="mt-3 text-sm text-green-600">{success}</p>}

          <button
            type="submit"
            disabled={loading}
            className="mt-5 w-full rounded-lg bg-[#1C1F2E] py-2.5 font-medium text-white transition-colors hover:bg-[#2d3148] disabled:opacity-60"
          >
            {loading ? 'Sending...' : 'Send reset link'}
          </button>
        </form>

        <p className="mt-4 text-center text-sm text-gray-400">
          Remembered it?{' '}
          <Link to="/login/customer" className="font-medium text-[#B8860B] hover:underline">
            Back to sign in
          </Link>
        </p>
      </div>
    </div>
  )
}

export default ForgotPasswordPage
