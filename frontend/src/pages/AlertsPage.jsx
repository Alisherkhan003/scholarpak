import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { FiBell, FiTrash2, FiExternalLink, FiCalendar, FiCheck, FiAlertCircle, FiClock, FiPlus } from 'react-icons/fi'
import { format, differenceInDays } from 'date-fns'
import API from '../utils/api'
import toast from 'react-hot-toast'

export default function AlertsPage() {
  const [alerts, setAlerts] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchAlerts()
  }, [])

  const fetchAlerts = async () => {
    setLoading(true)
    try {
      const { data } = await API.get('/alerts')
      setAlerts(data.data)
    } catch { toast.error('Error loading alerts') }
    finally { setLoading(false) }
  }

  const dismissAlert = async (id) => {
    try {
      await API.delete(`/alerts/${id}`)
      setAlerts(prev => prev.filter(a => a._id !== id))
      toast.success('Alert dismissed')
    } catch { toast.error('Error') }
  }

  const deleteAlert = async (id) => {
    if (!confirm('Delete this alert permanently?')) return
    try {
      await API.delete(`/alerts/${id}/delete`)
      setAlerts(prev => prev.filter(a => a._id !== id))
      toast.success('Alert deleted')
    } catch { toast.error('Error') }
  }

  const due = alerts.filter(a => a.isDue || a.isOverdue)
  const upcoming = alerts.filter(a => !a.isDue && !a.isOverdue)

  if (loading) return (
    <div className="pt-20 min-h-screen flex items-center justify-center">
      <div className="w-10 h-10 border-2 border-t-transparent rounded-full animate-spin" style={{ borderColor: 'var(--sp-green)' }} />
    </div>
  )

  return (
    <div className="pt-20 min-h-screen">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8">

        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-black text-white">My Alerts</h1>
            <p className="text-sp-muted text-sm mt-1">{alerts.length} active reminder{alerts.length !== 1 ? 's' : ''}</p>
          </div>
          <Link to="/scholarships" className="btn-secondary text-sm py-2">
            <FiPlus />Add Alert
          </Link>
        </div>

        {/* Due now */}
        {due.length > 0 && (
          <div className="mb-8">
            <div className="flex items-center gap-2 mb-3">
              <FiAlertCircle style={{ color: 'var(--sp-red)' }} />
              <h2 className="font-bold text-white">Action Required</h2>
              <span className="sp-badge sp-badge-red">{due.length}</span>
            </div>
            <div className="space-y-3">
              {due.map(alert => (
                <AlertCard key={alert._id} alert={alert} onDismiss={dismissAlert} onDelete={deleteAlert} urgent />
              ))}
            </div>
          </div>
        )}

        {/* Upcoming */}
        {upcoming.length > 0 && (
          <div>
            <div className="flex items-center gap-2 mb-3">
              <FiClock style={{ color: 'var(--sp-green)' }} />
              <h2 className="font-bold text-white">Upcoming Reminders</h2>
            </div>
            <div className="space-y-3">
              {upcoming.map(alert => (
                <AlertCard key={alert._id} alert={alert} onDismiss={dismissAlert} onDelete={deleteAlert} />
              ))}
            </div>
          </div>
        )}

        {/* Empty */}
        {alerts.length === 0 && (
          <div className="text-center py-20">
            <div className="w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4" style={{ background: 'var(--sp-surface)' }}>
              <FiBell className="text-3xl text-sp-dim" />
            </div>
            <h3 className="text-xl font-bold text-white mb-2">No alerts set</h3>
            <p className="text-sp-muted mb-6 max-w-sm mx-auto">
              Browse scholarships and click "Set Alert" to get reminded before the deadline.
            </p>
            <Link to="/scholarships" className="btn-primary">Browse Scholarships</Link>
          </div>
        )}
      </div>
    </div>
  )
}

function AlertCard({ alert, onDismiss, onDelete, urgent }) {
  const daysUntil = alert.daysUntilAlert
  const scholarship = alert.scholarship

  return (
    <div className="rounded-lg p-4 transition-all" style={{
      background: urgent ? 'rgba(233,82,82,0.08)' : 'var(--sp-surface)',
      border: `1px solid ${urgent ? 'rgba(233,82,82,0.3)' : 'var(--sp-border)'}`
    }}>
      <div className="flex items-start gap-4">
        {/* Icon */}
        <div className="w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0" style={{ background: urgent ? 'rgba(233,82,82,0.15)' : 'var(--sp-elevated)' }}>
          <FiBell style={{ color: urgent ? 'var(--sp-red)' : 'var(--sp-green)' }} />
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0">
          <p className="font-bold text-white text-sm mb-0.5 truncate">{scholarship?.name}</p>
          <p className="text-xs text-sp-muted mb-2 truncate">{scholarship?.provider}</p>
          <p className="text-xs text-sp-muted italic mb-2">"{alert.message}"</p>

          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-1.5 text-xs font-semibold" style={{ color: urgent ? 'var(--sp-red)' : 'var(--sp-muted)' }}>
              <FiCalendar className="text-xs" />
              Alert: {format(new Date(alert.alertDate), 'MMM d, yyyy')}
              {urgent && <span className="ml-1">{alert.isOverdue ? '(Overdue!)' : '(Due today!)'}</span>}
              {!urgent && daysUntil > 0 && <span className="text-sp-dim font-normal ml-1">in {daysUntil} days</span>}
            </div>
            {scholarship?.deadline && (
              <div className="flex items-center gap-1.5 text-xs text-sp-dim">
                <FiClock className="text-xs" />
                Deadline: {format(new Date(scholarship.deadline), 'MMM d, yyyy')}
              </div>
            )}
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2 flex-shrink-0">
          {scholarship?.applicationUrl && (
            <a href={scholarship.applicationUrl} target="_blank" rel="noopener noreferrer"
              className="w-8 h-8 rounded-full flex items-center justify-center transition-all text-sp-muted hover:text-white"
              style={{ background: 'var(--sp-elevated)' }}>
              <FiExternalLink className="text-xs" />
            </a>
          )}
          <button onClick={() => onDismiss(alert._id)}
            className="w-8 h-8 rounded-full flex items-center justify-center transition-all text-sp-muted hover:text-white"
            style={{ background: 'var(--sp-elevated)' }} title="Dismiss">
            <FiCheck className="text-xs" />
          </button>
          <button onClick={() => onDelete(alert._id)}
            className="w-8 h-8 rounded-full flex items-center justify-center transition-all"
            style={{ background: 'var(--sp-elevated)', color: 'var(--sp-muted)' }}
            onMouseOver={e => e.currentTarget.style.color = 'var(--sp-red)'}
            onMouseOut={e => e.currentTarget.style.color = 'var(--sp-muted)'}
            title="Delete">
            <FiTrash2 className="text-xs" />
          </button>
        </div>
      </div>
    </div>
  )
}
