import { NavLink, useNavigate } from 'react-router-dom'
import { useState } from 'react'
import { Outlet } from 'react-router-dom'
import {
  HiOutlineHome, HiOutlinePhone, HiOutlineChartBar, HiOutlineUserGroup,
  HiOutlineCalendar, HiOutlineBookOpen, HiOutlineCog, HiOutlineCreditCard,
  HiOutlineLogout, HiOutlineLightningBolt, HiOutlineLink, HiOutlineUsers,
  HiOutlineMenuAlt2, HiOutlineX, HiOutlineShieldCheck
} from 'react-icons/hi'
import { useAuth } from '../../context/AuthContext'

const adminSections = [
  {
    label: 'OVERVIEW',
    items: [
      { to: '/admin/dashboard', icon: HiOutlineHome, label: 'Dashboard' },
      { to: '/admin/analytics', icon: HiOutlineChartBar, label: 'Analytics' },
    ]
  },
  {
    label: 'CALL CENTER',
    items: [
      { to: '/admin/calls/new', icon: HiOutlineLightningBolt, label: 'Make AI Call' },
      { to: '/admin/calls', icon: HiOutlinePhone, label: 'Call History' },
    ]
  },
  {
    label: 'CRM',
    items: [
      { to: '/admin/leads', icon: HiOutlineUserGroup, label: 'Leads' },
      { to: '/admin/appointments', icon: HiOutlineCalendar, label: 'Appointments' },
    ]
  },
  {
    label: 'AI TOOLS',
    items: [
      { to: '/admin/knowledge-base', icon: HiOutlineBookOpen, label: 'Knowledge Base' },
      { to: '/admin/integrations', icon: HiOutlineLink, label: 'Integrations' },
    ]
  },
  {
    label: 'ADMINISTRATION',
    items: [
      { to: '/admin/users', icon: HiOutlineUsers, label: 'Manage Staff' },
      { to: '/admin/settings', icon: HiOutlineCog, label: 'Settings' },
      { to: '/admin/billing', icon: HiOutlineCreditCard, label: 'Billing & Usage' },
    ]
  },
]

function AdminSidebar({ isOpen, onClose }) {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  return (
    <aside className={`
      fixed lg:static inset-y-0 left-0 z-30
      w-64 flex flex-col transition-transform duration-300 ease-in-out
      border-r border-white/10
      ${isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
    `} style={{ background: 'linear-gradient(180deg, #0f0a1e 0%, #1a0a2e 50%, #0d1117 100%)' }}>
      {/* Logo */}
      <div className="flex items-center justify-between px-4 py-5 border-b border-white/10">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-purple-500 to-pink-600 flex items-center justify-center shadow-lg">
            <HiOutlineShieldCheck className="w-5 h-5 text-white" />
          </div>
          <div>
            <span className="font-bold text-white text-base leading-none">Admin Portal</span>
            <span className="block text-xs text-purple-400 leading-none mt-0.5">AI Voice Hub</span>
          </div>
        </div>
        <button onClick={onClose} className="lg:hidden p-1 rounded-lg text-gray-500 hover:text-white">
          <HiOutlineX className="w-5 h-5" />
        </button>
      </div>

      {/* Role badge */}
      <div className="mx-3 mt-3 px-3 py-2 rounded-lg bg-purple-500/10 border border-purple-500/20 flex items-center gap-2">
        <HiOutlineShieldCheck className="w-4 h-4 text-purple-400 flex-shrink-0" />
        <span className="text-xs text-purple-300 font-medium">Business Administrator</span>
      </div>

      {/* Nav */}
      <nav className="flex-1 overflow-y-auto py-4 px-3 space-y-5">
        {adminSections.map(section => (
          <div key={section.label}>
            <p className="text-xs font-semibold text-gray-600 uppercase tracking-wider px-3 mb-2">{section.label}</p>
            <div className="space-y-0.5">
              {section.items.map(item => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  onClick={onClose}
                  className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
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
          <div className="w-9 h-9 rounded-full bg-gradient-to-br from-purple-500 to-pink-600 flex items-center justify-center text-white text-sm font-bold flex-shrink-0">
            {user?.name?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) || 'A'}
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-medium text-white truncate">{user?.name}</p>
            <span className="text-xs px-1.5 py-0.5 rounded-full bg-purple-500/20 text-purple-300">Admin</span>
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

export default function AdminLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false)

  return (
    <div className="flex h-screen bg-[#0d1117] overflow-hidden">
      {sidebarOpen && (
        <div className="fixed inset-0 z-20 bg-black/60 lg:hidden" onClick={() => setSidebarOpen(false)} />
      )}
      <AdminSidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <header className="flex items-center gap-3 px-4 py-3 border-b border-white/10 bg-[#0d1117]/80 backdrop-blur-sm">
          <button onClick={() => setSidebarOpen(true)} className="lg:hidden p-2 rounded-lg text-gray-400 hover:text-white">
            <HiOutlineMenuAlt2 className="w-5 h-5" />
          </button>
          <div className="flex-1" />
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-purple-500/10 border border-purple-500/20">
            <HiOutlineShieldCheck className="w-4 h-4 text-purple-400" />
            <span className="text-xs text-purple-300 font-medium hidden sm:block">Admin Portal</span>
          </div>
        </header>
        <main className="flex-1 overflow-y-auto p-4 sm:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
