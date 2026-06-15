import { NavLink, useNavigate } from 'react-router-dom'
import {
  HiOutlineHome, HiOutlinePhone, HiOutlineClipboardList, HiOutlineChartBar,
  HiOutlineUserGroup, HiOutlineCalendar, HiOutlineBookOpen, HiOutlineCog,
  HiOutlineCreditCard, HiOutlineLogout, HiOutlineLightningBolt, HiOutlineLink,
  HiOutlineUsers, HiOutlineMenuAlt2, HiOutlineX
} from 'react-icons/hi'
import { useAuth } from '../../context/AuthContext'

const navSections = [
  {
    label: 'MAIN',
    items: [
      { to: '/dashboard', icon: HiOutlineHome, label: 'Dashboard' },
      { to: '/calls/new', icon: HiOutlineLightningBolt, label: 'Make a Call' },
    ]
  },
  {
    label: 'CALLS',
    items: [
      { to: '/calls', icon: HiOutlinePhone, label: 'Call History' },
      { to: '/analytics', icon: HiOutlineChartBar, label: 'Analytics' },
    ]
  },
  {
    label: 'CRM',
    items: [
      { to: '/leads', icon: HiOutlineUserGroup, label: 'Leads' },
      { to: '/appointments', icon: HiOutlineCalendar, label: 'Appointments' },
    ]
  },
  {
    label: 'AI TOOLS',
    items: [
      { to: '/knowledge-base', icon: HiOutlineBookOpen, label: 'Knowledge Base' },
    ]
  },
  {
    label: 'SYSTEM',
    items: [
      { to: '/integrations', icon: HiOutlineLink, label: 'Integrations' },
      { to: '/settings', icon: HiOutlineCog, label: 'Settings' },
      { to: '/billing', icon: HiOutlineCreditCard, label: 'Billing & Usage' },
    ]
  },
]

export default function Sidebar({ isOpen, onClose }) {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  const allSections = user?.role === 'admin'
    ? [...navSections, { label: 'ADMIN', items: [{ to: '/admin/users', icon: HiOutlineUsers, label: 'Manage Users' }] }]
    : navSections

  return (
    <aside className={`
      fixed lg:static inset-y-0 left-0 z-30
      w-64 sidebar-gradient border-r border-white/10
      flex flex-col transition-transform duration-300 ease-in-out
      ${isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
    `}>
      {/* Logo */}
      <div className="flex items-center justify-between px-4 py-5 border-b border-white/10">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-primary-500 to-purple-600 flex items-center justify-center shadow-lg">
            <svg viewBox="0 0 24 24" className="w-5 h-5 text-white fill-current">
              <path d="M12 3C6.48 3 2 7.48 2 13c0 2.12.63 4.09 1.71 5.73L2 22l3.36-1.66C6.9 21.29 9.36 22 12 22c5.52 0 10-4.48 10-10S17.52 2 12 2h0zm0 18c-2.12 0-4.09-.63-5.73-1.71L4 21l1.71-2.27C4.63 17.09 4 15.12 4 13c0-4.41 3.59-8 8-8s8 3.59 8 8-3.59 8-8 8z"/>
              <path d="M12 8.5c-.55 0-1 .45-1 1v5c0 .55.45 1 1 1s1-.45 1-1v-5c0-.55-.45-1-1-1zm-3 2.5c-.55 0-1 .45-1 1v2c0 .55.45 1 1 1s1-.45 1-1v-2c0-.55-.45-1-1-1zm6 0c-.55 0-1 .45-1 1v2c0 .55.45 1 1 1s1-.45 1-1v-2c0-.55-.45-1-1-1z"/>
            </svg>
          </div>
          <div>
            <span className="font-bold text-white text-base leading-none">AI Voice Hub</span>
            <span className="block text-xs text-primary-400 leading-none mt-0.5">Business Platform</span>
          </div>
        </div>
        <button onClick={onClose} className="lg:hidden p-1 rounded-lg text-gray-500 hover:text-white">
          <HiOutlineX className="w-5 h-5" />
        </button>
      </div>

      {/* Nav */}
      <nav className="flex-1 overflow-y-auto py-4 px-3 space-y-5">
        {allSections.map(section => (
          <div key={section.label}>
            <p className="text-xs font-semibold text-gray-600 uppercase tracking-wider px-3 mb-2">{section.label}</p>
            <div className="space-y-0.5">
              {section.items.map(item => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  onClick={onClose}
                  className={({ isActive }) =>
                    `nav-link ${isActive ? 'active' : ''}`
                  }
                >
                  <item.icon className="w-5 h-5 flex-shrink-0" />
                  <span>{item.label}</span>
                </NavLink>
              ))}
            </div>
          </div>
        ))}
      </nav>

      {/* User footer */}
      <div className="border-t border-white/10 p-3">
        <div className="flex items-center gap-3 px-2 py-2 rounded-lg mb-1">
          <div className="w-9 h-9 rounded-full bg-gradient-to-br from-primary-500 to-purple-600 flex items-center justify-center text-white text-sm font-bold flex-shrink-0">
            {user?.name?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) || 'U'}
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-medium text-white truncate">{user?.name}</p>
            <span className={`text-xs px-1.5 py-0.5 rounded-full ${user?.role === 'admin' ? 'bg-purple-500/20 text-purple-300' : 'bg-blue-500/20 text-blue-300'}`}>
              {user?.role}
            </span>
          </div>
        </div>
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-gray-500 hover:text-red-400 hover:bg-red-500/10 transition-all duration-200 text-sm"
        >
          <HiOutlineLogout className="w-4 h-4" />
          <span>Sign Out</span>
        </button>
      </div>
    </aside>
  )
}
