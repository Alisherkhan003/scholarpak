import { useState } from 'react'
import { FiUser, FiMail, FiBell, FiSave, FiCheckCircle, FiBook, FiMapPin, FiSmartphone } from 'react-icons/fi'
import { GiGraduateCap } from 'react-icons/gi'
import { useAuth } from '../context/AuthContext'
import API from '../utils/api'
import toast from 'react-hot-toast'

const FIELDS = ['','Engineering','Computer Science','Medicine','Business','Law','Arts','Social Sciences','Agriculture','Education','Sciences','Health','STEM','Development Studies']
const LEVELS = ['','undergraduate','postgraduate','phd','diploma']
const CITIES = ['','Karachi','Lahore','Islamabad','Rawalpindi','Faisalabad','Peshawar','Quetta','Multan','Other']

export default function ProfilePage() {
  const { user, updateUser } = useAuth()
  const [form, setForm] = useState({
    name: user?.name || '',
    profile: {
      university: user?.profile?.university || '',
      field: user?.profile?.field || '',
      level: user?.profile?.level || '',
      cgpa: user?.profile?.cgpa || '',
      city: user?.profile?.city || '',
      gender: user?.profile?.gender || '',
      age: user?.profile?.age || '',
    },
    notifications: user?.notifications ?? true,
    emailNotifications: user?.emailNotifications ?? true,
    whatsappNotifications: user?.whatsappNotifications ?? false,
    whatsappNumber: user?.whatsappNumber || '',
  })
  const [loading, setLoading] = useState(false)
  const [saved, setSaved] = useState(false)
  const [testingWA, setTestingWA] = useState(false)

  const set = (key, val) => setForm(p => ({ ...p, [key]: val }))
  const setP = (key, val) => setForm(p => ({ ...p, profile: { ...p.profile, [key]: val } }))

  const completeness = () => {
    const fields = [form.name, form.profile.field, form.profile.level, form.profile.cgpa, form.profile.university]
    return Math.round((fields.filter(Boolean).length / fields.length) * 100)
  }

  const handleSubmit = async e => {
    e.preventDefault()
    setLoading(true)
    try {
      const payload = {
        name: form.name,
        profile: { ...form.profile },
        notifications: form.notifications,
        emailNotifications: form.emailNotifications,
        whatsappNotifications: form.whatsappNotifications,
        whatsappNumber: form.whatsappNumber,
      }
      if (payload.profile.cgpa) payload.profile.cgpa = parseFloat(payload.profile.cgpa)
      if (payload.profile.age) payload.profile.age = parseInt(payload.profile.age)
      const { data } = await API.put('/users/profile', payload)
      updateUser(data.user)
      setSaved(true)
      toast.success('Profile saved!')
      setTimeout(() => setSaved(false), 3000)
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error saving profile')
    } finally { setLoading(false) }
  }

  const testWhatsApp = async () => {
    if (!form.whatsappNumber) { toast.error('Enter your WhatsApp number first'); return }
    setTestingWA(true)
    try {
      await API.post('/whatsapp/test', { phone: form.whatsappNumber })
      toast.success('Test message sent! Check your WhatsApp.')
    } catch (e) {
      toast.error(e.response?.data?.message || 'WhatsApp not configured yet')
    } finally { setTestingWA(false) }
  }

  const comp = completeness()

  return (
    <div className="pt-20 min-h-screen">
      <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-8">

        {/* Header */}
        <div className="flex items-center gap-4 mb-8">
          <div className="w-16 h-16 rounded-full flex items-center justify-center font-black text-2xl text-black" style={{ background: 'var(--sp-green)' }}>
            {user?.avatar
              ? <img src={user.avatar} alt={user.name} className="w-full h-full rounded-full object-cover" />
              : user?.name?.charAt(0).toUpperCase()
            }
          </div>
          <div>
            <h1 className="text-2xl font-black text-white">{user?.name}</h1>
            <p className="text-sm text-sp-muted">{user?.email}</p>
            {user?.googleId && <span className="text-xs text-sp-green mt-0.5 block">Connected with Google</span>}
          </div>
        </div>

        {/* Completeness */}
        <div className="rounded-xl p-5 mb-6" style={{ background: 'var(--sp-surface)' }}>
          <div className="flex items-center justify-between mb-3">
            <div>
              <p className="font-bold text-white text-sm">Profile Completeness</p>
              <p className="text-xs text-sp-muted mt-0.5">Complete your profile to get better recommendations</p>
            </div>
            <span className="text-2xl font-black" style={{ color: comp === 100 ? 'var(--sp-green)' : comp >= 60 ? 'var(--sp-accent)' : 'var(--sp-red)' }}>{comp}%</span>
          </div>
          <div className="sp-progress-track h-2">
            <div className="sp-progress-fill" style={{ width: `${comp}%`, background: comp === 100 ? 'var(--sp-green)' : comp >= 60 ? 'var(--sp-accent)' : 'var(--sp-red)' }} />
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">

          {/* Personal */}
          <div className="rounded-xl p-5" style={{ background: 'var(--sp-surface)' }}>
            <h2 className="font-bold text-white text-sm uppercase tracking-wider mb-4 flex items-center gap-2">
              <FiUser style={{ color: 'var(--sp-green)' }} />Personal Information
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-sp-muted mb-1.5 uppercase tracking-wider">Full Name *</label>
                <input type="text" value={form.name} onChange={e => set('name', e.target.value)} className="sp-input" required />
              </div>
              <div>
                <label className="block text-xs font-semibold text-sp-muted mb-1.5 uppercase tracking-wider">Email</label>
                <div className="relative">
                  <FiMail className="absolute left-4 top-1/2 -translate-y-1/2 text-sp-dim text-sm" />
                  <input type="email" value={user?.email} disabled className="sp-input pl-11 opacity-40 cursor-not-allowed" />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-sp-muted mb-1.5 uppercase tracking-wider">Gender</label>
                <select value={form.profile.gender} onChange={e => setP('gender', e.target.value)} className="sp-select">
                  <option value="">Prefer not to say</option>
                  <option value="male">Male</option>
                  <option value="female">Female</option>
                  <option value="other">Other</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-sp-muted mb-1.5 uppercase tracking-wider">Age</label>
                <input type="number" value={form.profile.age} onChange={e => setP('age', e.target.value)} className="sp-input" placeholder="e.g. 22" min="15" max="50" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-sp-muted mb-1.5 uppercase tracking-wider">City</label>
                <div className="relative">
                  <FiMapPin className="absolute left-4 top-1/2 -translate-y-1/2 text-sp-dim text-sm" />
                  <select value={form.profile.city} onChange={e => setP('city', e.target.value)} className="sp-select pl-11">
                    {CITIES.map(c => <option key={c} value={c}>{c || 'Select city...'}</option>)}
                  </select>
                </div>
              </div>
            </div>
          </div>

          {/* Academic */}
          <div className="rounded-xl p-5" style={{ background: 'var(--sp-surface)' }}>
            <h2 className="font-bold text-white text-sm uppercase tracking-wider mb-4 flex items-center gap-2">
              <GiGraduateCap style={{ color: 'var(--sp-green)' }} />Academic Information
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-sp-muted mb-1.5 uppercase tracking-wider">University</label>
                <input type="text" value={form.profile.university} onChange={e => setP('university', e.target.value)} className="sp-input" placeholder="e.g. University of Engineering & Technology" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-sp-muted mb-1.5 uppercase tracking-wider">Field of Study</label>
                <div className="relative">
                  <FiBook className="absolute left-4 top-1/2 -translate-y-1/2 text-sp-dim text-sm" />
                  <select value={form.profile.field} onChange={e => setP('field', e.target.value)} className="sp-select pl-11">
                    {FIELDS.map(f => <option key={f} value={f}>{f || 'Select field...'}</option>)}
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-sp-muted mb-1.5 uppercase tracking-wider">Academic Level</label>
                <select value={form.profile.level} onChange={e => setP('level', e.target.value)} className="sp-select capitalize">
                  {LEVELS.map(l => <option key={l} value={l} className="capitalize">{l || 'Select level...'}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-sp-muted mb-1.5 uppercase tracking-wider">
                  CGPA
                  {form.profile.cgpa && (
                    <span className="ml-2 normal-case font-semibold" style={{ color: parseFloat(form.profile.cgpa) >= 3.5 ? 'var(--sp-green)' : parseFloat(form.profile.cgpa) >= 2.5 ? 'var(--sp-accent)' : 'var(--sp-red)' }}>
                      {parseFloat(form.profile.cgpa) >= 3.5 ? '★ Excellent' : parseFloat(form.profile.cgpa) >= 2.5 ? '✓ Good' : '⚠ Below avg'}
                    </span>
                  )}
                </label>
                <input type="number" step="0.01" min="0" max="4" value={form.profile.cgpa} onChange={e => setP('cgpa', e.target.value)} className="sp-input" placeholder="e.g. 3.5" />
                <p className="text-xs text-sp-dim mt-1">Scale: 0.0 – 4.0</p>
              </div>
            </div>
          </div>

          {/* Notifications */}
          <div className="rounded-xl p-5" style={{ background: 'var(--sp-surface)' }}>
            <h2 className="font-bold text-white text-sm uppercase tracking-wider mb-4 flex items-center gap-2">
              <FiBell style={{ color: 'var(--sp-green)' }} />Notification Preferences
            </h2>
            <div className="space-y-3">
              {[
                { key: 'notifications', label: 'Push Notifications', sub: 'Browser alerts for upcoming deadlines' },
                { key: 'emailNotifications', label: 'Email Notifications', sub: 'Deadline reminders 30, 7, and 1 day before' },
              ].map(n => (
                <div key={n.key} className="flex items-center justify-between p-4 rounded-lg" style={{ background: 'var(--sp-elevated)' }}>
                  <div>
                    <p className="text-white font-semibold text-sm">{n.label}</p>
                    <p className="text-xs text-sp-muted mt-0.5">{n.sub}</p>
                  </div>
                  <button type="button" onClick={() => set(n.key, !form[n.key])}
                    className="relative w-11 h-6 rounded-full transition-all duration-300 flex-shrink-0"
                    style={{ background: form[n.key] ? 'var(--sp-green)' : 'var(--sp-dim)' }}>
                    <div className="absolute top-1 w-4 h-4 bg-white rounded-full shadow transition-all duration-300"
                      style={{ left: form[n.key] ? '24px' : '4px' }} />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* WhatsApp */}
          <div className="rounded-xl p-5" style={{ background: 'var(--sp-surface)', border: form.whatsappNotifications ? '1px solid rgba(29,185,84,0.3)' : '1px solid var(--sp-border)' }}>
            <h2 className="font-bold text-white text-sm uppercase tracking-wider mb-4 flex items-center gap-2">
              <FiSmartphone style={{ color: '#25d366' }} />
              WhatsApp Notifications
              <span className="sp-badge sp-badge-green text-xs normal-case">🔥 Recommended</span>
            </h2>
            <p className="text-xs text-sp-muted mb-4">Get scholarship deadline reminders directly on WhatsApp. More reliable than email!</p>

            <div className="flex items-center justify-between p-4 rounded-lg mb-3" style={{ background: 'var(--sp-elevated)' }}>
              <div>
                <p className="text-white font-semibold text-sm">Enable WhatsApp Alerts</p>
                <p className="text-xs text-sp-muted mt-0.5">Receive deadline reminders on your phone</p>
              </div>
              <button type="button" onClick={() => set('whatsappNotifications', !form.whatsappNotifications)}
                className="relative w-11 h-6 rounded-full transition-all duration-300 flex-shrink-0"
                style={{ background: form.whatsappNotifications ? '#25d366' : 'var(--sp-dim)' }}>
                <div className="absolute top-1 w-4 h-4 bg-white rounded-full shadow transition-all duration-300"
                  style={{ left: form.whatsappNotifications ? '24px' : '4px' }} />
              </button>
            </div>

            {form.whatsappNotifications && (
              <div className="animate-fade-in">
                <label className="block text-xs font-semibold text-sp-muted mb-1.5 uppercase tracking-wider">WhatsApp Number</label>
                <div className="flex gap-2">
                  <div className="relative flex-1">
                    <FiSmartphone className="absolute left-4 top-1/2 -translate-y-1/2 text-sp-muted text-sm" />
                    <input type="tel" value={form.whatsappNumber} onChange={e => set('whatsappNumber', e.target.value)}
                      placeholder="+92 300 1234567" className="sp-input pl-11" />
                  </div>
                  <button type="button" onClick={testWhatsApp} disabled={testingWA}
                    className="btn-secondary text-sm px-4 whitespace-nowrap" style={{ borderColor: '#25d366', color: '#25d366' }}>
                    {testingWA ? 'Sending...' : 'Test'}
                  </button>
                </div>
                <p className="text-xs text-sp-dim mt-1">Include country code e.g. +92 for Pakistan</p>
              </div>
            )}
          </div>

          {/* Save */}
          <button type="submit" disabled={loading}
            className="w-full justify-center py-3.5 rounded-full font-bold text-sm transition-all flex items-center gap-2"
            style={{ background: saved ? '#1ed760' : 'var(--sp-green)', color: '#000' }}>
            {loading
              ? <span className="flex items-center gap-2"><span className="w-4 h-4 border-2 border-black border-t-transparent rounded-full animate-spin" />Saving...</span>
              : saved
              ? <span className="flex items-center gap-2"><FiCheckCircle />Saved!</span>
              : <span className="flex items-center gap-2"><FiSave />Save Profile</span>
            }
          </button>
        </form>
      </div>
    </div>
  )
}
