import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { apiCalls, apiLeads, apiAppointments } from '../api/index'
import Badge from '../components/ui/Badge'
import StatCard from '../components/ui/StatCard'
import {
  HiOutlinePhone, HiOutlineCheckCircle, HiOutlineUserGroup,
  HiOutlineCalendar, HiOutlineLightningBolt, HiOutlineClock
} from 'react-icons/hi'
import { formatDistanceToNow } from 'date-fns'

function fmt(secs) {
  if (!secs) return '0:00'
  const m = Math.floor(secs / 60), s = secs % 60
  return `${m}:${String(s).padStart(2, '0')}`
}

const STATUS_COLORS = { completed: 'success', missed: 'danger', failed: 'danger', 'in-progress': 'info', initiated: 'neutral', 'human-handoff': 'warning' }
const APPT_COLORS = { scheduled: 'info', confirmed: 'success', completed: 'neutral', cancelled: 'danger' }

export default function StaffDashboard() {
  const { user } = useAuth()
  const [calls, setCalls] = useState([])
  const [leads, setLeads] = useState([])
  const [appointments, setAppointments] = useState([])
  const [loading, setLoading] = useState(true)
  const [stats, setStats] = useState({ totalCalls: 0, completedCalls: 0, leadsCount: 0, todayAppts: 0 })

  useEffect(() => {
    const load = async () => {
      try {
        const [cRes, lRes, aRes] = await Promise.all([
          apiCalls.getCalls({ limit: 8 }),
          apiLeads.getLeads({ limit: 5 }),
          apiAppointments.getAppointments({ limit: 5 }),
        ])
        const allCalls = cRes.data.data || []
        const allLeads = lRes.data.data || []
        const allAppts = aRes.data.data || []
        setCalls(allCalls)
        setLeads(allLeads)
        setAppointments(allAppts)
        const today = new Date().toDateString()
        setStats({
          totalCalls: allCalls.length,
          completedCalls: allCalls.filter(c => c.status === 'completed').length,
          leadsCount: allLeads.length,
          todayAppts: allAppts.filter(a => new Date(a.date).toDateString() === today).length,
        })
      } catch (e) { console.error(e) }
      finally { setLoading(false) }
    }
    load()
  }, [])

  if (loading) return (
    <div className="space-y-6 animate-in">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[1,2,3,4].map(i => <div key={i} className="glass-card h-28 animate-pulse" />)}
      </div>
    </div>
  )

  return (
    <div className="space-y-6 animate-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="page-title">
            Hello, {user?.name?.split(' ')[0]} 👋
          </h1>
          <p className="text-gray-400 text-sm mt-1">
            Staff Dashboard · {new Date().toLocaleDateString('en-IN', { weekday: 'long', month: 'long', day: 'numeric' })}
          </p>
        </div>
        <Link to="/staff/calls/new" className="btn-primary bg-blue-600 hover:bg-blue-700 self-start sm:self-auto">
          <HiOutlineLightningBolt className="w-4 h-4" />
          Make AI Call
        </Link>
      </div>

      {/* Today Summary */}
      <div className="glass-card p-4 border border-blue-500/20 bg-gradient-to-r from-blue-500/5 to-cyan-500/5">
        <p className="text-xs font-semibold text-blue-400 uppercase tracking-wider mb-3">📊 Your Activity Summary</p>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div className="text-center">
            <p className="text-2xl font-bold text-white">{stats.totalCalls}</p>
            <p className="text-xs text-gray-400">Total Calls</p>
          </div>
          <div className="text-center">
            <p className="text-2xl font-bold text-green-400">{stats.completedCalls}</p>
            <p className="text-xs text-gray-400">Completed</p>
          </div>
          <div className="text-center">
            <p className="text-2xl font-bold text-blue-400">{stats.leadsCount}</p>
            <p className="text-xs text-gray-400">My Leads</p>
          </div>
          <div className="text-center">
            <p className="text-2xl font-bold text-purple-400">{stats.todayAppts}</p>
            <p className="text-xs text-gray-400">Today's Appts</p>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="grid sm:grid-cols-3 gap-3">
        {[
          { to: '/staff/calls/new', icon: '📞', label: 'Make New AI Call', color: 'border-blue-500/20 hover:bg-blue-500/10' },
          { to: '/staff/leads', icon: '👥', label: 'View My Leads', color: 'border-purple-500/20 hover:bg-purple-500/10' },
          { to: '/staff/appointments', icon: '📅', label: 'My Appointments', color: 'border-emerald-500/20 hover:bg-emerald-500/10' },
        ].map(a => (
          <Link key={a.to} to={a.to} className={`glass-card p-3 flex items-center gap-3 border transition-all duration-200 ${a.color}`}>
            <span className="text-2xl">{a.icon}</span>
            <span className="text-sm text-white font-medium">{a.label}</span>
          </Link>
        ))}
      </div>

      {/* Calls + Appointments */}
      <div className="grid lg:grid-cols-2 gap-6">
        {/* My Recent Calls */}
        <div className="glass-card">
          <div className="flex items-center justify-between p-4 border-b border-white/10">
            <h2 className="section-title">My Recent Calls</h2>
            <Link to="/staff/calls" className="text-blue-400 hover:text-blue-300 text-sm">View all →</Link>
          </div>
          <div className="divide-y divide-white/5">
            {calls.length === 0 ? (
              <div className="p-6 text-center text-gray-500">
                No calls yet. <Link to="/staff/calls/new" className="text-blue-400">Make your first call →</Link>
              </div>
            ) : calls.slice(0, 6).map(call => (
              <Link key={call._id} to={`/staff/calls/${call._id}`} className="flex items-center gap-3 p-3 hover:bg-white/5 transition-colors">
                <div className="w-8 h-8 rounded-full bg-blue-500/10 border border-blue-500/20 flex items-center justify-center flex-shrink-0">
                  <HiOutlinePhone className="w-4 h-4 text-blue-400" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-white text-sm font-medium truncate">{call.customerName}</p>
                  <p className="text-gray-500 text-xs">{fmt(call.duration)} · {call.direction}</p>
                </div>
                <Badge variant={STATUS_COLORS[call.status] || 'neutral'}>{call.status}</Badge>
              </Link>
            ))}
          </div>
        </div>

        {/* Upcoming Appointments */}
        <div className="glass-card">
          <div className="flex items-center justify-between p-4 border-b border-white/10">
            <h2 className="section-title">My Appointments</h2>
            <Link to="/staff/appointments" className="text-blue-400 hover:text-blue-300 text-sm">View all →</Link>
          </div>
          <div className="divide-y divide-white/5">
            {appointments.length === 0 ? (
              <div className="p-6 text-center text-gray-500">No upcoming appointments</div>
            ) : appointments.map(appt => (
              <div key={appt._id} className="flex items-center gap-3 p-3">
                <div className="w-8 h-8 rounded-full bg-purple-500/10 border border-purple-500/20 flex items-center justify-center flex-shrink-0">
                  <HiOutlineCalendar className="w-4 h-4 text-purple-400" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-white text-sm font-medium truncate">{appt.customerName}</p>
                  <p className="text-gray-500 text-xs">{new Date(appt.date).toLocaleDateString('en-IN')} at {appt.time}</p>
                </div>
                <Badge variant={APPT_COLORS[appt.status] || 'neutral'}>{appt.status}</Badge>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* My Recent Leads */}
      <div className="glass-card">
        <div className="flex items-center justify-between p-4 border-b border-white/10">
          <h2 className="section-title">My Recent Leads</h2>
          <Link to="/staff/leads" className="text-blue-400 hover:text-blue-300 text-sm">View all →</Link>
        </div>
        <div className="divide-y divide-white/5">
          {leads.length === 0 ? (
            <div className="p-6 text-center text-gray-500">No leads captured yet</div>
          ) : leads.map(lead => (
            <div key={lead._id} className="flex items-center gap-3 p-3">
              <div className="w-8 h-8 rounded-full bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center flex-shrink-0">
                <HiOutlineUserGroup className="w-4 h-4 text-emerald-400" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-white text-sm font-medium truncate">{lead.name}</p>
                <p className="text-gray-500 text-xs truncate">{lead.requirement} · {lead.phone}</p>
              </div>
              <div className="text-right">
                <Badge variant="info">{lead.status?.replace('-', ' ')}</Badge>
                <p className="text-gray-600 text-xs mt-1">{formatDistanceToNow(new Date(lead.createdAt), { addSuffix: true })}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
