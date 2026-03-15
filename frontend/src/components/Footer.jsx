import { Link } from 'react-router-dom'
import { GiGraduateCap } from 'react-icons/gi'
import { FiGithub, FiTwitter, FiMail } from 'react-icons/fi'

export default function Footer() {
  return (
    <footer style={{ background: 'var(--sp-black)', borderTop: '1px solid var(--sp-border)' }} className="mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
          <div className="col-span-2 md:col-span-1">
            <Link to="/" className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 rounded-full flex items-center justify-center" style={{ background: 'var(--sp-green)' }}>
                <GiGraduateCap className="text-black text-base" />
              </div>
              <span className="font-black text-lg text-white">Scholar<span style={{ color: 'var(--sp-green)' }}>Pak</span></span>
            </Link>
            <p className="text-sm leading-relaxed mb-4" style={{ color: 'var(--sp-muted)' }}>
              Pakistan's #1 scholarship discovery platform. Find, track, and apply for scholarships worldwide.
            </p>
            <div className="flex gap-3">
              {[
                { icon: FiMail, href: 'mailto:contact@scholarpak.com' },
                { icon: FiTwitter, href: '#' },
                { icon: FiGithub, href: '#' },
              ].map((s, i) => (
                <a key={i} href={s.href} className="w-9 h-9 rounded-full flex items-center justify-center transition-all hover:bg-white/10"
                  style={{ border: '1px solid var(--sp-border)', color: 'var(--sp-muted)' }}>
                  <s.icon className="text-sm" />
                </a>
              ))}
            </div>
          </div>

          {[
            { title: 'Scholarships', links: [
              { label: 'Domestic (Pakistan)', to: '/scholarships?type=domestic' },
              { label: 'International', to: '/scholarships?type=international' },
              { label: 'HEC Scholarships', to: '/scholarships?search=HEC' },
              { label: 'Fully Funded', to: '/scholarships?fundingType=full' },
              { label: 'Ehsaas Program', to: '/scholarships?search=Ehsaas' },
            ]},
            { title: 'Tools', links: [
              { label: 'Eligibility Checker', to: '/check-eligibility' },
              { label: 'Dashboard', to: '/dashboard' },
              { label: 'My Alerts', to: '/alerts' },
              { label: 'Application Tracker', to: '/dashboard' },
              { label: 'Profile Settings', to: '/profile' },
            ]},
            { title: 'Countries', links: [
              { label: 'United Kingdom', to: '/scholarships?search=United Kingdom' },
              { label: 'United States', to: '/scholarships?search=United States' },
              { label: 'Germany', to: '/scholarships?search=Germany' },
              { label: 'Australia', to: '/scholarships?search=Australia' },
              { label: 'Turkey', to: '/scholarships?search=Turkey' },
            ]},
          ].map(col => (
            <div key={col.title}>
              <h4 className="text-white font-semibold text-sm mb-4 uppercase tracking-wider">{col.title}</h4>
              <ul className="space-y-2">
                {col.links.map(link => (
                  <li key={link.label}>
                    <Link to={link.to} className="text-sm transition-colors hover:text-white" style={{ color: 'var(--sp-muted)' }}>{link.label}</Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-10 pt-6 flex flex-col md:flex-row items-center justify-between gap-3" style={{ borderTop: '1px solid var(--sp-border)' }}>
          <p className="text-sm" style={{ color: 'var(--sp-dim)' }}>© 2025 ScholarPak. All rights reserved.</p>
          <p className="text-sm" style={{ color: 'var(--sp-dim)' }}>Made with ♥ for Pakistani Students 🇵🇰</p>
        </div>
      </div>
    </footer>
  )
}
