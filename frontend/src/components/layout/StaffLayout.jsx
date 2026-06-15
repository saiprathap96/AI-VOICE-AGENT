import { NavLink, useNavigate } from 'react-router-dom'
import { useState } from 'react'
import { Outlet } from 'react-router-dom'
import {
  HiOutlineHome, HiOutlinePhone, HiOutlineUserGroup, HiOutlineCalendar,
  HiOutlineBookOpen, HiOutlineLogout, HiOutlineLightningBolt,
  HiOutlineMenuAlt2, HiOutlineX, HiOutlineBriefcase
} from 'react-icons/hi'
import { useAuth } from '../../context/AuthContext'

const staffSections = [
  {
    label: 'OVERVIEW',
    items: [
      { to: '/staff/dashboard', icon: HiOutlineHome, label: 'My Dashboard' },
    ]
  },
  {
    label: 'CALL CENTER',
    items: [
      { to: '/staff/calls/new', icon: HiOutlineLightningBolt, label: 'Make AI Call' },
      { to: '/staff/calls', icon: HiOutlinePhone, label: 'Call History' },
    ]
  },
  {
    label: 'CRM',
    items: [
      { to: '/staff/leads', icon: HiOutlineUserGroup, label: 'My Leads' },
      { to: '/staff/appointments', icon: HiOutlineCalendar, label: 'Appointments' },
    ]
  },
  {
    label: 'RESOURCES',
    items: [
      { to: '/staff/knowledge-base', icon: HiOutlineBookOpen, label: 'Knowledge Base' },
    ]
  },
]

function StaffSidebar({ isOpen, onClose }) {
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
    `} style={{ background: 'linear-gradient(180deg, #071a2e 0%, #0a1f35 50%, #0d1117 100%)' }}>
      {/* Logo */}
      <div className="flex items-center justify-between px-4 py-5 border-b border-white/10">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-500 to-cyan-600 flex items-center justify-center shadow-lg">
            <HiOutlineBriefcase className="w-5 h-5 text-white" />
          </div>
          <div>
            <span className="font-bold text-white text-base leading-none">Staff Portal</span>
            <span className="block text-xs text-blue-400 leading-none mt-0.5">AI Voice Hub</span>
          </div>
        </div>
        <button onClick={onClose} className="lg:hidden p-1 rounded-lg text-gray-500 hover:text-white">
          <HiOutlineX className="w-5 h-5" />
        </button>
      </div>

      {/* Role badge */}
      <div className="mx-3 mt-3 px-3 py-2 rounded-lg bg-blue-500/10 border border-blue-500/20 flex items-center gap-2">
        <HiOutlineBriefcase className="w-4 h-4 text-blue-400 flex-shrink-0" />
        <span className="text-xs text-blue-300 font-medium">Staff Member</span>
      </div>

      {/* Nav */}
      <nav className="flex-1 overflow-y-auto py-4 px-3 space-y-5">
        {staffSections.map(section => (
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
          <div className="w-9 h-9 rounded-full bg-gradient-to-br from-blue-500 to-cyan-600 flex items-center justify-center text-white text-sm font-bold flex-shrink-0">
            {user?.name?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) || 'S'}
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-medium text-white truncate">{user?.name}</p>
            <span className="text-xs px-1.5 py-0.5 rounded-full bg-blue-500/20 text-blue-300">Staff</span>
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

export default function StaffLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false)

  return (
    <div className="flex h-screen bg-[#0d1117] overflow-hidden">
      {sidebarOpen && (
        <div className="fixed inset-0 z-20 bg-black/60 lg:hidden" onClick={() => setSidebarOpen(false)} />
      )}
      <StaffSidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <header className="flex items-center gap-3 px-4 py-3 border-b border-white/10 bg-[#0d1117]/80 backdrop-blur-sm">
          <button onClick={() => setSidebarOpen(true)} className="lg:hidden p-2 rounded-lg text-gray-400 hover:text-white">
            <HiOutlineMenuAlt2 className="w-5 h-5" />
          </button>
          <div className="flex-1" />
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-blue-500/10 border border-blue-500/20">
            <HiOutlineBriefcase className="w-4 h-4 text-blue-400" />
            <span className="text-xs text-blue-300 font-medium hidden sm:block">Staff Portal</span>
          </div>
        </header>
        <main className="flex-1 overflow-y-auto p-4 sm:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
