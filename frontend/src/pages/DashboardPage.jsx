import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { FiCheckCircle, FiCircle, FiTrash2, FiExternalLink, FiCalendar, FiPlus, FiBell } from 'react-icons/fi'
import { differenceInDays, format } from 'date-fns'
import { useAuth } from '../context/AuthContext'
import API from '../utils/api'
import toast from 'react-hot-toast'

const STATUS_CFG = {
  planning:    { label:'Planning',     color:'#3d9bde' },
  'in-progress':{ label:'In Progress', color:'#f59b23' },
  submitted:   { label:'Submitted',    color:'#9b59b6' },
  accepted:    { label:'Accepted',     color:'#1db954' },
  rejected:    { label:'Rejected',     color:'#e95252' },
  waitlisted:  { label:'Waitlisted',   color:'#f59b23' },
}

const COUNTRY_FLAGS = { 'Pakistan':'🇵🇰','United Kingdom':'🇬🇧','United States':'🇺🇸','Germany':'🇩🇪','Australia':'🇦🇺','Turkey':'🇹🇷','China':'🇨🇳','Japan':'🇯🇵' }

export default function DashboardPage() {
  const { user } = useAuth()
  const [tab, setTab] = useState('applications')
  const [applications, setApplications] = useState([])
  const [savedScholarships, setSavedScholarships] = useState([])
  const [recommendations, setRecommendations] = useState([])
  const [alerts, setAlerts] = useState([])
  const [loading, setLoading] = useState(true)
  const [selectedApp, setSelectedApp] = useState(null)

  useEffect(() => {
    const fetchAll = async () => {
      try {
        const [appsR, savedR, recsR, alertsR] = await Promise.all([
          API.get('/applications'),
          API.get('/users/saved-scholarships'),
          API.get('/users/recommendations'),
          API.get('/alerts'),
        ])
        setApplications(appsR.data.data)
        setSavedScholarships(savedR.data.data)
        setRecommendations(recsR.data.data)
        setAlerts(alertsR.data.data)
      } catch { toast.error('Error loading data') }
      finally { setLoading(false) }
    }
    fetchAll()
  }, [])

  const toggleChecklist = async (appId, itemId) => {
    try {
      const { data } = await API.put(`/applications/${appId}/checklist/${itemId}`)
      setApplications(prev => prev.map(a => a._id === appId ? data.data : a))
      if (selectedApp?._id === appId) setSelectedApp(data.data)
    } catch { toast.error('Error') }
  }

  const updateStatus = async (appId, status) => {
    try {
      const { data } = await API.put(`/applications/${appId}`, { status })
      setApplications(prev => prev.map(a => a._id === appId ? data.data : a))
      if (selectedApp?._id === appId) setSelectedApp(data.data)
      toast.success('Status updated')
    } catch { toast.error('Error') }
  }

  const deleteApp = async (id) => {
    if (!confirm('Remove this tracker?')) return
    try {
      await API.delete(`/applications/${id}`)
      setApplications(prev => prev.filter(a => a._id !== id))
      if (selectedApp?._id === id) setSelectedApp(null)
      toast.success('Removed')
    } catch { toast.error('Error') }
  }

  const unsave = async (id) => {
    try {
      await API.post(`/users/save-scholarship/${id}`)
      setSavedScholarships(prev => prev.filter(s => s._id !== id))
      toast.success('Removed from library')
    } catch { toast.error('Error') }
  }

  const progress = (app) => {
    const total = app.checklist?.length || 0
    const done = app.checklist?.filter(i => i.completed).length || 0
    return total > 0 ? Math.round((done / total) * 100) : 0
  }

  const tabs = [
    { key:'applications', label:'Applications', count: applications.length },
    { key:'saved', label:'Library', count: savedScholarships.length },
    { key:'alerts', label:'Alerts', count: alerts.length },
    { key:'recommended', label:'For You', count: recommendations.length },
  ]

  if (loading) return (
    <div className="pt-20 min-h-screen flex items-center justify-center">
      <div className="w-10 h-10 border-2 border-t-transparent rounded-full animate-spin" style={{ borderColor: 'var(--sp-green)' }} />
    </div>
  )

  return (
    <div className="pt-20 min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">

        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-black text-white">Welcome back, {user?.name?.split(' ')[0]}</h1>
            <p className="text-sp-muted mt-1 text-sm">Manage your scholarship journey</p>
          </div>
          <Link to="/scholarships" className="btn-primary hidden sm:flex"><FiPlus />Browse More</Link>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-8">
          {[
            { label:'Tracking', value: applications.length, color:'var(--sp-blue)' },
            { label:'Saved', value: savedScholarships.length, color:'var(--sp-green)' },
            { label:'Submitted', value: applications.filter(a=>a.status==='submitted').length, color:'var(--sp-purple)' },
            { label:'Active Alerts', value: alerts.length, color:'var(--sp-accent)' },
          ].map(s => (
            <div key={s.label} className="rounded-lg p-4" style={{ background: 'var(--sp-surface)' }}>
              <div className="text-2xl font-black mb-0.5" style={{ color: s.color }}>{s.value}</div>
              <div className="text-xs text-sp-muted">{s.label}</div>
            </div>
          ))}
        </div>

        {/* Tabs */}
        <div className="flex gap-1 mb-6 overflow-x-auto scrollbar-hide" style={{ borderBottom: '1px solid var(--sp-border)' }}>
          {tabs.map(t => (
            <button key={t.key} onClick={() => setTab(t.key)}
              className="flex items-center gap-2 px-4 py-3 text-sm font-semibold whitespace-nowrap transition-all relative flex-shrink-0"
              style={{ color: tab === t.key ? 'var(--sp-white)' : 'var(--sp-muted)' }}>
              {t.label}
              {t.count > 0 && (
                <span className="text-xs font-bold px-1.5 py-0.5 rounded" style={{ background: 'var(--sp-elevated)', color: 'var(--sp-muted)' }}>{t.count}</span>
              )}
              {tab === t.key && <div className="absolute bottom-0 left-0 right-0 h-0.5" style={{ background: 'var(--sp-green)' }} />}
            </button>
          ))}
        </div>

        {/* Applications */}
        {tab === 'applications' && (
          applications.length === 0 ? (
            <EmptyState icon="📋" title="No applications tracked yet" sub="Browse scholarships and click 'Track Application' to start" link="/scholarships" linkLabel="Browse Scholarships" />
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
              <div className="space-y-2">
                {applications.map(app => {
                  const prog = progress(app)
                  const days = app.deadline ? differenceInDays(new Date(app.deadline), new Date()) : null
                  const cfg = STATUS_CFG[app.status] || STATUS_CFG.planning
                  return (
                    <button key={app._id} onClick={() => setSelectedApp(app)}
                      className="w-full text-left p-4 rounded-lg transition-all"
                      style={{
                        background: selectedApp?._id === app._id ? 'rgba(29,185,84,0.1)' : 'var(--sp-surface)',
                        border: `1px solid ${selectedApp?._id === app._id ? 'rgba(29,185,84,0.3)' : 'var(--sp-border)'}`
                      }}>
                      <div className="flex items-start justify-between gap-2 mb-2">
                        <p className="font-semibold text-white text-sm line-clamp-1">{app.scholarship?.name}</p>
                        <span className="text-xs font-bold flex-shrink-0" style={{ color: cfg.color }}>{cfg.label}</span>
                      </div>
                      <p className="text-xs text-sp-dim mb-3">{app.scholarship?.provider}</p>
                      <div className="flex items-center gap-2 mb-2">
                        <div className="sp-progress-track flex-1"><div className="sp-progress-fill" style={{ width: `${prog}%` }} /></div>
                        <span className="text-xs text-sp-muted font-mono">{prog}%</span>
                      </div>
                      {days !== null && (
                        <p className="text-xs font-semibold" style={{ color: days < 0 ? 'var(--sp-dim)' : days <= 7 ? 'var(--sp-red)' : days <= 30 ? 'var(--sp-accent)' : 'var(--sp-green)' }}>
                          {days < 0 ? 'Deadline passed' : days === 0 ? 'Due today!' : `${days} days left`}
                        </p>
                      )}
                    </button>
                  )
                })}
              </div>

              <div className="lg:col-span-2">
                {selectedApp ? (
                  <div className="rounded-xl p-5 animate-fade-in" style={{ background: 'var(--sp-surface)' }}>
                    <div className="flex items-start justify-between mb-4">
                      <div>
                        <h3 className="font-black text-white">{selectedApp.scholarship?.name}</h3>
                        <p className="text-sp-muted text-sm">{selectedApp.scholarship?.provider}</p>
                      </div>
                      <div className="flex gap-2">
                        <a href={selectedApp.scholarship?.applicationUrl} target="_blank" rel="noopener noreferrer"
                          className="w-8 h-8 rounded-full flex items-center justify-center text-sp-muted hover:text-white transition-colors" style={{ background: 'var(--sp-elevated)' }}>
                          <FiExternalLink className="text-xs" />
                        </a>
                        <button onClick={() => deleteApp(selectedApp._id)}
                          className="w-8 h-8 rounded-full flex items-center justify-center text-sp-muted hover:text-sp-red transition-colors" style={{ background: 'var(--sp-elevated)' }}>
                          <FiTrash2 className="text-xs" />
                        </button>
                      </div>
                    </div>

                    {/* Status */}
                    <div className="mb-4">
                      <p className="text-xs font-semibold text-sp-muted uppercase tracking-wider mb-2">Status</p>
                      <div className="flex flex-wrap gap-2">
                        {Object.entries(STATUS_CFG).map(([key, cfg]) => (
                          <button key={key} onClick={() => updateStatus(selectedApp._id, key)}
                            className="px-3 py-1.5 rounded-full text-xs font-bold transition-all"
                            style={{
                              background: selectedApp.status === key ? cfg.color : 'var(--sp-elevated)',
                              color: selectedApp.status === key ? '#000' : 'var(--sp-muted)'
                            }}>
                            {cfg.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Progress */}
                    <div className="rounded-lg p-3 mb-4" style={{ background: 'var(--sp-elevated)' }}>
                      <div className="flex justify-between mb-2">
                        <span className="text-sm text-sp-muted">Checklist Progress</span>
                        <span className="text-sm font-bold" style={{ color: 'var(--sp-green)' }}>
                          {selectedApp.checklist?.filter(i=>i.completed).length || 0}/{selectedApp.checklist?.length || 0}
                        </span>
                      </div>
                      <div className="sp-progress-track"><div className="sp-progress-fill" style={{ width: `${progress(selectedApp)}%` }} /></div>
                    </div>

                    {/* Checklist */}
                    <div className="space-y-1.5 max-h-72 overflow-y-auto">
                      {selectedApp.checklist?.map(item => (
                        <button key={item._id} onClick={() => toggleChecklist(selectedApp._id, item._id)}
                          className="w-full flex items-start gap-3 p-3 rounded-lg text-left transition-all"
                          style={{ background: item.completed ? 'rgba(29,185,84,0.08)' : 'var(--sp-elevated)' }}>
                          {item.completed
                            ? <FiCheckCircle className="flex-shrink-0 mt-0.5" style={{ color:'var(--sp-green)' }} />
                            : <FiCircle className="flex-shrink-0 mt-0.5 text-sp-dim" />
                          }
                          <span className="text-sm" style={{ color: item.completed ? 'var(--sp-muted)' : 'var(--sp-white)', textDecoration: item.completed ? 'line-through' : 'none' }}>
                            {item.task}
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div className="rounded-xl flex items-center justify-center h-64 text-sp-dim" style={{ background: 'var(--sp-surface)' }}>
                    ← Select an application to view details
                  </div>
                )}
              </div>
            </div>
          )
        )}

        {/* Saved Library */}
        {tab === 'saved' && (
          savedScholarships.length === 0 ? (
            <EmptyState icon="🔖" title="Your library is empty" sub="Save scholarships to access them quickly" link="/scholarships" linkLabel="Browse Scholarships" />
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {savedScholarships.map(s => {
                const days = s.deadline ? differenceInDays(new Date(s.deadline), new Date()) : null
                return (
                  <div key={s._id} className="rounded-lg p-4 group" style={{ background: 'var(--sp-surface)' }}
                    onMouseOver={e => e.currentTarget.style.background = 'var(--sp-elevated)'}
                    onMouseOut={e => e.currentTarget.style.background = 'var(--sp-surface)'}>
                    <div className="flex items-start gap-3 mb-3">
                      <div className="w-12 h-12 rounded-md flex items-center justify-center text-2xl flex-shrink-0" style={{ background: 'var(--sp-elevated)' }}>
                        {COUNTRY_FLAGS[s.country] || '🌐'}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-bold text-white text-sm line-clamp-2">{s.name}</p>
                        <p className="text-xs text-sp-muted truncate mt-0.5">{s.provider}</p>
                      </div>
                    </div>
                    {days !== null && (
                      <p className="text-xs font-semibold mb-3" style={{ color: days < 0 ? 'var(--sp-dim)' : days <= 7 ? 'var(--sp-red)' : days <= 30 ? 'var(--sp-accent)' : 'var(--sp-green)' }}>
                        {days < 0 ? 'Deadline passed' : `${days} days left`}
                      </p>
                    )}
                    <div className="flex gap-2">
                      <Link to={`/scholarships/${s._id}`} className="btn-primary flex-1 justify-center text-xs py-2">View</Link>
                      <button onClick={() => unsave(s._id)}
                        className="w-8 h-8 rounded-full flex items-center justify-center text-sp-muted transition-colors" style={{ background: 'var(--sp-elevated)' }}
                        onMouseOver={e => e.currentTarget.style.color = 'var(--sp-red)'}
                        onMouseOut={e => e.currentTarget.style.color = 'var(--sp-muted)'}>
                        <FiTrash2 className="text-xs" />
                      </button>
                    </div>
                  </div>
                )
              })}
            </div>
          )
        )}

        {/* Alerts tab */}
        {tab === 'alerts' && (
          alerts.length === 0 ? (
            <EmptyState icon="🔔" title="No active alerts" sub="Set alerts on scholarships so you never miss a deadline" link="/scholarships" linkLabel="Browse Scholarships" />
          ) : (
            <div className="space-y-3 max-w-2xl">
              {alerts.map(a => {
                const isDue = new Date(a.alertDate) <= new Date(Date.now() + 24*60*60*1000)
                return (
                  <div key={a._id} className="flex items-center gap-4 p-4 rounded-lg"
                    style={{ background: isDue ? 'rgba(233,82,82,0.08)' : 'var(--sp-surface)', border: `1px solid ${isDue ? 'rgba(233,82,82,0.3)' : 'var(--sp-border)'}` }}>
                    <FiBell style={{ color: isDue ? 'var(--sp-red)' : 'var(--sp-green)', flexShrink: 0 }} />
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-white text-sm truncate">{a.scholarship?.name}</p>
                      <p className="text-xs text-sp-muted">{format(new Date(a.alertDate), 'MMM d, yyyy')} · {a.message}</p>
                    </div>
                    <Link to="/alerts" className="text-xs font-semibold text-sp-muted hover:text-white transition-colors whitespace-nowrap">Manage</Link>
                  </div>
                )
              })}
              <Link to="/alerts" className="btn-secondary text-sm py-2 mt-2 inline-flex"><FiBell />Manage All Alerts</Link>
            </div>
          )
        )}

        {/* Recommendations */}
        {tab === 'recommended' && (
          recommendations.length === 0 ? (
            <EmptyState icon="💡" title="Complete your profile for recommendations" sub="Add your CGPA, field, and level to get personalized picks" link="/profile" linkLabel="Complete Profile" />
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
              {recommendations.map(s => (
                <Link key={s._id} to={`/scholarships/${s._id}`}
                  className="rounded-lg p-4 transition-all group"
                  style={{ background: 'var(--sp-surface)' }}
                  onMouseOver={e => e.currentTarget.style.background = 'var(--sp-elevated)'}
                  onMouseOut={e => e.currentTarget.style.background = 'var(--sp-surface)'}>
                  <div className="text-3xl mb-3">{COUNTRY_FLAGS[s.country] || '🌐'}</div>
                  <p className="font-bold text-sm text-white group-hover:text-sp-green transition-colors line-clamp-2">{s.name}</p>
                  <p className="text-xs text-sp-muted mt-1 truncate">{s.provider}</p>
                </Link>
              ))}
            </div>
          )
        )}
      </div>
    </div>
  )
}

function EmptyState({ icon, title, sub, link, linkLabel }) {
  return (
    <div className="text-center py-20">
      <div className="text-5xl mb-4">{icon}</div>
      <h3 className="text-xl font-bold text-white mb-2">{title}</h3>
      <p className="text-sp-muted mb-6 max-w-sm mx-auto text-sm">{sub}</p>
      <Link to={link} className="btn-primary">{linkLabel}</Link>
    </div>
  )
}
