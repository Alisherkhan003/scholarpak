import { useState, useEffect, useCallback } from 'react'
import { useSearchParams } from 'react-router-dom'
import { FiSearch, FiSliders, FiX } from 'react-icons/fi'
import API from '../utils/api'
import ScholarshipCard from '../components/ScholarshipCard'
import { useAuth } from '../context/AuthContext'

const FIELDS = ['','Engineering','Computer Science','Medicine','Business','Law','Arts','Social Sciences','Agriculture','Education','Sciences','Health','STEM','Development Studies']
const LEVELS = ['','undergraduate','postgraduate','phd','diploma']
const FUNDING = ['','full','partial','stipend','tuition-only']
const FUNDING_LABELS = { '':'All Types', full:'Fully Funded', partial:'Partial', stipend:'Stipend', 'tuition-only':'Tuition Only' }

export default function ScholarshipsPage() {
  const { user } = useAuth()
  const [searchParams, setSearchParams] = useSearchParams()
  const [scholarships, setScholarships] = useState([])
  const [loading, setLoading] = useState(true)
  const [pagination, setPagination] = useState({ page:1, pages:1, total:0 })
  const [savedIds, setSavedIds] = useState([])
  const [showFilters, setShowFilters] = useState(false)

  const [filters, setFilters] = useState({
    search: searchParams.get('search') || '',
    type: searchParams.get('type') || '',
    field: searchParams.get('field') || '',
    level: '',
    fundingType: searchParams.get('fundingType') || '',
    sortBy: 'deadline',
    page: 1,
  })

  const fetchScholarships = useCallback(async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams()
      Object.entries(filters).forEach(([k,v]) => { if(v) params.set(k,v) })
      params.set('limit','12')
      const { data } = await API.get(`/scholarships?${params}`)
      setScholarships(data.data)
      setPagination(data.pagination)
    } catch { setScholarships([]) }
    finally { setLoading(false) }
  }, [filters])

  useEffect(() => { fetchScholarships() }, [fetchScholarships])

  useEffect(() => {
    if (user) API.get('/users/saved-scholarships').then(({ data }) => setSavedIds(data.data.map(s => s._id))).catch(()=>{})
  }, [user])

  const set = (key, val) => setFilters(prev => ({ ...prev, [key]: val, page: 1 }))

  const activeCount = [filters.type, filters.field, filters.level, filters.fundingType].filter(Boolean).length

  const clearAll = () => setFilters({ search:'', type:'', field:'', level:'', fundingType:'', sortBy:'deadline', page:1 })

  const typeTabs = [
    { val:'', label:'All' },
    { val:'domestic', label:'🇵🇰 Pakistan' },
    { val:'international', label:'✈️ International' },
  ]

  return (
    <div className="pt-20 min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">

        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-black text-white mb-1">Browse Scholarships</h1>
          <p className="text-sm text-sp-muted">{pagination.total} scholarships available</p>
        </div>

        {/* Search + controls */}
        <div className="flex flex-col sm:flex-row gap-3 mb-5">
          <div className="relative flex-1">
            <FiSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-sp-muted text-sm" />
            <input type="text" value={filters.search} onChange={e => set('search', e.target.value)}
              placeholder="Search scholarships, providers, countries..."
              className="sp-input pl-11" />
          </div>
          <div className="flex gap-2">
            <button onClick={() => setShowFilters(!showFilters)}
              className="flex items-center gap-2 px-4 py-3 rounded-md text-sm font-semibold transition-all"
              style={{
                background: showFilters || activeCount > 0 ? 'rgba(29,185,84,0.15)' : 'var(--sp-elevated)',
                color: showFilters || activeCount > 0 ? 'var(--sp-green)' : 'var(--sp-muted)',
                border: `1px solid ${showFilters || activeCount > 0 ? 'rgba(29,185,84,0.4)' : 'transparent'}`
              }}>
              <FiSliders />
              Filters
              {activeCount > 0 && (
                <span className="w-5 h-5 rounded-full text-xs text-black font-bold flex items-center justify-center" style={{ background: 'var(--sp-green)' }}>{activeCount}</span>
              )}
            </button>
            <select value={filters.sortBy} onChange={e => set('sortBy', e.target.value)} className="sp-select w-auto text-sm pr-8">
              <option value="deadline">By Deadline</option>
              <option value="newest">Newest First</option>
              <option value="popular">Most Popular</option>
            </select>
          </div>
        </div>

        {/* Type tabs */}
        <div className="flex gap-2 mb-5">
          {typeTabs.map(tab => (
            <button key={tab.val} onClick={() => set('type', tab.val)}
              className="px-4 py-2 rounded-full text-sm font-semibold transition-all"
              style={{
                background: filters.type === tab.val ? 'var(--sp-white)' : 'var(--sp-surface)',
                color: filters.type === tab.val ? '#000' : 'var(--sp-muted)',
              }}>
              {tab.label}
            </button>
          ))}
        </div>

        {/* Filters panel */}
        {showFilters && (
          <div className="rounded-lg p-5 mb-5 animate-fade-in" style={{ background: 'var(--sp-surface)', border: '1px solid var(--sp-border)' }}>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-sp-muted mb-2 uppercase tracking-wider">Field of Study</label>
                <select value={filters.field} onChange={e => set('field', e.target.value)} className="sp-select text-sm">
                  {FIELDS.map(f => <option key={f} value={f}>{f || 'All Fields'}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-sp-muted mb-2 uppercase tracking-wider">Level</label>
                <select value={filters.level} onChange={e => set('level', e.target.value)} className="sp-select text-sm capitalize">
                  {LEVELS.map(l => <option key={l} value={l} className="capitalize">{l || 'All Levels'}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-sp-muted mb-2 uppercase tracking-wider">Funding Type</label>
                <select value={filters.fundingType} onChange={e => set('fundingType', e.target.value)} className="sp-select text-sm">
                  {FUNDING.map(f => <option key={f} value={f}>{FUNDING_LABELS[f]}</option>)}
                </select>
              </div>
            </div>
            {activeCount > 0 && (
              <div className="mt-4 pt-4 flex justify-end" style={{ borderTop: '1px solid var(--sp-border)' }}>
                <button onClick={clearAll} className="flex items-center gap-1.5 text-sm font-semibold transition-colors hover:text-white text-sp-muted">
                  <FiX />Clear All Filters
                </button>
              </div>
            )}
          </div>
        )}

        {/* Results */}
        {loading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {[...Array(8)].map((_, i) => (
              <div key={i} className="rounded-lg p-4" style={{ background: 'var(--sp-surface)' }}>
                <div className="sp-skeleton w-full aspect-square rounded-md mb-4" />
                <div className="sp-skeleton h-4 w-3/4 mb-2" />
                <div className="sp-skeleton h-3 w-1/2 mb-3" />
                <div className="sp-skeleton h-3 w-2/3" />
              </div>
            ))}
          </div>
        ) : scholarships.length === 0 ? (
          <div className="text-center py-20">
            <div className="text-5xl mb-4">🔍</div>
            <h3 className="text-xl font-bold text-white mb-2">No scholarships found</h3>
            <p className="text-sp-muted mb-6">Try changing your filters or search query</p>
            <button onClick={clearAll} className="btn-primary">Clear Filters</button>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
              {scholarships.map(s => (
                <div key={s._id} className="animate-fade-in">
                  <ScholarshipCard scholarship={s} savedIds={savedIds}
                    onSaveToggle={(id,saved) => setSavedIds(prev => saved ? [...prev,id] : prev.filter(i=>i!==id))} />
                </div>
              ))}
            </div>

            {/* Pagination */}
            {pagination.pages > 1 && (
              <div className="flex items-center justify-center gap-2 mt-10">
                <button onClick={() => set('page', filters.page - 1)} disabled={filters.page === 1}
                  className="btn-secondary py-2 px-4 text-sm disabled:opacity-40">Previous</button>
                <div className="flex gap-1">
                  {[...Array(Math.min(pagination.pages, 7))].map((_, i) => {
                    const p = i + 1
                    return (
                      <button key={p} onClick={() => set('page', p)}
                        className="w-9 h-9 rounded-full text-sm font-semibold transition-all"
                        style={{ background: p === filters.page ? 'var(--sp-white)' : 'var(--sp-surface)', color: p === filters.page ? '#000' : 'var(--sp-muted)' }}>
                        {p}
                      </button>
                    )
                  })}
                </div>
                <button onClick={() => set('page', filters.page + 1)} disabled={filters.page === pagination.pages}
                  className="btn-secondary py-2 px-4 text-sm disabled:opacity-40">Next</button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  )
}
