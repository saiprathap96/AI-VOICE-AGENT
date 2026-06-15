import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { apiCalls, apiLeads, apiAppointments, apiAnalytics } from '../api/index'
import StatCard from '../components/ui/StatCard'
import Badge from '../components/ui/Badge'
import {
  HiOutlinePhone, HiOutlineCheckCircle, HiOutlineUserGroup, HiOutlineClock,
  HiOutlineXCircle, HiOutlineChartBar, HiOutlineCurrencyRupee, HiOutlineLightningBolt,
  HiOutlineUsers, HiOutlineCog, HiOutlineTrendingUp
} from 'react-icons/hi'

function fmt(secs) {
  if (!secs) return '0:00'
  const m = Math.floor(secs / 60), s = secs % 60
  return `${m}:${String(s).padStart(2, '0')}`
}

const STATUS_COLORS = { completed: 'success', missed: 'danger', failed: 'danger', 'in-progress': 'info', initiated: 'neutral', 'human-handoff': 'warning' }
const SENTIMENT_COLORS = { happy: 'success', interested: 'info', neutral: 'neutral', angry: 'danger', confused: 'warning' }

export default function AdminDashboard() {
  const { user, business } = useAuth()
  const [analytics, setAnalytics] = useState(null)
  const [recentCalls, setRecentCalls] = useState([])
  const [recentLeads, setRecentLeads] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const load = async () => {
      try {
        const [aRes, cRes, lRes] = await Promise.all([
          apiAnalytics.getAnalytics({ period: '30' }),
          apiCalls.getCalls({ limit: 6 }),
          apiLeads.getLeads({ limit: 5 }),
        ])
        setAnalytics(aRes.data.data)
        setRecentCalls(cRes.data.data || [])
        setRecentLeads(lRes.data.data || [])
      } catch (e) { console.error(e) }
      finally { setLoading(false) }
    }
    load()
  }, [])

  const ov = analytics?.overview || {}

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
            Welcome back, {user?.name?.split(' ')[0]} 👑
          </h1>
          <p className="text-gray-400 text-sm mt-1">
            {business?.name} · Admin Dashboard · {new Date().toLocaleDateString('en-IN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
          </p>
        </div>
        <div className="flex gap-2">
          <Link to="/admin/calls/new" className="btn-primary bg-purple-600 hover:bg-purple-700 self-start sm:self-auto">
            <HiOutlineLightningBolt className="w-4 h-4" />
            Make AI Call
          </Link>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Total Calls" value={ov.totalCalls || 0} icon={HiOutlinePhone} color="purple" change="+12%" changeType="up" subtitle="All time" />
        <StatCard title="Successful" value={ov.successfulCalls || 0} icon={HiOutlineCheckCircle} color="green" change="+8%" changeType="up" subtitle="Completed calls" />
        <StatCard title="Leads Captured" value={ov.totalLeads || 0} icon={HiOutlineUserGroup} color="blue" change="+23%" changeType="up" subtitle="From calls" />
        <StatCard title="Conversion Rate" value={`${ov.conversionRate || 0}%`} icon={HiOutlineTrendingUp} color="orange" change="+2%" changeType="up" subtitle="Leads from calls" />
      </div>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Missed Calls" value={ov.missedCalls || 0} icon={HiOutlineXCircle} color="red" subtitle="Need follow-up" />
        <StatCard title="Avg Duration" value={fmt(ov.avgCallDuration || 0)} icon={HiOutlineClock} color="blue" subtitle="Per call" />
        <StatCard title="Minutes Used" value={`${ov.totalMinutes || 0}m`} icon={HiOutlineChartBar} color="emerald" subtitle="This month" />
        <StatCard title="Est. Cost" value={`₹${((ov.estimatedCost || 0) * 83).toFixed(0)}`} icon={HiOutlineCurrencyRupee} color="yellow" subtitle="This month" />
      </div>

      {/* Admin Quick Links */}
      <div className="grid sm:grid-cols-3 gap-4">
        {[
          { to: '/admin/users', icon: '👥', label: 'Manage Staff', desc: 'Add & manage team members', color: 'from-purple-500/10 to-pink-500/10 border-purple-500/20' },
          { to: '/admin/settings', icon: '⚙️', label: 'Platform Settings', desc: 'Configure AI voice & behaviors', color: 'from-blue-500/10 to-cyan-500/10 border-blue-500/20' },
          { to: '/admin/billing', icon: '💳', label: 'Billing & Usage', desc: 'Track costs and plan limits', color: 'from-emerald-500/10 to-teal-500/10 border-emerald-500/20' },
        ].map(a => (
          <Link key={a.to} to={a.to} className={`glass-card p-4 flex items-center gap-3 bg-gradient-to-br ${a.color} border hover:scale-[1.02] transition-transform duration-200`}>
            <span className="text-3xl">{a.icon}</span>
            <div>
              <p className="text-white font-semibold text-sm">{a.label}</p>
              <p className="text-gray-400 text-xs mt-0.5">{a.desc}</p>
            </div>
          </Link>
        ))}
      </div>

      {/* Recent Calls + Leads */}
      <div className="grid lg:grid-cols-2 gap-6">
        {/* Recent Calls */}
        <div className="glass-card">
          <div className="flex items-center justify-between p-4 border-b border-white/10">
            <h2 className="section-title">Recent Calls</h2>
            <Link to="/admin/calls" className="text-purple-400 hover:text-purple-300 text-sm">View all →</Link>
          </div>
          <div className="divide-y divide-white/5">
            {recentCalls.length === 0 ? (
              <div className="p-6 text-center text-gray-500">No calls yet</div>
            ) : recentCalls.map(call => (
              <Link key={call._id} to={`/admin/calls/${call._id}`} className="flex items-center gap-3 p-4 hover:bg-white/5 transition-colors">
                <div className="w-8 h-8 rounded-full bg-purple-500/10 border border-purple-500/20 flex items-center justify-center flex-shrink-0">
                  <HiOutlinePhone className="w-4 h-4 text-purple-400" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-white text-sm font-medium truncate">{call.customerName}</p>
                  <p className="text-gray-500 text-xs">{fmt(call.duration)}</p>
                </div>
                <div className="flex flex-col items-end gap-1">
                  <Badge variant={STATUS_COLORS[call.status] || 'neutral'}>{call.status}</Badge>
                  <Badge variant={SENTIMENT_COLORS[call.sentiment] || 'neutral'}>{call.sentiment}</Badge>
                </div>
              </Link>
            ))}
          </div>
        </div>

        {/* Recent Leads */}
        <div className="glass-card">
          <div className="flex items-center justify-between p-4 border-b border-white/10">
            <h2 className="section-title">Recent Leads</h2>
            <Link to="/admin/leads" className="text-purple-400 hover:text-purple-300 text-sm">View all →</Link>
          </div>
          <div className="divide-y divide-white/5">
            {recentLeads.length === 0 ? (
              <div className="p-6 text-center text-gray-500">No leads yet</div>
            ) : recentLeads.map(lead => (
              <div key={lead._id} className="flex items-center gap-3 p-4">
                <div className="w-8 h-8 rounded-full bg-blue-500/10 border border-blue-500/20 flex items-center justify-center flex-shrink-0">
                  <HiOutlineUserGroup className="w-4 h-4 text-blue-400" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-white text-sm font-medium truncate">{lead.name}</p>
                  <p className="text-gray-500 text-xs truncate">{lead.requirement}</p>
                </div>
                <Badge variant="info">{lead.status?.replace('-', ' ')}</Badge>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
