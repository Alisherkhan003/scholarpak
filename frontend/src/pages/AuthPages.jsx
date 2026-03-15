import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { FiMail, FiLock, FiEye, FiEyeOff, FiUser } from 'react-icons/fi'
import { GiGraduateCap } from 'react-icons/gi'
import { useAuth } from '../context/AuthContext'
import toast from 'react-hot-toast'

function GoogleButton({ onSuccess, loading, setLoading }) {
  useEffect(() => {
    const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID
    if (!clientId) return

    const script = document.createElement('script')
    script.src = 'https://accounts.google.com/gsi/client'
    script.async = true
    script.defer = true
    script.onload = () => {
      window.google?.accounts.id.initialize({
        client_id: clientId,
        callback: onSuccess,
        auto_select: false,
      })
      window.google?.accounts.id.renderButton(
        document.getElementById('google-btn'),
        { theme: 'filled_black', size: 'large', width: 360, text: 'continue_with' }
      )
    }
    document.body.appendChild(script)
    return () => { document.body.removeChild(script) }
  }, [])

  if (!import.meta.env.VITE_GOOGLE_CLIENT_ID) return null

  return (
    <div className="w-full">
      <div id="google-btn" className="flex justify-center" />
      <div className="flex items-center gap-3 my-4">
        <div className="flex-1 h-px" style={{ background: 'var(--sp-border)' }} />
        <span className="text-xs text-sp-dim">or</span>
        <div className="flex-1 h-px" style={{ background: 'var(--sp-border)' }} />
      </div>
    </div>
  )
}

function AuthLayout({ children, title, sub }) {
  return (
    <div className="pt-16 min-h-screen flex items-center justify-center px-4 py-10">
      <div className="absolute inset-0" style={{ background: 'radial-gradient(circle at 50% 30%, rgba(29,185,84,0.06) 0%, transparent 60%)' }} />
      <div className="relative w-full max-w-sm">
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex items-center gap-2 mb-5">
            <div className="w-10 h-10 rounded-full flex items-center justify-center" style={{ background: 'var(--sp-green)' }}>
              <GiGraduateCap className="text-black text-xl" />
            </div>
            <span className="font-black text-xl text-white">Scholar<span style={{ color: 'var(--sp-green)' }}>Pak</span></span>
          </Link>
          <h1 className="text-2xl font-black text-white">{title}</h1>
          <p className="text-sm mt-1.5 text-sp-muted">{sub}</p>
        </div>
        <div className="rounded-2xl p-6" style={{ background: 'var(--sp-surface)', border: '1px solid var(--sp-border)' }}>
          {children}
        </div>
      </div>
    </div>
  )
}

export function LoginPage() {
  const { login, googleLogin } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ email: '', password: '' })
  const [showPass, setShowPass] = useState(false)
  const [loading, setLoading] = useState(false)

  const handleSubmit = async e => {
    e.preventDefault()
    setLoading(true)
    try {
      await login(form.email, form.password)
      toast.success('Welcome back!')
      navigate('/dashboard')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Invalid credentials')
    } finally { setLoading(false) }
  }

  const handleGoogle = async (response) => {
    setLoading(true)
    try {
      await googleLogin(response.credential)
      toast.success('Welcome!')
      navigate('/dashboard')
    } catch { toast.error('Google login failed') }
    finally { setLoading(false) }
  }

  return (
    <AuthLayout title="Log in to ScholarPak" sub="Welcome back">
      <GoogleButton onSuccess={handleGoogle} loading={loading} setLoading={setLoading} />
      <form onSubmit={handleSubmit} className="space-y-3">
        <div className="relative">
          <FiMail className="absolute left-4 top-1/2 -translate-y-1/2 text-sp-muted text-sm" />
          <input type="email" value={form.email} onChange={e => setForm(p => ({ ...p, email: e.target.value }))}
            placeholder="Email address" className="sp-input pl-11" required />
        </div>
        <div className="relative">
          <FiLock className="absolute left-4 top-1/2 -translate-y-1/2 text-sp-muted text-sm" />
          <input type={showPass ? 'text' : 'password'} value={form.password} onChange={e => setForm(p => ({ ...p, password: e.target.value }))}
            placeholder="Password" className="sp-input pl-11 pr-11" required />
          <button type="button" onClick={() => setShowPass(!showPass)} className="absolute right-4 top-1/2 -translate-y-1/2 text-sp-muted hover:text-white transition-colors">
            {showPass ? <FiEyeOff className="text-sm" /> : <FiEye className="text-sm" />}
          </button>
        </div>
        <button type="submit" disabled={loading} className="btn-primary w-full justify-center py-3.5 mt-2">
          {loading
            ? <span className="flex items-center gap-2"><span className="w-4 h-4 border-2 border-black border-t-transparent rounded-full animate-spin" />Logging in...</span>
            : 'Log In'
          }
        </button>
      </form>
      <p className="text-center text-sm mt-4 text-sp-muted">
        No account?{' '}
        <Link to="/register" className="font-bold text-white hover:text-sp-green transition-colors">Sign up free</Link>
      </p>
    </AuthLayout>
  )
}

export function RegisterPage() {
  const { register, googleLogin } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '' })
  const [showPass, setShowPass] = useState(false)
  const [loading, setLoading] = useState(false)

  const handleSubmit = async e => {
    e.preventDefault()
    if (form.password !== form.confirm) { toast.error('Passwords do not match'); return }
    if (form.password.length < 6) { toast.error('Password must be at least 6 characters'); return }
    setLoading(true)
    try {
      await register(form.name, form.email, form.password)
      toast.success('Account created! Welcome to ScholarPak 🎓')
      navigate('/profile')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed')
    } finally { setLoading(false) }
  }

  const handleGoogle = async (response) => {
    setLoading(true)
    try {
      await googleLogin(response.credential)
      toast.success('Account created! Welcome 🎓')
      navigate('/profile')
    } catch { toast.error('Google signup failed') }
    finally { setLoading(false) }
  }

  return (
    <AuthLayout title="Create your account" sub="Free — start finding scholarships today">
      <GoogleButton onSuccess={handleGoogle} loading={loading} setLoading={setLoading} />
      <form onSubmit={handleSubmit} className="space-y-3">
        <div className="relative">
          <FiUser className="absolute left-4 top-1/2 -translate-y-1/2 text-sp-muted text-sm" />
          <input type="text" value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))}
            placeholder="Full name" className="sp-input pl-11" required />
        </div>
        <div className="relative">
          <FiMail className="absolute left-4 top-1/2 -translate-y-1/2 text-sp-muted text-sm" />
          <input type="email" value={form.email} onChange={e => setForm(p => ({ ...p, email: e.target.value }))}
            placeholder="Email address" className="sp-input pl-11" required />
        </div>
        <div className="relative">
          <FiLock className="absolute left-4 top-1/2 -translate-y-1/2 text-sp-muted text-sm" />
          <input type={showPass ? 'text' : 'password'} value={form.password} onChange={e => setForm(p => ({ ...p, password: e.target.value }))}
            placeholder="Password (6+ characters)" className="sp-input pl-11 pr-11" required minLength={6} />
          <button type="button" onClick={() => setShowPass(!showPass)} className="absolute right-4 top-1/2 -translate-y-1/2 text-sp-muted hover:text-white transition-colors">
            {showPass ? <FiEyeOff className="text-sm" /> : <FiEye className="text-sm" />}
          </button>
        </div>
        <div className="relative">
          <FiLock className="absolute left-4 top-1/2 -translate-y-1/2 text-sp-muted text-sm" />
          <input type="password" value={form.confirm} onChange={e => setForm(p => ({ ...p, confirm: e.target.value }))}
            placeholder="Confirm password" className="sp-input pl-11" required />
        </div>
        <button type="submit" disabled={loading} className="btn-primary w-full justify-center py-3.5 mt-2">
          {loading
            ? <span className="flex items-center gap-2"><span className="w-4 h-4 border-2 border-black border-t-transparent rounded-full animate-spin" />Creating account...</span>
            : 'Create Account'
          }
        </button>
      </form>
      <p className="text-center text-sm mt-4 text-sp-muted">
        Already have an account?{' '}
        <Link to="/login" className="font-bold text-white hover:text-sp-green transition-colors">Log in</Link>
      </p>
    </AuthLayout>
  )
}
