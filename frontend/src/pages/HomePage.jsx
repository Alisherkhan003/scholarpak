import { useState, useEffect } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { FiSearch, FiArrowRight, FiTrendingUp, FiGlobe, FiAward, FiClock } from 'react-icons/fi'
import { GiGraduateCap } from 'react-icons/gi'
import API from '../utils/api'
import ScholarshipCard from '../components/ScholarshipCard'
import { useAuth } from '../context/AuthContext'

const COUNTRIES = [
  { flag:'🇵🇰', name:'Pakistan', sub:'Domestic', q:'?type=domestic' },
  { flag:'🇬🇧', name:'UK', sub:'Chevening', q:'?search=United Kingdom' },
  { flag:'🇺🇸', name:'USA', sub:'Fulbright', q:'?search=United States' },
  { flag:'🇩🇪', name:'Germany', sub:'DAAD', q:'?search=Germany' },
  { flag:'🇦🇺', name:'Australia', sub:'Awards', q:'?search=Australia' },
  { flag:'🇹🇷', name:'Turkey', sub:'YTB', q:'?search=Turkey' },
  { flag:'🇨🇳', name:'China', sub:'CSC', q:'?search=China' },
  { flag:'🇯🇵', name:'Japan', sub:'MEXT', q:'?search=Japan' },
]

const FIELDS = ['Engineering','Computer Science','Medicine','Business','Law','Sciences','Agriculture','Education']

export default function HomePage() {
  const navigate = useNavigate()
  const { user } = useAuth()
  const [search, setSearch] = useState('')
  const [stats, setStats] = useState(null)
  const [featured, setFeatured] = useState([])
  const [deadline, setDeadline] = useState([])
  const [savedIds, setSavedIds] = useState([])

  useEffect(() => {
    API.get('/scholarships/stats').then(r => setStats(r.data.data)).catch(()=>{})
    API.get('/scholarships?featured=true&limit=8').then(r => setFeatured(r.data.data)).catch(()=>{})
    API.get('/scholarships?sortBy=deadline&limit=4').then(r => setDeadline(r.data.data)).catch(()=>{})
  }, [])

  useEffect(() => {
    if (user) API.get('/users/saved-scholarships').then(r => setSavedIds(r.data.data.map(s => s._id))).catch(()=>{})
  }, [user])

  const handleSearch = e => { e.preventDefault(); navigate(`/scholarships${search ? `?search=${encodeURIComponent(search)}` : ''}`) }

  const handleSaveToggle = (id, saved) => setSavedIds(prev => saved ? [...prev, id] : prev.filter(i => i !== id))

  return (
    <div className="pt-16">
      {/* ── HERO ── */}
      <section className="relative min-h-[85vh] flex items-center overflow-hidden">
        <div className="absolute inset-0" style={{ background: 'linear-gradient(180deg, #1a1a1a 0%, var(--sp-base) 100%)' }} />
        <div className="absolute inset-0 opacity-30" style={{ backgroundImage: 'radial-gradient(circle at 20% 50%, rgba(29,185,84,0.15) 0%, transparent 50%), radial-gradient(circle at 80% 20%, rgba(245,155,35,0.1) 0%, transparent 50%)' }} />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 w-full">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-semibold mb-6"
              style={{ background: 'rgba(29,185,84,0.15)', color: 'var(--sp-green)', border: '1px solid rgba(29,185,84,0.3)' }}>
              <span className="sp-alert-dot" style={{ width: 6, height: 6 }}></span>
              Pakistan's #1 Scholarship Platform
            </div>

            <h1 className="text-5xl sm:text-6xl lg:text-7xl font-black text-white leading-none mb-6 tracking-tight animate-slide-up">
              Find Your<br />
              <span style={{ color: 'var(--sp-green)' }}>Scholarship.</span>
            </h1>

            <p className="text-lg sm:text-xl mb-8 leading-relaxed max-w-xl animate-fade-in" style={{ color: 'var(--sp-muted)' }}>
              Browse 50+ scholarships from HEC, Ehsaas, Fulbright, Chevening and more. Check eligibility, set alerts, and never miss a deadline.
            </p>

            {/* Search bar */}
            <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-3 max-w-2xl animate-fade-in">
              <div className="relative flex-1">
                <FiSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-sp-muted text-base" />
                <input type="text" value={search} onChange={e => setSearch(e.target.value)}
                  placeholder="Search scholarships, countries, fields..."
                  className="sp-input pl-11 h-12 text-sm" style={{ borderRadius: 24 }} />
              </div>
              <button type="submit" className="btn-primary h-12 px-8 whitespace-nowrap" style={{ borderRadius: 24 }}>
                Search <FiArrowRight />
              </button>
            </form>

            {/* Quick tags */}
            <div className="flex flex-wrap gap-2 mt-4">
              {['HEC','Fulbright','Chevening','Fully Funded','Germany','Turkey'].map(tag => (
                <button key={tag} onClick={() => navigate(`/scholarships?search=${tag}`)}
                  className="px-3 py-1.5 text-xs font-medium rounded-full transition-all hover:text-white"
                  style={{ background: 'var(--sp-surface)', color: 'var(--sp-muted)', border: '1px solid var(--sp-border)' }}
                  onMouseOver={e => { e.currentTarget.style.borderColor = 'var(--sp-border-md)'; e.currentTarget.style.color = '#fff' }}
                  onMouseOut={e => { e.currentTarget.style.borderColor = 'var(--sp-border)'; e.currentTarget.style.color = 'var(--sp-muted)' }}>
                  {tag}
                </button>
              ))}
            </div>
          </div>

          {/* Stats */}
          {stats && (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-14 max-w-2xl">
              {[
                { n: `${stats.total}+`, l: 'Scholarships', icon: GiGraduateCap },
                { n: `${stats.domestic}`, l: 'Domestic', icon: FiAward },
                { n: `${stats.international}`, l: 'International', icon: FiGlobe },
                { n: `${stats.deadlineSoon}`, l: 'Closing Soon', icon: FiClock },
              ].map(s => (
                <div key={s.l} className="rounded-lg p-4 text-center" style={{ background: 'var(--sp-surface)' }}>
                  <div className="text-2xl font-black text-white mb-0.5">{s.n}</div>
                  <div className="text-xs text-sp-muted">{s.l}</div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* ── COUNTRIES ── */}
        <section className="py-10">
          <h2 className="text-xl font-black text-white mb-5">Browse by Country</h2>
          <div className="grid grid-cols-4 sm:grid-cols-8 gap-3">
            {COUNTRIES.map(c => (
              <button key={c.name} onClick={() => navigate(`/scholarships${c.q}`)}
                className="flex flex-col items-center gap-1.5 p-3 rounded-lg transition-all hover:-translate-y-0.5"
                style={{ background: 'var(--sp-surface)' }}
                onMouseOver={e => e.currentTarget.style.background = 'var(--sp-elevated)'}
                onMouseOut={e => e.currentTarget.style.background = 'var(--sp-surface)'}>
                <span className="text-2xl">{c.flag}</span>
                <span className="text-xs font-bold text-white">{c.name}</span>
                <span className="text-xs text-sp-dim">{c.sub}</span>
              </button>
            ))}
          </div>
        </section>

        {/* ── FEATURED ── */}
        <section className="py-8">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-black text-white">Featured Scholarships</h2>
            <Link to="/scholarships?featured=true" className="text-sm font-semibold transition-colors hover:text-white text-sp-muted">Show all</Link>
          </div>
          {featured.length > 0 ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
              {featured.map(s => (
                <div key={s._id} className="animate-fade-in">
                  <ScholarshipCard scholarship={s} savedIds={savedIds} onSaveToggle={handleSaveToggle} />
                </div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="rounded-lg p-4" style={{ background: 'var(--sp-surface)' }}>
                  <div className="sp-skeleton w-full aspect-square rounded-md mb-4" />
                  <div className="sp-skeleton h-4 w-3/4 mb-2" />
                  <div className="sp-skeleton h-3 w-1/2" />
                </div>
              ))}
            </div>
          )}
        </section>

        {/* ── CLOSING SOON ── */}
        {deadline.length > 0 && (
          <section className="py-8">
            <div className="flex items-center justify-between mb-5">
              <div className="flex items-center gap-2">
                <FiClock style={{ color: 'var(--sp-red)' }} />
                <h2 className="text-xl font-black text-white">Closing Soon</h2>
              </div>
              <Link to="/scholarships?sortBy=deadline" className="text-sm font-semibold text-sp-muted hover:text-white transition-colors">View all</Link>
            </div>
            <div className="space-y-2">
              {deadline.map(s => {
                const days = s.deadline ? Math.ceil((new Date(s.deadline) - new Date()) / (1000*60*60*24)) : null
                return (
                  <Link key={s._id} to={`/scholarships/${s._id}`}
                    className="flex items-center gap-4 p-4 rounded-lg transition-all group"
                    style={{ background: 'var(--sp-surface)' }}
                    onMouseOver={e => e.currentTarget.style.background = 'var(--sp-elevated)'}
                    onMouseOut={e => e.currentTarget.style.background = 'var(--sp-surface)'}>
                    <div className="w-12 h-12 rounded-md flex items-center justify-center text-2xl flex-shrink-0" style={{ background: 'var(--sp-elevated)' }}>
                      {({'Pakistan':'🇵🇰','United Kingdom':'🇬🇧','United States':'🇺🇸','Germany':'🇩🇪','Australia':'🇦🇺','Turkey':'🇹🇷','China':'🇨🇳','Japan':'🇯🇵'}[s.country])||'🌐'}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-bold text-sm text-white group-hover:text-sp-green transition-colors truncate">{s.name}</p>
                      <p className="text-xs text-sp-muted truncate">{s.provider}</p>
                    </div>
                    <div className="text-right flex-shrink-0">
                      <p className={`text-sm font-bold ${days !== null && days <= 7 ? 'text-sp-red' : days !== null && days <= 30 ? 'text-sp-accent' : 'text-sp-green'}`}>
                        {days === null ? 'Rolling' : days < 0 ? 'Closed' : `${days}d left`}
                      </p>
                    </div>
                  </Link>
                )
              })}
            </div>
          </section>
        )}

        {/* ── FIELDS ── */}
        <section className="py-8">
          <h2 className="text-xl font-black text-white mb-5">Browse by Field</h2>
          <div className="flex flex-wrap gap-2">
            {FIELDS.map(f => (
              <button key={f} onClick={() => navigate(`/scholarships?field=${f}`)}
                className="px-4 py-2 text-sm font-semibold rounded-full transition-all hover:text-white"
                style={{ background: 'var(--sp-surface)', color: 'var(--sp-muted)', border: '1px solid var(--sp-border)' }}
                onMouseOver={e => { e.currentTarget.style.background = 'var(--sp-elevated)'; e.currentTarget.style.color = '#fff'; e.currentTarget.style.borderColor = 'var(--sp-green)' }}
                onMouseOut={e => { e.currentTarget.style.background = 'var(--sp-surface)'; e.currentTarget.style.color = 'var(--sp-muted)'; e.currentTarget.style.borderColor = 'var(--sp-border)' }}>
                {f}
              </button>
            ))}
          </div>
        </section>

        {/* ── CTA ── */}
        <section className="py-10 mb-8">
          <div className="rounded-xl p-10 text-center" style={{ background: 'var(--sp-surface)' }}>
            <div className="text-4xl mb-4">🎓</div>
            <h2 className="text-3xl font-black text-white mb-3">Start Your Journey Today</h2>
            <p className="mb-6 max-w-lg mx-auto" style={{ color: 'var(--sp-muted)' }}>
              Create a free account to save scholarships, set custom alerts, track applications, and get personalized recommendations.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Link to="/register" className="btn-primary px-8 py-3">Create Free Account <FiArrowRight /></Link>
              <Link to="/scholarships" className="btn-secondary px-8 py-3">Browse Scholarships</Link>
            </div>
          </div>
        </section>
      </div>
    </div>
  )
}
