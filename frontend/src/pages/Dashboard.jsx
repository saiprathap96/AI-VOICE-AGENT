import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { apiCalls, apiLeads, apiAppointments, apiAnalytics } from '../api/index'
import Badge from '../components/ui/Badge'
import StatCard from '../components/ui/StatCard'
import {
  HiOutlinePhone, HiOutlineCheckCircle, HiOutlineXCircle, HiOutlineClock,
  HiOutlineUserGroup, HiOutlineCurrencyRupee, HiOutlineChartBar, HiOutlineLightningBolt
} from 'react-icons/hi'
import { formatDistanceToNow } from 'date-fns'

const SENTIMENT_COLORS = { happy: 'success', interested: 'info', neutral: 'neutral', angry: 'danger', confused: 'warning' }
const STATUS_COLORS = { completed: 'success', missed: 'danger', failed: 'danger', 'in-progress': 'info', initiated: 'neutral', 'human-handoff': 'warning' }
const LEAD_COLORS = { new: 'info', interested: 'success', 'not-interested': 'danger', 'follow-up-required': 'warning', 'appointment-booked': 'purple', complaint: 'danger' }

function fmt(secs) {
  if (!secs) return '0:00'
  const m = Math.floor(secs / 60), s = secs % 60
  return `${m}:${String(s).padStart(2, '0')}`
}

export default function Dashboard() {
  const { user } = useAuth()
  const [analytics, setAnalytics] = useState(null)
  const [recentCalls, setRecentCalls] = useState([])
  const [recentLeads, setRecentLeads] = useState([])
  const [appointments, setAppointments] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const load = async () => {
      try {
        const [aRes, cRes, lRes, apRes] = await Promise.all([
          apiAnalytics.getAnalytics({ period: '30' }),
          apiCalls.getCalls({ limit: 5 }),
          apiLeads.getLeads({ limit: 5 }),
          apiAppointments.getAppointments({ limit: 3 }),
        ])
        setAnalytics(aRes.data.data)
        setRecentCalls(cRes.data.data || [])
        setRecentLeads(lRes.data.data || [])
        setAppointments(apRes.data.data || [])
      } catch (e) {
        console.error(e)
      } finally {
        setLoading(false)
      }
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
          <h1 className="page-title">Good {new Date().getHours() < 12 ? 'morning' : 'afternoon'}, {user?.name?.split(' ')[0]} 👋</h1>
          <p className="text-gray-400 text-sm mt-1">{new Date().toLocaleDateString('en-IN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
        </div>
        <Link to="/calls/new" className="btn-primary bg-green-600 hover:bg-green-700 self-start sm:self-auto">
          <HiOutlineLightningBolt className="w-4 h-4" />
          Make AI Call
        </Link>
      </div>

      {/* Stats Row 1 */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Total Calls" value={ov.totalCalls || 0} icon={HiOutlinePhone} color="blue" change="+12%" changeType="up" subtitle="All time" />
        <StatCard title="Successful" value={ov.successfulCalls || 0} icon={HiOutlineCheckCircle} color="green" change="+8%" changeType="up" subtitle="Completed calls" />
        <StatCard title="Leads Captured" value={ov.totalLeads || 0} icon={HiOutlineUserGroup} color="purple" change="+23%" changeType="up" subtitle="From calls" />
        <StatCard title="Minutes Used" value={`${ov.totalMinutes || 0}m`} icon={HiOutlineClock} color="orange" change="+5%" changeType="up" subtitle="This month" />
      </div>

      {/* Stats Row 2 */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Missed Calls" value={ov.missedCalls || 0} icon={HiOutlineXCircle} color="red" change="-3%" changeType="down" subtitle="Need follow-up" />
        <StatCard title="Avg Duration" value={`${fmt(ov.avgCallDuration || 0)}`} icon={HiOutlineClock} color="teal" subtitle="Per call" />
        <StatCard title="Conversion Rate" value={`${ov.conversionRate || 0}%`} icon={HiOutlineChartBar} color="indigo" change="+2%" changeType="up" subtitle="Leads from calls" />
        <StatCard title="Est. Cost" value={`₹${((ov.estimatedCost || 0) * 83).toFixed(0)}`} icon={HiOutlineCurrencyRupee} color="yellow" subtitle="This month" />
      </div>

      {/* Tables & Panels */}
      <div className="grid lg:grid-cols-3 gap-6">
        {/* Recent Calls */}
        <div className="lg:col-span-2 glass-card">
          <div className="flex items-center justify-between p-4 border-b border-white/10">
            <h2 className="section-title">Recent Calls</h2>
            <Link to="/calls" className="text-primary-400 hover:text-primary-300 text-sm">View all →</Link>
          </div>
          <div className="divide-y divide-white/5">
            {recentCalls.length === 0 ? (
              <div className="p-8 text-center text-gray-500">No calls yet. <Link to="/calls/new" className="text-primary-400">Make your first call →</Link></div>
            ) : recentCalls.map(call => (
              <Link key={call._id} to={`/calls/${call._id}`} className="flex items-center gap-3 p-4 hover:bg-white/5 transition-colors">
                <div className="w-9 h-9 rounded-full bg-primary-500/10 border border-primary-500/20 flex items-center justify-center flex-shrink-0">
                  <HiOutlinePhone className="w-4 h-4 text-primary-400" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-white text-sm font-medium truncate">{call.customerName}</p>
                  <p className="text-gray-500 text-xs">{call.customerPhone}</p>
                </div>
                <div className="text-right flex-shrink-0">
                  <Badge variant={STATUS_COLORS[call.status] || 'neutral'}>{call.status}</Badge>
                  <p className="text-gray-500 text-xs mt-1">{fmt(call.duration)}</p>
                </div>
                <Badge variant={SENTIMENT_COLORS[call.sentiment] || 'neutral'} className="hidden sm:inline-flex">{call.sentiment}</Badge>
              </Link>
            ))}
          </div>
        </div>

        {/* Quick Actions + Appointments */}
        <div className="space-y-4">
          {/* Quick Actions */}
          <div className="glass-card p-4">
            <h2 className="section-title mb-3">Quick Actions</h2>
            <div className="space-y-2">
              {[
                { to: '/calls/new', icon: '📞', label: 'Make New AI Call', color: 'bg-green-500/10 hover:bg-green-500/20 border-green-500/20' },
                { to: '/leads', icon: '👥', label: 'Add New Lead', color: 'bg-blue-500/10 hover:bg-blue-500/20 border-blue-500/20' },
                { to: '/appointments', icon: '📅', label: 'Book Appointment', color: 'bg-purple-500/10 hover:bg-purple-500/20 border-purple-500/20' },
                { to: '/knowledge-base', icon: '📚', label: 'Add to Knowledge Base', color: 'bg-orange-500/10 hover:bg-orange-500/20 border-orange-500/20' },
              ].map(a => (
                <Link key={a.to} to={a.to} className={`flex items-center gap-3 px-3 py-2.5 rounded-lg border transition-all duration-200 ${a.color}`}>
                  <span className="text-lg">{a.icon}</span>
                  <span className="text-sm text-white">{a.label}</span>
                </Link>
              ))}
            </div>
          </div>

          {/* Upcoming Appointments */}
          <div className="glass-card p-4">
            <div className="flex items-center justify-between mb-3">
              <h2 className="section-title">Upcoming</h2>
              <Link to="/appointments" className="text-primary-400 text-xs">View all →</Link>
            </div>
            {appointments.length === 0 ? (
              <p className="text-gray-500 text-sm text-center py-4">No upcoming appointments</p>
            ) : appointments.map(a => (
              <div key={a._id} className="flex items-center gap-3 py-2 border-b border-white/5 last:border-0">
                <div className="w-8 h-8 rounded-lg bg-purple-500/10 flex items-center justify-center flex-shrink-0">
                  <span className="text-sm">📅</span>
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-white text-sm truncate">{a.customerName}</p>
                  <p className="text-gray-500 text-xs">{new Date(a.date).toLocaleDateString('en-IN')} at {a.time}</p>
                </div>
                <Badge variant="info">{a.type}</Badge>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recent Leads */}
      <div className="glass-card">
        <div className="flex items-center justify-between p-4 border-b border-white/10">
          <h2 className="section-title">Recent Leads</h2>
          <Link to="/leads" className="text-primary-400 hover:text-primary-300 text-sm">View all →</Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-white/10">
                <th className="table-header">Name</th>
                <th className="table-header">Phone</th>
                <th className="table-header hidden sm:table-cell">Requirement</th>
                <th className="table-header">Status</th>
                <th className="table-header hidden md:table-cell">Added</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {recentLeads.length === 0 ? (
                <tr><td colSpan={5} className="table-cell text-center text-gray-500 py-8">No leads yet</td></tr>
              ) : recentLeads.map(lead => (
                <tr key={lead._id} className="hover:bg-white/5 transition-colors">
                  <td className="table-cell font-medium text-white">{lead.name}</td>
                  <td className="table-cell">{lead.phone}</td>
                  <td className="table-cell hidden sm:table-cell max-w-xs truncate">{lead.requirement || '-'}</td>
                  <td className="table-cell"><Badge variant={LEAD_COLORS[lead.status] || 'neutral'}>{lead.status?.replace('-', ' ')}</Badge></td>
                  <td className="table-cell hidden md:table-cell text-gray-500 text-xs">{formatDistanceToNow(new Date(lead.createdAt), { addSuffix: true })}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
