import { Link } from 'react-router-dom'
import { FiCalendar, FiBookmark, FiExternalLink, FiBell } from 'react-icons/fi'
import { differenceInDays, format } from 'date-fns'
import { useAuth } from '../context/AuthContext'
import API from '../utils/api'
import toast from 'react-hot-toast'
import { useState } from 'react'

const COUNTRY_FLAGS = {
  'Pakistan':'🇵🇰','United Kingdom':'🇬🇧','United States':'🇺🇸',
  'Germany':'🇩🇪','Australia':'🇦🇺','Turkey':'🇹🇷','China':'🇨🇳',
  'South Korea':'🇰🇷','Japan':'🇯🇵','Canada':'🇨🇦','Singapore':'🇸🇬',
  'Malaysia':'🇲🇾','Switzerland':'🇨🇭','Italy':'🇮🇹',
  'European Union':'🇪🇺','Multiple Countries':'🌍'
}

const FUNDING_CONFIG = {
  full: { label: 'Fully Funded', cls: 'sp-badge-green' },
  partial: { label: 'Partial Fund', cls: 'sp-badge-blue' },
  stipend: { label: 'Stipend', cls: 'sp-badge-purple' },
  'tuition-only': { label: 'Tuition Only', cls: 'sp-badge-orange' },
}

const COVER_COLORS = [
  'linear-gradient(135deg,#1565c0,#0d47a1)',
  'linear-gradient(135deg,#b71c1c,#c62828)',
  'linear-gradient(135deg,#1b5e20,#2e7d32)',
  'linear-gradient(135deg,#4a148c,#6a1b9a)',
  'linear-gradient(135deg,#e65100,#ef6c00)',
  'linear-gradient(135deg,#006064,#00838f)',
  'linear-gradient(135deg,#37474f,#546e7a)',
  'linear-gradient(135deg,#880e4f,#ad1457)',
]

function getCoverColor(name) {
  let hash = 0
  for (let i = 0; i < name.length; i++) hash = name.charCodeAt(i) + ((hash << 5) - hash)
  return COVER_COLORS[Math.abs(hash) % COVER_COLORS.length]
}

export default function ScholarshipCard({ scholarship, savedIds = [], onSaveToggle }) {
  const { user } = useAuth()
  const [saving, setSaving] = useState(false)
  const isSaved = savedIds.includes(scholarship._id)

  const daysLeft = scholarship.deadline ? differenceInDays(new Date(scholarship.deadline), new Date()) : null
  const funding = FUNDING_CONFIG[scholarship.fundingType] || { label: scholarship.fundingType, cls: 'sp-badge-white' }
  const flag = COUNTRY_FLAGS[scholarship.country] || '🌐'
  const coverBg = getCoverColor(scholarship.name)

  const deadlineText = daysLeft === null ? 'Rolling'
    : daysLeft < 0 ? 'Closed'
    : daysLeft === 0 ? 'Due Today!'
    : daysLeft === 1 ? '1 day left'
    : `${daysLeft} days left`

  const deadlineColor = daysLeft === null ? 'text-sp-muted'
    : daysLeft < 0 ? 'text-sp-dim'
    : daysLeft <= 7 ? 'text-sp-red'
    : daysLeft <= 30 ? 'text-sp-accent'
    : 'text-sp-green'

  const handleSave = async (e) => {
    e.preventDefault(); e.stopPropagation()
    if (!user) { toast.error('Please log in to save scholarships'); return }
    setSaving(true)
    try {
      const { data } = await API.post(`/users/save-scholarship/${scholarship._id}`)
      onSaveToggle?.(scholarship._id, data.saved)
      toast.success(data.saved ? 'Saved!' : 'Removed from saved')
    } catch { toast.error('Something went wrong') }
    finally { setSaving(false) }
  }

  return (
    <div className="group relative rounded-lg p-4 transition-all duration-200 cursor-pointer"
      style={{ background: 'var(--sp-surface)' }}
      onMouseOver={e => e.currentTarget.style.background = 'var(--sp-elevated)'}
      onMouseOut={e => e.currentTarget.style.background = 'var(--sp-surface)'}>

      {/* Cover art */}
      <div className="relative mb-4">
        <div className="w-full aspect-square rounded-md flex items-center justify-center text-5xl shadow-lg"
          style={{ background: coverBg }}>
          {flag}
        </div>
        {/* Hover play button (save) */}
        <button onClick={handleSave} disabled={saving}
          className="absolute bottom-2 right-2 w-10 h-10 rounded-full flex items-center justify-center shadow-lg transition-all duration-200 opacity-0 group-hover:opacity-100 translate-y-2 group-hover:translate-y-0"
          style={{ background: 'var(--sp-green)' }}
          title={isSaved ? 'Remove from saved' : 'Save scholarship'}>
          <FiBookmark className={`text-black text-base ${isSaved ? 'fill-current' : ''}`} />
        </button>
        {scholarship.isFeatured && (
          <div className="absolute top-2 left-2">
            <span className="sp-badge sp-badge-green text-xs">Featured</span>
          </div>
        )}
      </div>

      {/* Info */}
      <Link to={`/scholarships/${scholarship._id}`} className="block">
        <h3 className="font-bold text-white text-sm leading-tight mb-1 line-clamp-2 group-hover:text-sp-green transition-colors">
          {scholarship.name}
        </h3>
        <p className="text-sm mb-2 line-clamp-1 text-sp-muted">{scholarship.provider}</p>

        {/* Badges */}
        <div className="flex flex-wrap gap-1 mb-3">
          <span className={`sp-badge ${funding.cls}`}>{funding.label}</span>
          {scholarship.level?.slice(0, 1).map(l => (
            <span key={l} className="sp-badge sp-badge-white capitalize">{l}</span>
          ))}
        </div>

        {/* Deadline */}
        <div className={`flex items-center gap-1.5 text-xs font-semibold ${deadlineColor}`}>
          <FiCalendar className="text-xs flex-shrink-0" />
          {deadlineText}
          {scholarship.deadline && daysLeft !== null && daysLeft >= 0 && (
            <span className="text-sp-dim font-normal ml-1">· {format(new Date(scholarship.deadline), 'MMM d')}</span>
          )}
        </div>
      </Link>

      {/* Bottom actions */}
      <div className="flex items-center gap-2 mt-3 pt-3" style={{ borderTop: '1px solid var(--sp-border)' }}>
        <Link to={`/scholarships/${scholarship._id}`} className="btn-primary flex-1 justify-center text-xs py-2">
          View Details
        </Link>
        <a href={scholarship.applicationUrl} target="_blank" rel="noopener noreferrer"
          onClick={e => e.stopPropagation()}
          className="w-8 h-8 rounded-full flex items-center justify-center transition-all text-sp-muted hover:text-white"
          style={{ background: 'var(--sp-elevated)', border: '1px solid var(--sp-border)' }}
          title="Apply now">
          <FiExternalLink className="text-xs" />
        </a>
      </div>
    </div>
  )
}
