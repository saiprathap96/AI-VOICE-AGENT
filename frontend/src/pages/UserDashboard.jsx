import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { apiCalls, apiAppointments } from '../api/index'
import Badge from '../components/ui/Badge'
import {
  HiOutlinePhone, HiOutlineCalendar, HiOutlineClock, HiOutlineUser,
  HiOutlineCheckCircle, HiOutlineDocumentText
} from 'react-icons/hi'

function fmt(secs) {
  if (!secs) return '0:00'
  const m = Math.floor(secs / 60), s = secs % 60
  return `${m}:${String(s).padStart(2, '0')}`
}

const STATUS_COLORS = { completed: 'success', missed: 'danger', failed: 'danger', 'in-progress': 'info', initiated: 'neutral', 'human-handoff': 'warning' }
const APPT_COLORS = { scheduled: 'info', confirmed: 'success', completed: 'neutral', cancelled: 'danger' }

export default function UserDashboard() {
  const { user } = useAuth()
  const [calls, setCalls] = useState([])
  const [appointments, setAppointments] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const load = async () => {
      try {
        const [cRes, aRes] = await Promise.all([
          apiCalls.getCalls({ limit: 5 }),
          apiAppointments.getAppointments({ limit: 3 }),
        ])
        setCalls(cRes.data.data || [])
        setAppointments(aRes.data.data || [])
      } catch (e) { console.error(e) }
      finally { setLoading(false) }
    }
    load()
  }, [])

  if (loading) return (
    <div className="space-y-6 animate-in">
      {[1,2,3].map(i => <div key={i} className="glass-card h-28 animate-pulse" />)}
    </div>
  )

  const completedCalls = calls.filter(c => c.status === 'completed')
  const totalDuration = completedCalls.reduce((acc, c) => acc + (c.duration || 0), 0)

  return (
    <div className="space-y-6 animate-in">
      {/* Welcome Banner */}
      <div className="glass-card p-6 bg-gradient-to-r from-emerald-500/10 via-teal-500/5 to-transparent border border-emerald-500/20">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-full bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center text-white text-2xl font-bold flex-shrink-0">
            {user?.name?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) || 'U'}
          </div>
          <div>
            <h1 className="text-xl font-bold text-white">Welcome, {user?.name?.split(' ')[0]}! 👋</h1>
            <p className="text-gray-400 text-sm mt-0.5">Here's a summary of your interactions with us</p>
          </div>
        </div>

        {/* Quick stats */}
        <div className="grid grid-cols-3 gap-4 mt-5 pt-4 border-t border-white/10">
          <div className="text-center">
            <p className="text-2xl font-bold text-emerald-400">{completedCalls.length}</p>
            <p className="text-xs text-gray-400">Calls Completed</p>
          </div>
          <div className="text-center">
            <p className="text-2xl font-bold text-teal-400">{fmt(totalDuration)}</p>
            <p className="text-xs text-gray-400">Total Time</p>
          </div>
          <div className="text-center">
            <p className="text-2xl font-bold text-cyan-400">{appointments.filter(a => a.status === 'scheduled' || a.status === 'confirmed').length}</p>
            <p className="text-xs text-gray-400">Upcoming Appts</p>
          </div>
        </div>
      </div>

      {/* Upcoming Appointments */}
      <div className="glass-card">
        <div className="flex items-center justify-between p-4 border-b border-white/10">
          <h2 className="section-title flex items-center gap-2">
            <HiOutlineCalendar className="w-5 h-5 text-emerald-400" />
            My Appointments
          </h2>
          <Link to="/user/appointments" className="text-emerald-400 hover:text-emerald-300 text-sm">View all →</Link>
        </div>
        <div className="divide-y divide-white/5">
          {appointments.length === 0 ? (
            <div className="p-8 text-center">
              <HiOutlineCalendar className="w-10 h-10 text-gray-600 mx-auto mb-2" />
              <p className="text-gray-500">No appointments scheduled</p>
              <p className="text-gray-600 text-xs mt-1">Our team will book one for you after a call</p>
            </div>
          ) : appointments.map(appt => (
            <div key={appt._id} className="flex items-center gap-3 p-4">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center flex-shrink-0">
                <HiOutlineCalendar className="w-5 h-5 text-emerald-400" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-white font-medium text-sm">{appt.type?.charAt(0).toUpperCase() + appt.type?.slice(1)} Appointment</p>
                <p className="text-gray-400 text-xs mt-0.5 flex items-center gap-1">
                  <HiOutlineClock className="w-3 h-3" />
                  {new Date(appt.date).toLocaleDateString('en-IN', { weekday: 'short', month: 'short', day: 'numeric' })} at {appt.time}
                </p>
                {appt.notes && <p className="text-gray-500 text-xs mt-1 truncate">{appt.notes}</p>}
              </div>
              <Badge variant={APPT_COLORS[appt.status] || 'neutral'}>{appt.status}</Badge>
            </div>
          ))}
        </div>
      </div>

      {/* My Call History */}
      <div className="glass-card">
        <div className="flex items-center justify-between p-4 border-b border-white/10">
          <h2 className="section-title flex items-center gap-2">
            <HiOutlinePhone className="w-5 h-5 text-teal-400" />
            My Call History
          </h2>
          <Link to="/user/calls" className="text-emerald-400 hover:text-emerald-300 text-sm">View all →</Link>
        </div>
        <div className="divide-y divide-white/5">
          {calls.length === 0 ? (
            <div className="p-8 text-center">
              <HiOutlinePhone className="w-10 h-10 text-gray-600 mx-auto mb-2" />
              <p className="text-gray-500">No calls recorded yet</p>
            </div>
          ) : calls.map(call => (
            <Link key={call._id} to={`/user/calls/${call._id}`} className="flex items-center gap-3 p-4 hover:bg-white/5 transition-colors">
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${call.status === 'completed' ? 'bg-emerald-500/10 border border-emerald-500/20' : 'bg-red-500/10 border border-red-500/20'}`}>
                {call.status === 'completed'
                  ? <HiOutlineCheckCircle className="w-5 h-5 text-emerald-400" />
                  : <HiOutlinePhone className="w-5 h-5 text-red-400" />}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-white text-sm font-medium">{call.purpose || 'General Inquiry'}</p>
                <p className="text-gray-500 text-xs mt-0.5 flex items-center gap-1">
                  <HiOutlineClock className="w-3 h-3" />
                  {fmt(call.duration)}
                  {call.startTime && ` · ${new Date(call.startTime).toLocaleDateString('en-IN')}`}
                </p>
              </div>
              <div className="flex flex-col items-end gap-1">
                <Badge variant={STATUS_COLORS[call.status] || 'neutral'}>{call.status}</Badge>
                {call.transcriptId && (
                  <span className="flex items-center gap-1 text-xs text-gray-500">
                    <HiOutlineDocumentText className="w-3 h-3" /> Transcript
                  </span>
                )}
              </div>
            </Link>
          ))}
        </div>
      </div>

      {/* Contact Support */}
      <div className="glass-card p-5 border border-emerald-500/20 bg-gradient-to-r from-emerald-500/5 to-transparent">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-500/20 flex items-center justify-center">
            <HiOutlineUser className="w-5 h-5 text-emerald-400" />
          </div>
          <div>
            <p className="text-white font-semibold text-sm">Need Help?</p>
            <p className="text-gray-400 text-xs">Our AI is available 24/7 to assist you</p>
          </div>
        </div>
      </div>
    </div>
  )
}
