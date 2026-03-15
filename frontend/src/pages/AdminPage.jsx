import { useState, useEffect, useCallback } from 'react'
import { Navigate } from 'react-router-dom'
import { FiUsers, FiAward, FiTrendingUp, FiStar, FiEdit2, FiTrash2, FiPlus, FiX, FiCheck, FiSearch, FiToggleLeft, FiToggleRight, FiEye, FiBarChart2 } from 'react-icons/fi'
import { GiGraduateCap } from 'react-icons/gi'
import { format } from 'date-fns'
import { useAuth } from '../context/AuthContext'
import API from '../utils/api'
import toast from 'react-hot-toast'

const EMPTY_SCHOLARSHIP = {
  name: '', provider: '', type: 'domestic', country: 'Pakistan',
  description: '', fundingType: 'full', amount: '',
  fields: '', level: [], eligibility: { minCGPA: 0, nationality: ['Pakistani'], gender: 'any', otherRequirements: '' },
  deadline: '', applicationUrl: '', applicationProcess: '', requiredDocuments: '', benefits: '',
  isFeatured: false, isActive: true
}

export default function AdminPage() {
  const { user } = useAuth()
  const [tab, setTab] = useState('overview')
  const [stats, setStats] = useState(null)
  const [scholarships, setScholarships] = useState([])
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [modal, setModal] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState(EMPTY_SCHOLARSHIP)
  const [saving, setSaving] = useState(false)

  if (!user) return <Navigate to="/login" replace />
  if (user.role !== 'admin') return (
    <div className="pt-20 min-h-screen flex items-center justify-center">
      <div className="text-center">
        <div className="text-5xl mb-4">🚫</div>
        <h2 className="text-xl font-bold text-white mb-2">Access Denied</h2>
        <p className="text-sp-muted">Admin access required.</p>
      </div>
    </div>
  )

  useEffect(() => { fetchStats(); fetchScholarships(); fetchUsers() }, [])

  const fetchStats = async () => {
    try { const { data } = await API.get('/admin/stats'); setStats(data.data) }
    catch { toast.error('Error loading stats') }
    finally { setLoading(false) }
  }

  const fetchScholarships = async () => {
    try { const { data } = await API.get('/admin/scholarships?limit=100'); setScholarships(data.data) }
    catch { }
  }

  const fetchUsers = async () => {
    try { const { data } = await API.get('/admin/users?limit=50'); setUsers(data.data) }
    catch { }
  }

  const openAdd = () => { setEditing(null); setForm(EMPTY_SCHOLARSHIP); setModal(true) }

  const openEdit = (s) => {
    setEditing(s._id)
    setForm({
      ...s,
      fields: Array.isArray(s.fields) ? s.fields.join(', ') : s.fields,
      eligibility: {
        ...s.eligibility,
        otherRequirements: Array.isArray(s.eligibility?.otherRequirements) ? s.eligibility.otherRequirements.join('\n') : ''
      },
      applicationProcess: Array.isArray(s.applicationProcess) ? s.applicationProcess.join('\n') : '',
      requiredDocuments: Array.isArray(s.requiredDocuments) ? s.requiredDocuments.join('\n') : '',
      benefits: Array.isArray(s.benefits) ? s.benefits.join('\n') : '',
      deadline: s.deadline ? new Date(s.deadline).toISOString().split('T')[0] : ''
    })
    setModal(true)
  }

  const handleSave = async () => {
    if (!form.name || !form.provider || !form.applicationUrl) {
      toast.error('Name, Provider and Application URL are required'); return
    }
    setSaving(true)
    try {
      const payload = {
        ...form,
        fields: form.fields ? form.fields.split(',').map(f => f.trim()).filter(Boolean) : [],
        eligibility: {
          ...form.eligibility,
          otherRequirements: form.eligibility.otherRequirements
            ? form.eligibility.otherRequirements.split('\n').map(r => r.trim()).filter(Boolean)
            : []
        },
        applicationProcess: form.applicationProcess
          ? form.applicationProcess.split('\n').map(r => r.trim()).filter(Boolean) : [],
        requiredDocuments: form.requiredDocuments
          ? form.requiredDocuments.split('\n').map(r => r.trim()).filter(Boolean) : [],
        benefits: form.benefits
          ? form.benefits.split('\n').map(r => r.trim()).filter(Boolean) : [],
      }
      if (editing) {
        await API.put(`/admin/scholarships/${editing}`, payload)
        toast.success('Scholarship updated!')
      } else {
        await API.post('/admin/scholarships', payload)
        toast.success('Scholarship added!')
      }
      setModal(false)
      fetchScholarships()
      fetchStats()
    } catch (e) {
      toast.error(e.response?.data?.message || 'Error saving')
    } finally { setSaving(false) }
  }

  const handleDelete = async (id, name) => {
    if (!confirm(`Delete "${name}"? This cannot be undone.`)) return
    try {
      await API.delete(`/admin/scholarships/${id}`)
      setScholarships(prev => prev.filter(s => s._id !== id))
      toast.success('Deleted')
    } catch { toast.error('Error') }
  }

  const toggleFeatured = async (id) => {
    try {
      const { data } = await API.put(`/admin/scholarships/${id}/featured`)
      setScholarships(prev => prev.map(s => s._id === id ? data.data : s))
    } catch { toast.error('Error') }
  }

  const toggleActive = async (id) => {
    try {
      const { data } = await API.put(`/admin/scholarships/${id}/active`)
      setScholarships(prev => prev.map(s => s._id === id ? data.data : s))
    } catch { toast.error('Error') }
  }

  const setRole = async (id, role) => {
    try {
      await API.put(`/admin/users/${id}`, { role })
      setUsers(prev => prev.map(u => u._id === id ? { ...u, role } : u))
      toast.success(`Role updated to ${role}`)
    } catch { toast.error('Error') }
  }

  const filteredScholarships = scholarships.filter(s =>
    s.name.toLowerCase().includes(search.toLowerCase()) ||
    s.provider.toLowerCase().includes(search.toLowerCase())
  )

  const tabs = [
    { key: 'overview', label: 'Overview', icon: FiBarChart2 },
    { key: 'scholarships', label: 'Scholarships', icon: FiAward, count: scholarships.length },
    { key: 'users', label: 'Users', icon: FiUsers, count: users.length },
  ]

  return (
    <div className="pt-20 min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">

        {/* Header */}
        <div className="flex items-center gap-3 mb-8">
          <div className="w-10 h-10 rounded-full flex items-center justify-center" style={{ background: 'var(--sp-green)' }}>
            <GiGraduateCap className="text-black text-lg" />
          </div>
          <div>
            <h1 className="text-2xl font-black text-white">Admin Panel</h1>
            <p className="text-xs text-sp-muted">Manage ScholarPak content</p>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-1 mb-6" style={{ borderBottom: '1px solid var(--sp-border)' }}>
          {tabs.map(t => (
            <button key={t.key} onClick={() => setTab(t.key)}
              className="flex items-center gap-2 px-4 py-3 text-sm font-semibold relative transition-colors"
              style={{ color: tab === t.key ? 'var(--sp-white)' : 'var(--sp-muted)' }}>
              <t.icon className="text-sm" />{t.label}
              {t.count > 0 && <span className="text-xs px-1.5 py-0.5 rounded" style={{ background: 'var(--sp-elevated)', color: 'var(--sp-muted)' }}>{t.count}</span>}
              {tab === t.key && <div className="absolute bottom-0 left-0 right-0 h-0.5" style={{ background: 'var(--sp-green)' }} />}
            </button>
          ))}
        </div>

        {/* Overview */}
        {tab === 'overview' && stats && (
          <div className="space-y-6 animate-fade-in">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {[
                { label: 'Total Users', value: stats.totalUsers, color: 'var(--sp-blue)', icon: FiUsers },
                { label: 'Scholarships', value: stats.totalScholarships, color: 'var(--sp-green)', icon: FiAward },
                { label: 'Applications', value: stats.totalApplications, color: 'var(--sp-purple, #9b59b6)', icon: FiTrendingUp },
                { label: 'New This Month', value: stats.newUsersThisMonth, color: 'var(--sp-accent)', icon: FiStar },
              ].map(s => (
                <div key={s.label} className="rounded-xl p-5" style={{ background: 'var(--sp-surface)' }}>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-semibold uppercase tracking-wider text-sp-muted">{s.label}</span>
                    <s.icon className="text-sm" style={{ color: s.color }} />
                  </div>
                  <div className="text-3xl font-black" style={{ color: s.color }}>{s.value}</div>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {/* Recent Users */}
              <div className="rounded-xl p-5" style={{ background: 'var(--sp-surface)' }}>
                <h3 className="font-bold text-white text-sm mb-4 uppercase tracking-wider">Recent Signups</h3>
                <div className="space-y-3">
                  {stats.recentUsers?.map(u => (
                    <div key={u._id} className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full flex items-center justify-center text-black text-sm font-bold" style={{ background: 'var(--sp-green)' }}>
                        {u.name.charAt(0).toUpperCase()}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-white text-sm font-semibold truncate">{u.name}</p>
                        <p className="text-sp-dim text-xs truncate">{u.email}</p>
                      </div>
                      <span className="text-xs text-sp-dim flex-shrink-0">{format(new Date(u.createdAt), 'MMM d')}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Top Scholarships */}
              <div className="rounded-xl p-5" style={{ background: 'var(--sp-surface)' }}>
                <h3 className="font-bold text-white text-sm mb-4 uppercase tracking-wider">Most Viewed</h3>
                <div className="space-y-3">
                  {stats.topScholarships?.map((s, i) => (
                    <div key={s._id} className="flex items-center gap-3">
                      <span className="text-sp-dim font-mono text-sm w-5">{i + 1}</span>
                      <div className="flex-1 min-w-0">
                        <p className="text-white text-sm font-semibold truncate">{s.name}</p>
                      </div>
                      <div className="text-right flex-shrink-0">
                        <span className="text-xs font-bold" style={{ color: 'var(--sp-green)' }}>{s.viewCount} views</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Quick stats */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {[
                { label: 'Active', value: stats.activeScholarships },
                { label: 'Featured', value: stats.featuredCount },
                { label: 'Domestic', value: stats.domesticCount },
                { label: 'International', value: stats.internationalCount },
              ].map(s => (
                <div key={s.label} className="rounded-lg p-4 text-center" style={{ background: 'var(--sp-elevated)' }}>
                  <div className="text-xl font-black text-white">{s.value}</div>
                  <div className="text-xs text-sp-muted mt-0.5">{s.label}</div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Scholarships Management */}
        {tab === 'scholarships' && (
          <div className="animate-fade-in">
            <div className="flex flex-col sm:flex-row gap-3 mb-5">
              <div className="relative flex-1">
                <FiSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-sp-muted text-sm" />
                <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search scholarships..."
                  className="sp-input pl-11" />
              </div>
              <button onClick={openAdd} className="btn-primary whitespace-nowrap">
                <FiPlus />Add Scholarship
              </button>
            </div>

            <div className="rounded-xl overflow-hidden" style={{ background: 'var(--sp-surface)', border: '1px solid var(--sp-border)' }}>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr style={{ borderBottom: '1px solid var(--sp-border)' }}>
                      {['Name', 'Provider', 'Type', 'Funding', 'Deadline', 'Views', 'Featured', 'Active', 'Actions'].map(h => (
                        <th key={h} className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-sp-muted">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {filteredScholarships.map(s => (
                      <tr key={s._id} style={{ borderBottom: '1px solid var(--sp-border)' }}
                        onMouseOver={e => e.currentTarget.style.background = 'var(--sp-elevated)'}
                        onMouseOut={e => e.currentTarget.style.background = ''}>
                        <td className="px-4 py-3">
                          <p className="font-semibold text-white max-w-[180px] truncate">{s.name}</p>
                        </td>
                        <td className="px-4 py-3 text-sp-muted max-w-[140px] truncate">{s.provider}</td>
                        <td className="px-4 py-3">
                          <span className={`sp-badge ${s.type === 'domestic' ? 'sp-badge-blue' : 'sp-badge-purple'}`}>{s.type}</span>
                        </td>
                        <td className="px-4 py-3">
                          <span className={`sp-badge ${s.fundingType === 'full' ? 'sp-badge-green' : 'sp-badge-orange'}`}>{s.fundingType}</span>
                        </td>
                        <td className="px-4 py-3 text-sp-muted text-xs">
                          {s.deadline ? format(new Date(s.deadline), 'MMM d, yy') : '—'}
                        </td>
                        <td className="px-4 py-3 text-sp-muted">{s.viewCount}</td>
                        <td className="px-4 py-3">
                          <button onClick={() => toggleFeatured(s._id)}
                            className="transition-colors" style={{ color: s.isFeatured ? 'var(--sp-green)' : 'var(--sp-dim)' }}>
                            {s.isFeatured ? <FiToggleRight className="text-xl" /> : <FiToggleLeft className="text-xl" />}
                          </button>
                        </td>
                        <td className="px-4 py-3">
                          <button onClick={() => toggleActive(s._id)}
                            className="transition-colors" style={{ color: s.isActive ? 'var(--sp-green)' : 'var(--sp-dim)' }}>
                            {s.isActive ? <FiToggleRight className="text-xl" /> : <FiToggleLeft className="text-xl" />}
                          </button>
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex gap-2">
                            <button onClick={() => openEdit(s)}
                              className="w-8 h-8 rounded-full flex items-center justify-center transition-colors text-sp-muted hover:text-white"
                              style={{ background: 'var(--sp-elevated)' }}>
                              <FiEdit2 className="text-xs" />
                            </button>
                            <button onClick={() => handleDelete(s._id, s.name)}
                              className="w-8 h-8 rounded-full flex items-center justify-center transition-colors text-sp-muted hover:text-sp-red"
                              style={{ background: 'var(--sp-elevated)' }}>
                              <FiTrash2 className="text-xs" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {filteredScholarships.length === 0 && (
                  <div className="text-center py-10 text-sp-muted">No scholarships found</div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Users Management */}
        {tab === 'users' && (
          <div className="animate-fade-in">
            <div className="rounded-xl overflow-hidden" style={{ background: 'var(--sp-surface)', border: '1px solid var(--sp-border)' }}>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr style={{ borderBottom: '1px solid var(--sp-border)' }}>
                      {['User', 'Email', 'Role', 'CGPA', 'Field', 'Joined', 'Actions'].map(h => (
                        <th key={h} className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-sp-muted">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {users.map(u => (
                      <tr key={u._id} style={{ borderBottom: '1px solid var(--sp-border)' }}
                        onMouseOver={e => e.currentTarget.style.background = 'var(--sp-elevated)'}
                        onMouseOut={e => e.currentTarget.style.background = ''}>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-2">
                            <div className="w-7 h-7 rounded-full flex items-center justify-center text-black text-xs font-bold flex-shrink-0" style={{ background: 'var(--sp-green)' }}>
                              {u.name.charAt(0).toUpperCase()}
                            </div>
                            <span className="font-semibold text-white truncate max-w-[120px]">{u.name}</span>
                          </div>
                        </td>
                        <td className="px-4 py-3 text-sp-muted truncate max-w-[160px]">{u.email}</td>
                        <td className="px-4 py-3">
                          <span className={`sp-badge ${u.role === 'admin' ? 'sp-badge-orange' : 'sp-badge-white'}`}>{u.role}</span>
                        </td>
                        <td className="px-4 py-3 text-sp-muted">{u.profile?.cgpa || '—'}</td>
                        <td className="px-4 py-3 text-sp-muted truncate max-w-[100px]">{u.profile?.field || '—'}</td>
                        <td className="px-4 py-3 text-sp-muted text-xs">{format(new Date(u.createdAt), 'MMM d, yy')}</td>
                        <td className="px-4 py-3">
                          <select value={u.role} onChange={e => setRole(u._id, e.target.value)}
                            className="text-xs rounded px-2 py-1 outline-none" style={{ background: 'var(--sp-elevated)', color: 'var(--sp-white)', border: '1px solid var(--sp-border)' }}>
                            <option value="user">User</option>
                            <option value="admin">Admin</option>
                          </select>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Add/Edit Modal */}
      {modal && (
        <div className="fixed inset-0 z-50 flex items-start justify-center p-4 pt-16 overflow-y-auto" style={{ background: 'rgba(0,0,0,0.85)' }}>
          <div className="w-full max-w-2xl rounded-xl animate-slide-up mb-8" style={{ background: 'var(--sp-elevated)', border: '1px solid var(--sp-border-md)' }}>
            <div className="flex items-center justify-between p-5" style={{ borderBottom: '1px solid var(--sp-border)' }}>
              <h3 className="font-black text-white text-lg">{editing ? 'Edit Scholarship' : 'Add New Scholarship'}</h3>
              <button onClick={() => setModal(false)} className="text-sp-muted hover:text-white transition-colors"><FiX className="text-xl" /></button>
            </div>

            <div className="p-5 space-y-4 max-h-[70vh] overflow-y-auto">
              {/* Row 1 */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-sp-muted mb-1.5 uppercase tracking-wider">Name *</label>
                  <input value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))} className="sp-input" placeholder="Scholarship name" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-sp-muted mb-1.5 uppercase tracking-wider">Provider *</label>
                  <input value={form.provider} onChange={e => setForm(p => ({ ...p, provider: e.target.value }))} className="sp-input" placeholder="HEC, Fulbright, etc." />
                </div>
              </div>

              {/* Row 2 */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-sp-muted mb-1.5 uppercase tracking-wider">Type</label>
                  <select value={form.type} onChange={e => setForm(p => ({ ...p, type: e.target.value }))} className="sp-select">
                    <option value="domestic">Domestic</option>
                    <option value="international">International</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-sp-muted mb-1.5 uppercase tracking-wider">Country</label>
                  <input value={form.country} onChange={e => setForm(p => ({ ...p, country: e.target.value }))} className="sp-input" placeholder="Pakistan, Germany..." />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-sp-muted mb-1.5 uppercase tracking-wider">Funding Type</label>
                  <select value={form.fundingType} onChange={e => setForm(p => ({ ...p, fundingType: e.target.value }))} className="sp-select">
                    <option value="full">Fully Funded</option>
                    <option value="partial">Partial</option>
                    <option value="stipend">Stipend</option>
                    <option value="tuition-only">Tuition Only</option>
                  </select>
                </div>
              </div>

              {/* Row 3 */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-sp-muted mb-1.5 uppercase tracking-wider">Amount</label>
                  <input value={form.amount} onChange={e => setForm(p => ({ ...p, amount: e.target.value }))} className="sp-input" placeholder="PKR 100,000/year" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-sp-muted mb-1.5 uppercase tracking-wider">Deadline</label>
                  <input type="date" value={form.deadline} onChange={e => setForm(p => ({ ...p, deadline: e.target.value }))} className="sp-input" />
                </div>
              </div>

              {/* Description */}
              <div>
                <label className="block text-xs font-semibold text-sp-muted mb-1.5 uppercase tracking-wider">Description *</label>
                <textarea value={form.description} onChange={e => setForm(p => ({ ...p, description: e.target.value }))} className="sp-input resize-none" rows={3} placeholder="Scholarship description..." />
              </div>

              {/* Application URL */}
              <div>
                <label className="block text-xs font-semibold text-sp-muted mb-1.5 uppercase tracking-wider">Application URL *</label>
                <input value={form.applicationUrl} onChange={e => setForm(p => ({ ...p, applicationUrl: e.target.value }))} className="sp-input" placeholder="https://..." />
              </div>

              {/* Fields + Level */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-sp-muted mb-1.5 uppercase tracking-wider">Fields (comma separated)</label>
                  <input value={form.fields} onChange={e => setForm(p => ({ ...p, fields: e.target.value }))} className="sp-input" placeholder="Engineering, Computer Science" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-sp-muted mb-1.5 uppercase tracking-wider">Min CGPA</label>
                  <input type="number" step="0.1" min="0" max="4" value={form.eligibility?.minCGPA || 0}
                    onChange={e => setForm(p => ({ ...p, eligibility: { ...p.eligibility, minCGPA: parseFloat(e.target.value) } }))}
                    className="sp-input" placeholder="2.5" />
                </div>
              </div>

              {/* Level checkboxes */}
              <div>
                <label className="block text-xs font-semibold text-sp-muted mb-2 uppercase tracking-wider">Academic Level</label>
                <div className="flex flex-wrap gap-2">
                  {['undergraduate','postgraduate','phd','diploma','all'].map(l => (
                    <button key={l} type="button"
                      onClick={() => setForm(p => ({
                        ...p,
                        level: p.level?.includes(l) ? p.level.filter(x => x !== l) : [...(p.level || []), l]
                      }))}
                      className="px-3 py-1.5 rounded-full text-xs font-semibold capitalize transition-all"
                      style={{
                        background: form.level?.includes(l) ? 'var(--sp-green)' : 'var(--sp-surface)',
                        color: form.level?.includes(l) ? '#000' : 'var(--sp-muted)',
                        border: `1px solid ${form.level?.includes(l) ? 'var(--sp-green)' : 'var(--sp-border)'}`
                      }}>
                      {l}
                    </button>
                  ))}
                </div>
              </div>

              {/* Benefits */}
              <div>
                <label className="block text-xs font-semibold text-sp-muted mb-1.5 uppercase tracking-wider">Benefits (one per line)</label>
                <textarea value={form.benefits} onChange={e => setForm(p => ({ ...p, benefits: e.target.value }))} className="sp-input resize-none" rows={3} placeholder="Full tuition fee&#10;Monthly stipend PKR 5,000&#10;Return airfare" />
              </div>

              {/* Documents */}
              <div>
                <label className="block text-xs font-semibold text-sp-muted mb-1.5 uppercase tracking-wider">Required Documents (one per line)</label>
                <textarea value={form.requiredDocuments} onChange={e => setForm(p => ({ ...p, requiredDocuments: e.target.value }))} className="sp-input resize-none" rows={3} placeholder="Academic transcripts&#10;CNIC copy&#10;Recommendation letters" />
              </div>

              {/* Process */}
              <div>
                <label className="block text-xs font-semibold text-sp-muted mb-1.5 uppercase tracking-wider">Application Process (one step per line)</label>
                <textarea value={form.applicationProcess} onChange={e => setForm(p => ({ ...p, applicationProcess: e.target.value }))} className="sp-input resize-none" rows={3} placeholder="Register on HEC portal&#10;Fill online application form&#10;Upload documents" />
              </div>

              {/* Toggles */}
              <div className="flex gap-4">
                {[
                  { key: 'isFeatured', label: 'Featured' },
                  { key: 'isActive', label: 'Active' },
                ].map(t => (
                  <button key={t.key} type="button" onClick={() => setForm(p => ({ ...p, [t.key]: !p[t.key] }))}
                    className="flex items-center gap-2 px-4 py-2 rounded-full text-sm font-semibold transition-all"
                    style={{
                      background: form[t.key] ? 'rgba(29,185,84,0.15)' : 'var(--sp-surface)',
                      color: form[t.key] ? 'var(--sp-green)' : 'var(--sp-muted)',
                      border: `1px solid ${form[t.key] ? 'rgba(29,185,84,0.4)' : 'var(--sp-border)'}`
                    }}>
                    {form[t.key] ? <FiCheck /> : <FiX />} {t.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex gap-3 p-5" style={{ borderTop: '1px solid var(--sp-border)' }}>
              <button onClick={handleSave} disabled={saving} className="btn-primary flex-1 justify-center py-3">
                {saving ? <span className="flex items-center gap-2"><span className="w-4 h-4 border-2 border-black border-t-transparent rounded-full animate-spin" />Saving...</span> : editing ? 'Update Scholarship' : 'Add Scholarship'}
              </button>
              <button onClick={() => setModal(false)} className="btn-secondary px-6">Cancel</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
