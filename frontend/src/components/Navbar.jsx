import { useState, useEffect } from 'react'
import { Link, NavLink, useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { FiHome, FiSearch, FiLayout, FiUser, FiLogOut, FiMenu, FiX, FiBell, FiChevronDown, FiCheckSquare, FiShield } from 'react-icons/fi'
import { GiGraduateCap } from 'react-icons/gi'
import API from '../utils/api'

export default function Navbar() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [mobileOpen, setMobileOpen] = useState(false)
  const [userMenuOpen, setUserMenuOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const [dueAlerts, setDueAlerts] = useState(0)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10)
    window.addEventListener('scroll', onScroll)
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    if (user) {
      API.get('/alerts/due').then(({ data }) => setDueAlerts(data.count || 0)).catch(() => {})
    }
  }, [user, location.pathname])

  const handleLogout = () => { logout(); setUserMenuOpen(false); navigate('/') }

  const navItems = [
    { to: '/', icon: FiHome, label: 'Home', end: true },
    { to: '/scholarships', icon: FiSearch, label: 'Browse' },
    { to: '/check-eligibility', icon: FiCheckSquare, label: 'Eligibility' },
  ]

  return (
    <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${scrolled ? 'backdrop-blur-xl' : ''}`}
      style={{ background: scrolled ? 'rgba(18,18,18,0.95)' : 'transparent', borderBottom: scrolled ? '1px solid var(--sp-border)' : 'none' }}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">

          {/* Logo */}
          <Link to="/" className="flex items-center gap-2 flex-shrink-0">
            <div className="w-8 h-8 rounded-full flex items-center justify-center" style={{ background: 'var(--sp-green)' }}>
              <GiGraduateCap className="text-black text-base" />
            </div>
            <span className="font-black text-lg tracking-tight text-white">Scholar<span style={{ color: 'var(--sp-green)' }}>Pak</span></span>
          </Link>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center gap-1">
            {navItems.map(item => (
              <NavLink key={item.to} to={item.to} end={item.end}
                className={({ isActive }) => `flex items-center gap-2 px-3 py-2 rounded-full text-sm font-semibold transition-all duration-150 ${isActive ? 'text-white bg-white/10' : 'text-sp-muted hover:text-white'}`}>
                <item.icon className="text-sm" />{item.label}
              </NavLink>
            ))}
            {user && (
              <>
                <NavLink to="/dashboard"
                  className={({ isActive }) => `flex items-center gap-2 px-3 py-2 rounded-full text-sm font-semibold transition-all duration-150 ${isActive ? 'text-white bg-white/10' : 'text-sp-muted hover:text-white'}`}>
                  <FiLayout className="text-sm" />Dashboard
                </NavLink>
                <NavLink to="/alerts"
                  className={({ isActive }) => `relative flex items-center gap-2 px-3 py-2 rounded-full text-sm font-semibold transition-all duration-150 ${isActive ? 'text-white bg-white/10' : 'text-sp-muted hover:text-white'}`}>
                  <FiBell className="text-sm" />Alerts
                  {dueAlerts > 0 && (
                    <span className="absolute -top-0.5 right-0.5 w-4 h-4 rounded-full text-black font-bold flex items-center justify-center" style={{ background: 'var(--sp-green)', fontSize: '9px' }}>{dueAlerts}</span>
                  )}
                </NavLink>
                {/* Admin link — only for admins */}
                {user.role === 'admin' && (
                  <NavLink to="/admin"
                    className={({ isActive }) => `flex items-center gap-2 px-3 py-2 rounded-full text-sm font-semibold transition-all duration-150 ${isActive ? 'text-black' : 'text-black'}`}
                    style={{ background: 'var(--sp-accent)' }}>
                    <FiShield className="text-sm" />Admin
                  </NavLink>
                )}
              </>
            )}
          </div>

          {/* Right side */}
          <div className="hidden md:flex items-center gap-3">
            {user ? (
              <div className="relative">
                <button onClick={() => setUserMenuOpen(!userMenuOpen)}
                  className="flex items-center gap-2 px-3 py-1.5 rounded-full transition-all"
                  style={{ background: 'var(--sp-elevated)' }}
                  onMouseOver={e => e.currentTarget.style.background = 'var(--sp-hover)'}
                  onMouseOut={e => e.currentTarget.style.background = 'var(--sp-elevated)'}>
                  <div className="w-7 h-7 rounded-full flex items-center justify-center font-bold text-sm text-black overflow-hidden" style={{ background: 'var(--sp-green)' }}>
                    {user.avatar
                      ? <img src={user.avatar} alt={user.name} className="w-full h-full object-cover" />
                      : user.name.charAt(0).toUpperCase()
                    }
                  </div>
                  <span className="text-sm font-semibold max-w-[100px] truncate text-white">{user.name.split(' ')[0]}</span>
                  {user.role === 'admin' && (
                    <span className="text-xs font-bold px-1.5 py-0.5 rounded-full text-black" style={{ background: 'var(--sp-accent)' }}>Admin</span>
                  )}
                  <FiChevronDown className={`text-xs transition-transform duration-200 text-sp-muted ${userMenuOpen ? 'rotate-180' : ''}`} />
                </button>

                {userMenuOpen && (
                  <div className="absolute right-0 top-full mt-2 w-56 rounded-lg shadow-2xl overflow-hidden animate-fade-in z-50"
                    style={{ background: 'var(--sp-elevated)', border: '1px solid var(--sp-border-md)' }}>
                    <div className="px-4 py-3" style={{ borderBottom: '1px solid var(--sp-border)' }}>
                      <p className="font-semibold text-sm text-white">{user.name}</p>
                      <p className="text-xs truncate text-sp-muted">{user.email}</p>
                      {user.role === 'admin' && (
                        <span className="text-xs font-bold px-2 py-0.5 rounded-full text-black mt-1 inline-block" style={{ background: 'var(--sp-accent)' }}>Admin Account</span>
                      )}
                    </div>
                    <div className="p-1">
                      {[
                        { to: '/profile', icon: FiUser, label: 'Profile' },
                        { to: '/dashboard', icon: FiLayout, label: 'Dashboard' },
                        { to: '/alerts', icon: FiBell, label: 'My Alerts' },
                      ].map(item => (
                        <Link key={item.to} to={item.to} onClick={() => setUserMenuOpen(false)}
                          className="flex items-center gap-3 px-3 py-2.5 rounded text-sm text-sp-muted transition-colors hover:text-white hover:bg-sp-hover">
                          <item.icon className="text-sm" />{item.label}
                        </Link>
                      ))}

                      {/* Admin Panel link in dropdown */}
                      {user.role === 'admin' && (
                        <Link to="/admin" onClick={() => setUserMenuOpen(false)}
                          className="flex items-center gap-3 px-3 py-2.5 rounded text-sm font-bold transition-colors hover:opacity-80"
                          style={{ color: 'var(--sp-accent)' }}>
                          <FiShield className="text-sm" />Admin Panel
                        </Link>
                      )}

                      <button onClick={handleLogout}
                        className="w-full flex items-center gap-3 px-3 py-2.5 rounded text-sm transition-colors hover:bg-sp-hover mt-1"
                        style={{ color: 'var(--sp-red)', borderTop: '1px solid var(--sp-border)' }}>
                        <FiLogOut className="text-sm" />Log Out
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Link to="/login" className="px-4 py-2 text-sm font-semibold text-sp-muted hover:text-white transition-colors">Log In</Link>
                <Link to="/register" className="btn-primary text-sm py-2 px-5">Sign Up Free</Link>
              </div>
            )}
          </div>

          {/* Mobile toggle */}
          <button className="md:hidden p-2 text-sp-muted hover:text-white transition-colors" onClick={() => setMobileOpen(!mobileOpen)}>
            {mobileOpen ? <FiX className="text-xl" /> : <FiMenu className="text-xl" />}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {mobileOpen && (
        <div className="md:hidden animate-fade-in" style={{ background: 'var(--sp-surface)', borderTop: '1px solid var(--sp-border)' }}>
          <div className="px-4 py-4 space-y-1">
            {[...navItems, ...(user ? [
              { to: '/dashboard', icon: FiLayout, label: 'Dashboard' },
              { to: '/alerts', icon: FiBell, label: 'Alerts', badge: dueAlerts },
              { to: '/profile', icon: FiUser, label: 'Profile' },
              ...(user.role === 'admin' ? [{ to: '/admin', icon: FiShield, label: 'Admin Panel', isAdmin: true }] : []),
            ] : [])].map(item => (
              <NavLink key={item.to} to={item.to} end={item.end} onClick={() => setMobileOpen(false)}
                className={({ isActive }) => `flex items-center gap-3 px-3 py-3 rounded-md text-sm font-semibold transition-colors ${isActive ? 'text-white bg-white/10' : item.isAdmin ? '' : 'text-sp-muted'}`}
                style={item.isAdmin ? { color: 'var(--sp-accent)' } : {}}>
                <item.icon />{item.label}
                {item.badge > 0 && (
                  <span className="ml-auto w-5 h-5 rounded-full text-xs text-black font-bold flex items-center justify-center" style={{ background: 'var(--sp-green)' }}>{item.badge}</span>
                )}
              </NavLink>
            ))}
            <div className="pt-3 flex gap-2" style={{ borderTop: '1px solid var(--sp-border)' }}>
              {user
                ? <button onClick={() => { handleLogout(); setMobileOpen(false) }} className="btn-secondary w-full justify-center py-2.5 text-sm" style={{ color: 'var(--sp-red)', borderColor: 'var(--sp-red)' }}><FiLogOut />Log Out</button>
                : <><Link to="/login" onClick={() => setMobileOpen(false)} className="btn-secondary flex-1 justify-center py-2.5 text-sm">Log In</Link><Link to="/register" onClick={() => setMobileOpen(false)} className="btn-primary flex-1 justify-center py-2.5 text-sm">Sign Up</Link></>
              }
            </div>
          </div>
        </div>
      )}
    </nav>
  )
}