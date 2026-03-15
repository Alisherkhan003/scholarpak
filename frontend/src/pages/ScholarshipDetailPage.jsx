import { useState, useEffect } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { FiArrowLeft, FiExternalLink, FiBookmark, FiCheckCircle, FiCalendar, FiBell, FiList, FiXCircle } from 'react-icons/fi'
import { differenceInDays, format } from 'date-fns'
import API from '../utils/api'
import { useAuth } from '../context/AuthContext'
import toast from 'react-hot-toast'

const COUNTRY_FLAGS = { 'Pakistan':'🇵🇰','United Kingdom':'🇬🇧','United States':'🇺🇸','Germany':'🇩🇪','Australia':'🇦🇺','Turkey':'🇹🇷','China':'🇨🇳','South Korea':'🇰🇷','Japan':'🇯🇵','Canada':'🇨🇦','Singapore':'🇸🇬','Malaysia':'🇲🇾','Switzerland':'🇨🇭','Italy':'🇮🇹','European Union':'🇪🇺','Multiple Countries':'🌍' }
const COVER_COLORS = ['linear-gradient(135deg,#1565c0,#0d47a1)','linear-gradient(135deg,#b71c1c,#c62828)','linear-gradient(135deg,#1b5e20,#2e7d32)','linear-gradient(135deg,#4a148c,#6a1b9a)','linear-gradient(135deg,#e65100,#ef6c00)','linear-gradient(135deg,#006064,#00838f)']
function getCover(name) { let h=0; for(let i=0;i<name.length;i++) h=name.charCodeAt(i)+((h<<5)-h); return COVER_COLORS[Math.abs(h)%COVER_COLORS.length] }

export default function ScholarshipDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { user } = useAuth()
  const [scholarship, setScholarship] = useState(null)
  const [loading, setLoading] = useState(true)
  const [saved, setSaved] = useState(false)
  const [saving, setSaving] = useState(false)
  const [tracking, setTracking] = useState(false)
  const [tab, setTab] = useState('overview')
  const [alertModal, setAlertModal] = useState(false)
  const [alertDate, setAlertDate] = useState('')
  const [alertMsg, setAlertMsg] = useState('')
  const [settingAlert, setSettingAlert] = useState(false)

  useEffect(() => {
    API.get(`/scholarships/${id}`)
      .then(({ data }) => setScholarship(data.data))
      .catch(() => navigate('/scholarships'))
      .finally(() => setLoading(false))
  }, [id])

  const handleSave = async () => {
    if (!user) { toast.error('Please log in first'); return }
    setSaving(true)
    try {
      const { data } = await API.post(`/users/save-scholarship/${id}`)
      setSaved(data.saved)
      toast.success(data.saved ? 'Saved to your library!' : 'Removed from library')
    } catch { toast.error('Error') }
    finally { setSaving(false) }
  }

  const handleTrack = async () => {
    if (!user) { toast.error('Please log in first'); return }
    setTracking(true)
    try {
      await API.post('/applications', { scholarshipId: id })
      toast.success('Now tracking this application!')
      navigate('/dashboard')
    } catch (e) {
      toast.error(e.response?.data?.message || 'Error — already tracking?')
    } finally { setTracking(false) }
  }

  const handleSetAlert = async () => {
    if (!user) { toast.error('Please log in first'); return }
    if (!alertDate) { toast.error('Please select a date'); return }
    setSettingAlert(true)
    try {
      await API.post('/alerts', {
        scholarshipId: id,
        alertDate,
        message: alertMsg || `Reminder: Apply for ${scholarship.name}`,
        type: 'custom'
      })
      toast.success('Alert set! We will remind you on that date.')
      setAlertModal(false)
      setAlertDate('')
      setAlertMsg('')
    } catch (e) {
      toast.error(e.response?.data?.message || 'Error setting alert')
    } finally { setSettingAlert(false) }
  }

  if (loading) return (
    <div className="pt-16 min-h-screen flex items-center justify-center">
      <div className="w-10 h-10 border-2 border-t-transparent rounded-full animate-spin" style={{ borderColor: 'var(--sp-green)' }} />
    </div>
  )
  if (!scholarship) return null

  const daysLeft = scholarship.deadline ? differenceInDays(new Date(scholarship.deadline), new Date()) : null
  const flag = COUNTRY_FLAGS[scholarship.country] || '🌐'
  const coverBg = getCover(scholarship.name)
  const FUNDING_LABELS = { full:'Fully Funded', partial:'Partial Funding', stipend:'Stipend', 'tuition-only':'Tuition Only' }

  return (
    <div className="pt-16 min-h-screen">
      {/* Hero banner */}
      <div className="relative h-64 sm:h-80 overflow-hidden" style={{ background: coverBg }}>
        <div className="absolute inset-0" style={{ background: 'linear-gradient(transparent 0%, rgba(0,0,0,0.7) 100%)' }} />
        <div className="absolute bottom-0 left-0 right-0 px-4 sm:px-6 lg:px-8 pb-6">
          <div className="max-w-7xl mx-auto flex items-end gap-6">
            <div className="w-28 h-28 sm:w-40 sm:h-40 rounded-lg shadow-2xl flex items-center justify-center text-5xl sm:text-6xl flex-shrink-0" style={{ background: 'rgba(0,0,0,0.3)', backdropFilter: 'blur(10px)', border: '1px solid rgba(255,255,255,0.2)' }}>
              {flag}
            </div>
            <div className="pb-2">
              {scholarship.isFeatured && (
                <span className="sp-badge sp-badge-green text-xs mb-2 inline-block">Featured</span>
              )}
              <div className="text-xs font-bold text-white/70 uppercase tracking-wider mb-1">Scholarship</div>
              <h1 className="text-2xl sm:text-4xl font-black text-white leading-tight mb-2">{scholarship.name}</h1>
              <p className="text-white/80 font-semibold">{scholarship.provider}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Back button */}
        <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-sm font-semibold mt-4 mb-4 transition-colors text-sp-muted hover:text-white group">
          <FiArrowLeft className="group-hover:-translate-x-1 transition-transform" />Back
        </button>

        {/* Action bar */}
        <div className="flex flex-wrap items-center gap-3 py-4 mb-6" style={{ borderBottom: '1px solid var(--sp-border)' }}>
          <a href={scholarship.applicationUrl} target="_blank" rel="noopener noreferrer" className="btn-primary px-8 py-3">
            Apply Now <FiExternalLink />
          </a>
          <button onClick={handleTrack} disabled={tracking}
            className="btn-secondary py-3 px-5">
            <FiList />{tracking ? 'Adding...' : 'Track Application'}
          </button>
          <button onClick={() => { if(!user){toast.error('Please log in first');return}; setAlertModal(true) }}
            className="btn-secondary py-3 px-5">
            <FiBell />Set Alert
          </button>
          <button onClick={handleSave} disabled={saving}
            className="w-10 h-10 rounded-full flex items-center justify-center transition-all"
            style={{ background: saved ? 'rgba(29,185,84,0.15)' : 'var(--sp-elevated)', color: saved ? 'var(--sp-green)' : 'var(--sp-muted)', border: `1px solid ${saved ? 'rgba(29,185,84,0.4)' : 'var(--sp-border)'}` }}>
            <FiBookmark className={saved ? 'fill-current' : ''} />
          </button>
        </div>

        {/* Key stats */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
          {[
            { label:'Funding', value: FUNDING_LABELS[scholarship.fundingType] || scholarship.fundingType },
            { label:'Amount', value: scholarship.amount || 'Varies' },
            { label:'Deadline', value: daysLeft === null ? 'Rolling' : daysLeft < 0 ? 'Closed' : `${daysLeft} days`, color: daysLeft !== null && daysLeft <= 7 ? 'var(--sp-red)' : daysLeft !== null && daysLeft <= 30 ? 'var(--sp-accent)' : 'var(--sp-green)' },
            { label:'Min CGPA', value: scholarship.eligibility?.minCGPA > 0 ? `${scholarship.eligibility.minCGPA} / 4.0` : 'Not specified' },
          ].map(s => (
            <div key={s.label} className="rounded-lg p-4" style={{ background: 'var(--sp-surface)' }}>
              <p className="text-xs text-sp-muted font-semibold uppercase tracking-wider mb-1">{s.label}</p>
              <p className="font-black text-base" style={{ color: s.color || 'var(--sp-white)' }}>{s.value}</p>
            </div>
          ))}
        </div>

        {/* Tabs */}
        <div className="flex gap-1 mb-6" style={{ borderBottom: '1px solid var(--sp-border)' }}>
          {['overview','eligibility','how to apply','documents'].map(t => (
            <button key={t} onClick={() => setTab(t)}
              className="px-4 py-3 text-sm font-semibold capitalize transition-all relative"
              style={{ color: tab === t ? 'var(--sp-white)' : 'var(--sp-muted)' }}>
              {t}
              {tab === t && <div className="absolute bottom-0 left-0 right-0 h-0.5" style={{ background: 'var(--sp-green)' }} />}
            </button>
          ))}
        </div>

        {/* Tab content */}
        <div className="max-w-3xl animate-fade-in pb-16">
          {tab === 'overview' && (
            <div className="space-y-5">
              <div className="rounded-lg p-5" style={{ background: 'var(--sp-surface)' }}>
                <h3 className="font-bold text-white mb-3">About This Scholarship</h3>
                <p className="text-sm leading-relaxed text-sp-muted">{scholarship.description}</p>
              </div>
              {scholarship.benefits?.length > 0 && (
                <div className="rounded-lg p-5" style={{ background: 'var(--sp-surface)' }}>
                  <h3 className="font-bold text-white mb-3">Benefits & Coverage</h3>
                  <ul className="space-y-2">
                    {scholarship.benefits.map((b,i) => (
                      <li key={i} className="flex items-start gap-2.5 text-sm text-sp-muted">
                        <FiCheckCircle className="flex-shrink-0 mt-0.5" style={{ color: 'var(--sp-green)' }} />{b}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              {scholarship.deadline && (
                <div className="rounded-lg p-5 flex items-center gap-4" style={{ background: 'var(--sp-surface)', borderLeft: `3px solid ${daysLeft !== null && daysLeft <= 7 ? 'var(--sp-red)' : 'var(--sp-accent)'}` }}>
                  <FiCalendar className="text-xl flex-shrink-0" style={{ color: 'var(--sp-accent)' }} />
                  <div>
                    <p className="font-bold text-white text-sm">Application Deadline</p>
                    <p className="text-sm text-sp-muted">{format(new Date(scholarship.deadline), 'MMMM d, yyyy')}
                      {daysLeft !== null && daysLeft >= 0 && (
                        <span className="ml-2 font-semibold" style={{ color: daysLeft <= 7 ? 'var(--sp-red)' : daysLeft <= 30 ? 'var(--sp-accent)' : 'var(--sp-green)' }}>
                          ({daysLeft} days remaining)
                        </span>
                      )}
                    </p>
                  </div>
                </div>
              )}
            </div>
          )}

          {tab === 'eligibility' && (
            <div className="rounded-lg p-5 space-y-3" style={{ background: 'var(--sp-surface)' }}>
              <h3 className="font-bold text-white mb-4">Eligibility Criteria</h3>
              {[
                scholarship.eligibility?.minCGPA > 0 && { label:'Minimum CGPA', value: `${scholarship.eligibility.minCGPA} / 4.0` },
                { label:'Nationality', value: scholarship.eligibility?.nationality?.join(', ') || 'Open to all' },
                scholarship.eligibility?.gender !== 'any' && { label:'Gender', value: scholarship.eligibility?.gender },
                scholarship.level?.length > 0 && { label:'Academic Level', value: scholarship.level.join(', ') },
                scholarship.fields?.length > 0 && { label:'Fields', value: scholarship.fields.join(', ') },
              ].filter(Boolean).map((item, i) => (
                <div key={i} className="flex items-center justify-between py-3" style={{ borderBottom: '1px solid var(--sp-border)' }}>
                  <span className="text-sm text-sp-muted font-medium">{item.label}</span>
                  <span className="text-sm text-white font-semibold capitalize">{item.value}</span>
                </div>
              ))}
              {scholarship.eligibility?.otherRequirements?.map((req, i) => (
                <div key={i} className="flex items-start gap-2.5 py-2">
                  <FiCheckCircle className="flex-shrink-0 mt-0.5 text-sm" style={{ color: 'var(--sp-green)' }} />
                  <span className="text-sm text-sp-muted">{req}</span>
                </div>
              ))}
              <div className="pt-3">
                <Link to={`/check-eligibility?id=${id}`} className="btn-primary w-full justify-center">
                  Check My Eligibility <FiCheckCircle />
                </Link>
              </div>
            </div>
          )}

          {tab === 'how to apply' && (
            <div className="rounded-lg p-5" style={{ background: 'var(--sp-surface)' }}>
              <h3 className="font-bold text-white mb-4">Application Process</h3>
              <div className="space-y-4">
                {scholarship.applicationProcess?.map((step, i) => (
                  <div key={i} className="flex gap-4">
                    <div className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold text-black flex-shrink-0" style={{ background: 'var(--sp-green)' }}>{i+1}</div>
                    <p className="text-sm text-sp-muted pt-1">{step}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {tab === 'documents' && (
            <div className="rounded-lg p-5" style={{ background: 'var(--sp-surface)' }}>
              <h3 className="font-bold text-white mb-4">Required Documents</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mb-5">
                {scholarship.requiredDocuments?.map((doc, i) => (
                  <div key={i} className="flex items-center gap-3 p-3 rounded-md" style={{ background: 'var(--sp-elevated)' }}>
                    <div className="w-6 h-6 rounded-full flex items-center justify-center text-black text-xs font-bold flex-shrink-0" style={{ background: 'var(--sp-green)' }}>{i+1}</div>
                    <span className="text-sm text-sp-muted">{doc}</span>
                  </div>
                ))}
              </div>
              <button onClick={handleTrack} disabled={tracking} className="btn-primary w-full justify-center">
                <FiList />{tracking ? 'Adding...' : 'Start Application Tracker'}
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Alert Modal */}
      {alertModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: 'rgba(0,0,0,0.8)' }}>
          <div className="w-full max-w-md rounded-xl p-6 animate-slide-up" style={{ background: 'var(--sp-elevated)', border: '1px solid var(--sp-border-md)' }}>
            <div className="flex items-center justify-between mb-5">
              <h3 className="font-black text-white text-lg flex items-center gap-2">
                <FiBell style={{ color: 'var(--sp-green)' }} />Set Reminder Alert
              </h3>
              <button onClick={() => setAlertModal(false)} className="text-sp-muted hover:text-white transition-colors">
                <FiXCircle className="text-xl" />
              </button>
            </div>
            <div className="rounded-lg p-3 mb-5 flex items-start gap-3" style={{ background: 'var(--sp-surface)' }}>
              <span className="text-xl">🎓</span>
              <div>
                <p className="text-white font-semibold text-sm">{scholarship.name}</p>
                <p className="text-sp-muted text-xs">{scholarship.provider}</p>
                {scholarship.deadline && (
                  <p className="text-xs mt-1" style={{ color: 'var(--sp-accent)' }}>
                    Deadline: {format(new Date(scholarship.deadline), 'MMM d, yyyy')}
                  </p>
                )}
              </div>
            </div>
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-sp-muted mb-2 uppercase tracking-wider">Alert Date *</label>
                <input type="date" value={alertDate} onChange={e => setAlertDate(e.target.value)}
                  min={new Date().toISOString().split('T')[0]}
                  max={scholarship.deadline ? new Date(scholarship.deadline).toISOString().split('T')[0] : undefined}
                  className="sp-input" />
                <p className="text-xs text-sp-dim mt-1">We'll remind you on this date to apply</p>
              </div>
              <div>
                <label className="block text-xs font-semibold text-sp-muted mb-2 uppercase tracking-wider">Custom Message (optional)</label>
                <input type="text" value={alertMsg} onChange={e => setAlertMsg(e.target.value)}
                  placeholder={`Reminder: Apply for ${scholarship.name}`}
                  className="sp-input" />
              </div>
            </div>
            <div className="flex gap-3 mt-6">
              <button onClick={handleSetAlert} disabled={settingAlert || !alertDate} className="btn-primary flex-1 justify-center">
                <FiBell />{settingAlert ? 'Setting...' : 'Set Alert'}
              </button>
              <button onClick={() => setAlertModal(false)} className="btn-secondary px-5">Cancel</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
