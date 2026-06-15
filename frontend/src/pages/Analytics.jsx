import { useState, useEffect } from 'react'
import { apiAnalytics } from '../api/index'
import StatCard from '../components/ui/StatCard'
import {
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis,
  Tooltip, ResponsiveContainer, Legend, CartesianGrid
} from 'recharts'
import { HiOutlinePhone, HiOutlineCheckCircle, HiOutlineUserGroup, HiOutlineClock, HiOutlineChartBar } from 'react-icons/hi'

const COLORS = { happy:'#22c55e', interested:'#3b82f6', neutral:'#6b7280', angry:'#ef4444', confused:'#f59e0b' }
const LANG_NAMES = { en:'English', hi:'Hindi', te:'Telugu', ta:'Tamil', kn:'Kannada' }
const PERIODS = [{ label:'7 Days', val:'7' }, { label:'30 Days', val:'30' }, { label:'90 Days', val:'90' }]

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null
  return (
    <div className="glass-card p-3 text-sm border border-white/20">
      <p className="text-gray-300 mb-1">{label}</p>
      {payload.map(p => <p key={p.name} style={{ color: p.color }}>{p.name}: {p.value}</p>)}
    </div>
  )
}

export default function Analytics() {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [period, setPeriod] = useState('30')

  useEffect(() => {
    const load = async () => {
      setLoading(true)
      try {
        const res = await apiAnalytics.getAnalytics({ period })
        setData(res.data.data)
      } catch { }
      finally { setLoading(false) }
    }
    load()
  }, [period])

  if (loading) return (
    <div className="space-y-6 animate-in">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">{Array(4).fill(0).map((_,i)=><div key={i} className="glass-card h-28 animate-pulse"/>)}</div>
      <div className="grid lg:grid-cols-2 gap-5">{Array(4).fill(0).map((_,i)=><div key={i} className="glass-card h-64 animate-pulse"/>)}</div>
    </div>
  )

  const ov = data?.overview || {}
  const callsPerDay = data?.callsPerDay?.map(d => ({ date: d._id?.slice(5), Successful: d.successful, Missed: d.missed, Total: d.count })) || []
  const sentimentData = Object.entries(data?.sentimentBreakdown || {}).map(([name,value]) => ({ name, value }))
  const languageData = Object.entries(data?.languageBreakdown || {}).map(([k,v]) => ({ name: LANG_NAMES[k]||k, value: v }))
  const leadData = Object.entries(data?.leadStatusBreakdown || {}).map(([name,value]) => ({ name: name.replace(/-/g,' '), value }))
  const outcomeData = Object.entries(data?.outcomeBreakdown || {}).map(([name,value]) => ({ name: name.replace(/-/g,' '), value }))

  return (
    <div className="space-y-6 animate-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="page-title">Analytics</h1>
          <p className="text-gray-400 text-sm mt-1">Performance insights and call statistics</p>
        </div>
        <div className="flex gap-1 glass-card p-1">
          {PERIODS.map(p => (
            <button key={p.val} onClick={() => setPeriod(p.val)} className={`px-3 py-1.5 rounded-lg text-sm transition-all ${period===p.val ? 'bg-primary-600 text-white' : 'text-gray-400 hover:text-white'}`}>{p.label}</button>
          ))}
        </div>
      </div>

      {/* Overview Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Total Calls" value={ov.totalCalls||0} icon={HiOutlinePhone} color="blue" />
        <StatCard title="Successful" value={ov.successfulCalls||0} icon={HiOutlineCheckCircle} color="green" />
        <StatCard title="Leads" value={ov.totalLeads||0} icon={HiOutlineUserGroup} color="purple" />
        <StatCard title="Conversion" value={`${ov.conversionRate||0}%`} icon={HiOutlineChartBar} color="orange" />
      </div>

      {/* Charts Row 1 */}
      <div className="grid lg:grid-cols-2 gap-5">
        {/* Calls Per Day */}
        <div className="glass-card p-5">
          <h2 className="section-title mb-5">Calls Per Day</h2>
          {callsPerDay.length === 0 ? (
            <div className="h-48 flex items-center justify-center text-gray-500">No data for this period</div>
          ) : (
            <ResponsiveContainer width="100%" height={220}>
              <AreaChart data={callsPerDay}>
                <defs>
                  <linearGradient id="gS" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#22c55e" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#22c55e" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="gM" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#ef4444" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#ef4444" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis dataKey="date" stroke="#4b5563" tick={{fontSize:11}} />
                <YAxis stroke="#4b5563" tick={{fontSize:11}} />
                <Tooltip content={<CustomTooltip/>} />
                <Legend />
                <Area type="monotone" dataKey="Successful" stroke="#22c55e" fill="url(#gS)" strokeWidth={2} />
                <Area type="monotone" dataKey="Missed" stroke="#ef4444" fill="url(#gM)" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Sentiment Breakdown */}
        <div className="glass-card p-5">
          <h2 className="section-title mb-5">Customer Sentiment</h2>
          {sentimentData.length === 0 ? (
            <div className="h-48 flex items-center justify-center text-gray-500">No data available</div>
          ) : (
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie data={sentimentData} cx="50%" cy="50%" outerRadius={80} dataKey="value" label={({ name, percent }) => `${name} ${(percent*100).toFixed(0)}%`} labelLine={false}>
                  {sentimentData.map(entry => <Cell key={entry.name} fill={COLORS[entry.name] || '#6b7280'} />)}
                </Pie>
                <Tooltip content={<CustomTooltip/>} />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      {/* Charts Row 2 */}
      <div className="grid lg:grid-cols-2 gap-5">
        {/* Language Usage */}
        <div className="glass-card p-5">
          <h2 className="section-title mb-5">Language Usage</h2>
          {languageData.length === 0 ? (
            <div className="h-48 flex items-center justify-center text-gray-500">No data available</div>
          ) : (
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={languageData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis dataKey="name" stroke="#4b5563" tick={{fontSize:11}} />
                <YAxis stroke="#4b5563" tick={{fontSize:11}} />
                <Tooltip content={<CustomTooltip/>} />
                <Bar dataKey="value" fill="#3b82f6" radius={[4,4,0,0]} name="Calls" />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Lead Status */}
        <div className="glass-card p-5">
          <h2 className="section-title mb-5">Lead Status Breakdown</h2>
          {leadData.length === 0 ? (
            <div className="h-48 flex items-center justify-center text-gray-500">No lead data available</div>
          ) : (
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={leadData} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis type="number" stroke="#4b5563" tick={{fontSize:11}} />
                <YAxis type="category" dataKey="name" stroke="#4b5563" tick={{fontSize:11}} width={100} />
                <Tooltip content={<CustomTooltip/>} />
                <Bar dataKey="value" fill="#8b5cf6" radius={[0,4,4,0]} name="Leads" />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Total Minutes', val: `${ov.totalMinutes||0}m`, icon: '⏱️' },
          { label: 'Avg Duration', val: `${Math.floor((ov.avgCallDuration||0)/60)}m ${(ov.avgCallDuration||0)%60}s`, icon: '📊' },
          { label: 'Appointments', val: ov.appointments||0, icon: '📅' },
          { label: 'Est. Cost', val: `₹${((ov.estimatedCost||0)*83).toFixed(0)}`, icon: '💰' },
        ].map(s => (
          <div key={s.label} className="glass-card p-4 flex items-center gap-3">
            <span className="text-2xl">{s.icon}</span>
            <div>
              <p className="text-white font-bold text-xl">{s.val}</p>
              <p className="text-gray-500 text-sm">{s.label}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
