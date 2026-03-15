import { useState, useEffect } from 'react'
import { useSearchParams, Link } from 'react-router-dom'
import { FiCheckCircle, FiXCircle, FiArrowRight, FiSearch } from 'react-icons/fi'
import API from '../utils/api'
import toast from 'react-hot-toast'

const FIELDS = ['','Engineering','Computer Science','Medicine','Business','Law','Arts','Social Sciences','Agriculture','Education','Sciences','Health']
const LEVELS = ['','undergraduate','postgraduate','phd','diploma']

export default function EligibilityCheckerPage() {
  const [searchParams] = useSearchParams()
  const preId = searchParams.get('id')
  const [step, setStep] = useState(preId ? 2 : 1)
  const [profile, setProfile] = useState({ cgpa:'', field:'', level:'', gender:'' })
  const [scholarships, setScholarships] = useState([])
  const [selected, setSelected] = useState(preId || '')
  const [results, setResults] = useState(null)
  const [loading, setLoading] = useState(false)
  const [fetching, setFetching] = useState(false)

  useEffect(() => {
    if (preId) { setSelected(preId); setStep(2); fetchAll() }
  }, [preId])

  const fetchAll = async () => {
    setFetching(true)
    try {
      const params = new URLSearchParams()
      if (profile.cgpa) params.set('cgpa', profile.cgpa)
      if (profile.field) params.set('field', profile.field)
      if (profile.level) params.set('level', profile.level)
      params.set('limit','20')
      const { data } = await API.get(`/scholarships?${params}`)
      setScholarships(data.data)
    } catch { toast.error('Error fetching scholarships') }
    finally { setFetching(false) }
  }

  const handleProfile = async e => {
    e.preventDefault()
    if (!profile.cgpa) { toast.error('Please enter your CGPA'); return }
    await fetchAll()
    setStep(2)
  }

  const check = async () => {
    if (!selected) { toast.error('Please select a scholarship'); return }
    setLoading(true)
    try {
      const { data } = await API.post(`/scholarships/${selected}/check-eligibility`, profile)
      setResults(data.data)
      setStep(3)
    } catch { toast.error('Check failed') }
    finally { setLoading(false) }
  }

  return (
    <div className="pt-20 min-h-screen">
      <div className="max-w-2xl mx-auto px-4 py-10">

        {/* Header */}
        <div className="text-center mb-10">
          <div className="w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4" style={{ background: 'rgba(29,185,84,0.15)', border: '1px solid rgba(29,185,84,0.3)' }}>
            <FiCheckCircle className="text-2xl" style={{ color: 'var(--sp-green)' }} />
          </div>
          <h1 className="text-3xl font-black text-white">Eligibility Checker</h1>
          <p className="text-sp-muted mt-2">Find out which scholarships you qualify for</p>
        </div>

        {/* Step indicator */}
        <div className="flex items-center justify-center gap-3 mb-10">
          {[1,2,3].map(s => (
            <div key={s} className="flex items-center gap-3">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold transition-all ${
                step > s ? 'text-black' : step === s ? 'text-white border-2' : 'text-sp-dim border'
              }`} style={{
                background: step > s ? 'var(--sp-green)' : 'transparent',
                borderColor: step === s ? 'var(--sp-green)' : 'var(--sp-border)'
              }}>
                {step > s ? <FiCheckCircle className="text-sm" /> : s}
              </div>
              {s < 3 && <div className="w-10 h-0.5 rounded-full transition-all" style={{ background: step > s ? 'var(--sp-green)' : 'var(--sp-border)' }} />}
            </div>
          ))}
        </div>

        {/* Step 1 */}
        {step === 1 && (
          <form onSubmit={handleProfile} className="rounded-xl p-6 animate-fade-in" style={{ background: 'var(--sp-surface)' }}>
            <h2 className="font-bold text-white text-lg mb-5">Your Academic Profile</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-sp-muted uppercase tracking-wider mb-2">CGPA (Required) *</label>
                <input type="number" step="0.01" min="0" max="4" value={profile.cgpa} onChange={e => setProfile(p=>({...p,cgpa:e.target.value}))} placeholder="e.g. 3.5" className="sp-input" required />
                <p className="text-xs text-sp-dim mt-1">Scale: 0.0 – 4.0</p>
              </div>
              <div>
                <label className="block text-xs font-semibold text-sp-muted uppercase tracking-wider mb-2">Field of Study</label>
                <select value={profile.field} onChange={e => setProfile(p=>({...p,field:e.target.value}))} className="sp-select">
                  {FIELDS.map(f => <option key={f} value={f}>{f || 'Select field...'}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-sp-muted uppercase tracking-wider mb-2">Academic Level</label>
                <select value={profile.level} onChange={e => setProfile(p=>({...p,level:e.target.value}))} className="sp-select capitalize">
                  {LEVELS.map(l => <option key={l} value={l} className="capitalize">{l || 'Select level...'}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-sp-muted uppercase tracking-wider mb-2">Gender</label>
                <select value={profile.gender} onChange={e => setProfile(p=>({...p,gender:e.target.value}))} className="sp-select">
                  <option value="">Prefer not to say</option>
                  <option value="male">Male</option>
                  <option value="female">Female</option>
                </select>
              </div>
            </div>
            <button type="submit" className="btn-primary w-full justify-center mt-6 py-3">
              Find Matching Scholarships <FiArrowRight />
            </button>
          </form>
        )}

        {/* Step 2 */}
        {step === 2 && (
          <div className="animate-fade-in">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-bold text-white">Select a Scholarship</h2>
              <button onClick={() => { setStep(1); setResults(null) }} className="text-sm text-sp-muted hover:text-white transition-colors">← Back</button>
            </div>
            {fetching ? (
              <div className="flex items-center justify-center h-40">
                <div className="w-8 h-8 border-2 border-t-transparent rounded-full animate-spin" style={{ borderColor: 'var(--sp-green)' }} />
              </div>
            ) : (
              <div className="space-y-2 max-h-96 overflow-y-auto pr-1 mb-5">
                {scholarships.map(s => (
                  <button key={s._id} onClick={() => setSelected(s._id)}
                    className="w-full text-left p-4 rounded-lg transition-all"
                    style={{
                      background: selected === s._id ? 'rgba(29,185,84,0.1)' : 'var(--sp-surface)',
                      border: `1px solid ${selected === s._id ? 'rgba(29,185,84,0.4)' : 'var(--sp-border)'}`
                    }}>
                    <div className="flex items-center gap-3">
                      <div className={`w-4 h-4 rounded-full border-2 flex-shrink-0 flex items-center justify-center transition-all ${selected === s._id ? 'border-sp-green' : 'border-sp-dim'}`}
                        style={{ borderColor: selected === s._id ? 'var(--sp-green)' : 'var(--sp-dim)' }}>
                        {selected === s._id && <div className="w-2 h-2 rounded-full" style={{ background: 'var(--sp-green)' }} />}
                      </div>
                      <div>
                        <p className="font-semibold text-sm text-white">{s.name}</p>
                        <p className="text-xs text-sp-muted">{s.provider} · {s.country}</p>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            )}
            <button onClick={check} disabled={!selected || loading} className="btn-primary w-full justify-center py-3 disabled:opacity-50">
              {loading ? <span className="flex items-center gap-2"><span className="w-4 h-4 border-2 border-t-transparent rounded-full animate-spin border-black" />Checking...</span> : <><FiSearch />Check Eligibility</>}
            </button>
          </div>
        )}

        {/* Step 3 */}
        {step === 3 && results && (
          <div className="animate-fade-in">
            {/* Score */}
            <div className="rounded-xl p-8 text-center mb-5" style={{
              background: results.eligible ? 'rgba(29,185,84,0.08)' : 'rgba(233,82,82,0.08)',
              border: `1px solid ${results.eligible ? 'rgba(29,185,84,0.3)' : 'rgba(233,82,82,0.3)'}`
            }}>
              <div className="text-6xl font-black mb-2" style={{ color: results.eligible ? 'var(--sp-green)' : 'var(--sp-red)' }}>
                {results.score}%
              </div>
              <div className="flex items-center justify-center gap-2">
                {results.eligible ? <FiCheckCircle style={{ color: 'var(--sp-green)' }} className="text-xl" /> : <FiXCircle style={{ color: 'var(--sp-red)' }} className="text-xl" />}
                <span className="font-black text-xl" style={{ color: results.eligible ? 'var(--sp-green)' : 'var(--sp-red)' }}>
                  {results.eligible ? 'You Qualify!' : 'Not Eligible'}
                </span>
              </div>
              <p className="text-sp-muted text-sm mt-1">{results.scholarship?.name}</p>
              {results.daysLeft !== null && (
                <div className="inline-flex items-center gap-1.5 mt-3 px-3 py-1 rounded-full text-xs font-semibold"
                  style={{ background: results.deadlineOpen ? 'rgba(29,185,84,0.15)' : 'rgba(255,255,255,0.05)', color: results.deadlineOpen ? 'var(--sp-green)' : 'var(--sp-muted)' }}>
                  {results.deadlineOpen ? `${results.daysLeft} days remaining` : 'Deadline passed'}
                </div>
              )}
            </div>

            {/* Breakdown */}
            {results.results?.length > 0 && (
              <div className="rounded-xl p-5 mb-5" style={{ background: 'var(--sp-surface)' }}>
                <h3 className="font-bold text-white mb-3">Criteria Breakdown</h3>
                <div className="space-y-2">
                  {results.results.map((r,i) => (
                    <div key={i} className="flex items-center gap-3 p-3 rounded-lg" style={{ background: 'var(--sp-elevated)' }}>
                      {r.passed ? <FiCheckCircle style={{ color:'var(--sp-green)' }} /> : <FiXCircle style={{ color:'var(--sp-red)' }} />}
                      <div className="flex-1">
                        <p className="text-white text-sm font-medium">{r.criterion}</p>
                        <p className="text-xs text-sp-dim">Required: {r.required}</p>
                      </div>
                      <span className="text-xs font-bold px-2 py-0.5 rounded-full" style={{
                        background: r.passed ? 'rgba(29,185,84,0.15)' : 'rgba(233,82,82,0.15)',
                        color: r.passed ? 'var(--sp-green)' : 'var(--sp-red)'
                      }}>{r.passed ? 'Pass' : 'Fail'}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="flex flex-col sm:flex-row gap-3">
              {results.eligible && results.deadlineOpen && (
                <a href={results.scholarship?.applicationUrl || '#'} target="_blank" rel="noopener noreferrer" className="btn-primary flex-1 justify-center">
                  Apply Now <FiArrowRight />
                </a>
              )}
              <button onClick={() => { setStep(1); setResults(null); setSelected('') }} className="btn-secondary flex-1 justify-center">
                Check Another
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
