import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import toast from 'react-hot-toast'

export default function Login() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ email: '', password: '' })
  const [loading, setLoading] = useState(false)
  const [showPassword, setShowPassword] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.email || !form.password) return toast.error('Please fill all fields')
    setLoading(true)
    const result = await login(form.email, form.password)
    setLoading(false)
    if (result.success) {
      toast.success('Welcome back!')
      const role = result.role
      if (role === 'admin') navigate('/admin/dashboard')
      else if (role === 'staff') navigate('/staff/dashboard')
      else navigate('/user/dashboard')
    } else {
      toast.error(result.message || 'Login failed')
    }
  }

  const useDemo = (type) => {
    if (type === 'admin') setForm({ email: 'admin@demo.com', password: 'demo1234' })
    else if (type === 'staff') setForm({ email: 'staff@demo.com', password: 'staff1234' })
    else setForm({ email: 'user@demo.com', password: 'user1234' })
  }

  return (
    <div className="min-h-screen bg-dark-900 flex">
      {/* Left Panel */}
      <div className="hidden lg:flex flex-col justify-between w-1/2 bg-gradient-to-br from-primary-900/40 via-dark-900 to-purple-900/30 p-12 border-r border-white/10 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary-500/5 to-purple-500/5 pointer-events-none" />
        <div className="absolute top-20 left-10 w-72 h-72 bg-primary-500/10 rounded-full blur-3xl" />
        <div className="absolute bottom-20 right-10 w-60 h-60 bg-purple-500/10 rounded-full blur-3xl" />

        <div className="flex items-center gap-3 relative">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary-500 to-purple-600 flex items-center justify-center">
            <span className="text-white text-xl">🎙️</span>
          </div>
          <span className="text-white font-bold text-xl">AI Voice Hub</span>
        </div>

        <div className="relative">
          <h2 className="text-4xl font-bold text-white mb-4">Transform Your Business Calls with AI</h2>
          <p className="text-gray-400 text-lg mb-8">Automate customer conversations, capture leads, and grow your business 24/7.</p>
          <div className="space-y-4">
            {[
              { icon: '🤖', text: 'AI handles calls in 5+ Indian languages' },
              { icon: '📊', text: 'Real-time analytics and sentiment analysis' },
              { icon: '👥', text: 'Automatic lead capture and CRM sync' },
              { icon: '🎙️', text: 'Full call recording and transcription' },
            ].map(f => (
              <div key={f.text} className="flex items-center gap-3">
                <span className="text-xl">{f.icon}</span>
                <span className="text-gray-300">{f.text}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="glass-card p-4 relative">
          <p className="text-gray-400 text-sm italic">"AI Voice Hub handled 300 customer calls while our team slept. We woke up to 47 new leads!"</p>
          <p className="text-primary-300 text-sm font-medium mt-2">— Rajesh Kumar, CEO, TechStartup Bangalore</p>
        </div>
      </div>

      {/* Right Panel */}
      <div className="flex-1 flex flex-col justify-center px-8 sm:px-12 lg:px-16">
        <div className="max-w-md mx-auto w-full">
          {/* Mobile logo */}
          <div className="lg:hidden flex items-center gap-2 mb-8">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-primary-500 to-purple-600 flex items-center justify-center">
              <span className="text-white">🎙️</span>
            </div>
            <span className="text-white font-bold text-lg">AI Voice Hub</span>
          </div>

          <h1 className="text-3xl font-bold text-white mb-2">Welcome back</h1>
          <p className="text-gray-400 mb-8">Sign in to your account to continue</p>

          {/* Demo buttons */}
          <div className="mb-6 space-y-2">
            <p className="text-xs text-gray-600 font-medium uppercase tracking-wider mb-2">Quick Demo Access</p>
            <div className="grid grid-cols-3 gap-2">
              <button onClick={() => useDemo('admin')} className="py-2 px-3 rounded-xl border border-purple-500/30 bg-purple-500/10 text-purple-300 text-xs font-medium hover:bg-purple-500/20 transition-all duration-200 flex flex-col items-center gap-1">
                <span>👑</span><span>Admin</span>
              </button>
              <button onClick={() => useDemo('staff')} className="py-2 px-3 rounded-xl border border-blue-500/30 bg-blue-500/10 text-blue-300 text-xs font-medium hover:bg-blue-500/20 transition-all duration-200 flex flex-col items-center gap-1">
                <span>💼</span><span>Staff</span>
              </button>
              <button onClick={() => useDemo('user')} className="py-2 px-3 rounded-xl border border-emerald-500/30 bg-emerald-500/10 text-emerald-300 text-xs font-medium hover:bg-emerald-500/20 transition-all duration-200 flex flex-col items-center gap-1">
                <span>👤</span><span>User</span>
              </button>
            </div>
          </div>

          <div className="flex items-center gap-3 mb-6">
            <div className="flex-1 h-px bg-white/10"></div>
            <span className="text-gray-500 text-sm">or sign in manually</span>
            <div className="flex-1 h-px bg-white/10"></div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="label">Email Address</label>
              <input
                type="email"
                className="input-field"
                placeholder="admin@demo.com"
                value={form.email}
                onChange={e => setForm({ ...form, email: e.target.value })}
              />
            </div>
            <div>
              <label className="label">Password</label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  className="input-field pr-10"
                  placeholder="••••••••"
                  value={form.password}
                  onChange={e => setForm({ ...form, password: e.target.value })}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-white"
                >
                  {showPassword ? '🙈' : '👁️'}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-primary-600 hover:bg-primary-700 disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold rounded-xl transition-all duration-200 flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                  Signing in...
                </>
              ) : 'Sign In →'}
            </button>
          </form>

          <p className="text-center text-gray-500 mt-6 text-sm">
            Don't have an account?{' '}
            <Link to="/register" className="text-primary-400 hover:text-primary-300 font-medium">Create one free</Link>
          </p>
        </div>
      </div>
    </div>
  )
}
