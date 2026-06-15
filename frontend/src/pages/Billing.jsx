import { useState, useEffect } from 'react'
import { apiUsage } from '../api/index'
import toast from 'react-hot-toast'

const PLANS = [
  { name:'Free', price:'₹0', calls:100, minutes:300, features:['100 AI calls/month','Basic transcription','Lead capture','Email support','5 languages'] },
  { name:'Starter', price:'₹2,999', calls:500, minutes:2500, features:['500 AI calls/month','Full transcription','Lead & appointment CRM','WhatsApp follow-up','Analytics dashboard','30-day recording storage'], highlighted:false },
  { name:'Professional', price:'₹7,999', calls:2000, minutes:10000, features:['2000 AI calls/month','Advanced AI customization','CRM integration','Priority support','90-day recording storage','All analytics','Voice tone selection'], highlighted:true },
  { name:'Enterprise', price:'Custom', calls:null, minutes:null, features:['Unlimited AI calls','Custom AI training','Dedicated account manager','On-premise option','Custom integrations','Voice cloning','SLA guarantee','24/7 support'], highlighted:false },
]

const demoInvoices = [
  { id:'INV-2024-001', date:'2024-01-01', amount:'₹7,999', status:'paid', plan:'Professional' },
  { id:'INV-2023-012', date:'2023-12-01', amount:'₹7,999', status:'paid', plan:'Professional' },
  { id:'INV-2023-011', date:'2023-11-01', amount:'₹2,999', status:'paid', plan:'Starter' },
]

function UsageMeter({ label, used, limit, color }) {
  const pct = limit ? Math.min(100, Math.round((used/limit)*100)) : 0
  return (
    <div>
      <div className="flex justify-between text-sm mb-1.5">
        <span className="text-gray-300">{label}</span>
        <span className="text-white font-medium">{used.toLocaleString()} {limit ? `/ ${limit.toLocaleString()}` : ''}</span>
      </div>
      <div className="h-2.5 bg-white/10 rounded-full overflow-hidden">
        <div className={`h-full ${color} rounded-full transition-all duration-500`} style={{ width: `${pct}%` }}/>
      </div>
      {limit && <p className="text-gray-500 text-xs mt-1">{pct}% used</p>}
    </div>
  )
}

export default function Billing() {
  const [usage, setUsage] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const load = async () => {
      try {
        const res = await apiUsage.getUsage()
        setUsage(res.data.data)
      } catch { }
      finally { setLoading(false) }
    }
    load()
  }, [])

  const u = usage?.usage || {}
  const s = usage?.summary || {}

  return (
    <div className="space-y-6 animate-in">
      <div>
        <h1 className="page-title">Billing & Usage</h1>
        <p className="text-gray-400 text-sm mt-1">Monitor your usage and manage your subscription</p>
      </div>

      {/* Current Plan */}
      <div className="glass-card p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-gray-400 text-sm">Current Plan</p>
          <h2 className="text-2xl font-bold text-white">Professional</h2>
          <p className="text-gray-400 text-sm mt-1">Billing cycle: Monthly • Next renewal: Jul 1, 2024</p>
        </div>
        <div className="flex gap-3">
          <button onClick={() => toast.success('Contact sales@aivoicehub.in to upgrade!')} className="btn-primary">⬆️ Upgrade Plan</button>
          <button onClick={() => toast.success('Billing portal coming soon!')} className="btn-secondary">Manage Billing</button>
        </div>
      </div>

      {/* Usage Meters */}
      <div className="glass-card p-6">
        <h2 className="section-title mb-5">Current Month Usage ({usage?.month || '—'})</h2>
        {loading ? (
          <div className="space-y-4">{Array(4).fill(0).map((_,i)=><div key={i} className="h-10 bg-white/5 rounded animate-pulse"/>)}</div>
        ) : (
          <div className="space-y-5">
            <UsageMeter label="AI Calls" used={u.totalCalls||s.calls||0} limit={2000} color="bg-primary-500" />
            <UsageMeter label="Minutes Used" used={u.totalMinutes||s.minutes||0} limit={10000} color="bg-green-500" />
            <UsageMeter label="AI Tokens" used={u.aiTokensUsed||45230} limit={500000} color="bg-purple-500" />
            <UsageMeter label="Storage" used={u.storageUsedMB||234} limit={5000} color="bg-orange-500" />
          </div>
        )}
      </div>

      {/* Cost Breakdown */}
      <div className="glass-card p-6">
        <h2 className="section-title mb-5">Estimated Monthly Cost Breakdown</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-white/10">
                <th className="table-header">Service</th>
                <th className="table-header">Usage</th>
                <th className="table-header">Rate</th>
                <th className="table-header text-right">Cost</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {[
                { service:'Voice Calls', usage:`${u.totalMinutes||0} minutes`, rate:'$0.02/min', cost:`₹${((u.totalMinutes||0)*0.02*83).toFixed(0)}` },
                { service:'AI Processing', usage:`${(u.aiTokensUsed||45230).toLocaleString()} tokens`, rate:'$0.002/1k', cost:`₹${((u.aiTokensUsed||45230)/1000*0.002*83).toFixed(0)}` },
                { service:'SMS/WhatsApp', usage:`${u.smsCount||0} messages`, rate:'₹0.50/msg', cost:`₹${((u.smsCount||0)*0.5).toFixed(0)}` },
                { service:'Recording Storage', usage:`${u.storageUsedMB||234} MB`, rate:'₹0.10/GB', cost:`₹${((u.storageUsedMB||234)/1024*0.10).toFixed(2)}` },
              ].map(row => (
                <tr key={row.service} className="hover:bg-white/5">
                  <td className="table-cell text-white font-medium">{row.service}</td>
                  <td className="table-cell text-gray-400">{row.usage}</td>
                  <td className="table-cell text-gray-400">{row.rate}</td>
                  <td className="table-cell text-right text-white">{row.cost}</td>
                </tr>
              ))}
              <tr className="border-t border-white/20">
                <td colSpan={3} className="table-cell text-white font-bold">Total Estimated</td>
                <td className="table-cell text-right text-primary-400 font-bold text-base">
                  ₹{(((u.totalMinutes||0)*0.02*83) + ((u.aiTokensUsed||45230)/1000*0.002*83) + ((u.smsCount||0)*0.5) + ((u.storageUsedMB||234)/1024*0.10)).toFixed(0)}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* Pricing Plans */}
      <div>
        <h2 className="section-title mb-4">All Plans</h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {PLANS.map(plan => (
            <div key={plan.name} className={`rounded-xl p-5 border transition-all ${plan.highlighted ? 'bg-gradient-to-b from-primary-600/20 to-purple-600/10 border-primary-500/50' : 'glass-card'}`}>
              {plan.highlighted && <p className="text-primary-300 text-xs font-bold mb-2">⭐ CURRENT PLAN</p>}
              <h3 className="text-white font-bold text-lg mb-1">{plan.name}</h3>
              <p className="text-2xl font-bold text-white mb-1">{plan.price}</p>
              {plan.price !== 'Custom' && <p className="text-gray-500 text-xs mb-3">/month</p>}
              <ul className="space-y-1.5 text-sm">
                {plan.features.map(f => <li key={f} className="flex gap-2 text-gray-300"><span className="text-green-400">✓</span>{f}</li>)}
              </ul>
            </div>
          ))}
        </div>
      </div>

      {/* Premium Locked Features */}
      <div className="glass-card p-6">
        <h2 className="section-title mb-4">🔒 Unlock Premium Features</h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3 mb-5">
          {[
            '🎤 Voice Cloning','📢 Outbound Campaigns','🎯 Auto Lead Qualification',
            '💬 WhatsApp Integration','📅 Calendar Booking','🔗 CRM Integration',
            '🌐 Multi-language AI','👤 Human Call Transfer'
          ].map(f => (
            <div key={f} className="glass-card p-3 flex items-center gap-2 opacity-60">
              <span className="text-lg">{f.split(' ')[0]}</span>
              <span className="text-gray-400 text-sm">{f.split(' ').slice(1).join(' ')}</span>
              <span className="ml-auto text-xs text-yellow-400">🔒</span>
            </div>
          ))}
        </div>
        <button onClick={() => toast.success('Contact sales@aivoicehub.in for Enterprise pricing!')} className="btn-primary">
          🚀 Upgrade to Enterprise
        </button>
      </div>

      {/* Invoice History */}
      <div className="glass-card overflow-hidden">
        <div className="p-4 border-b border-white/10">
          <h2 className="section-title">Invoice History</h2>
        </div>
        <table className="w-full">
          <thead><tr className="border-b border-white/10">
            <th className="table-header">Invoice ID</th>
            <th className="table-header">Date</th>
            <th className="table-header">Plan</th>
            <th className="table-header">Amount</th>
            <th className="table-header">Status</th>
            <th className="table-header">Action</th>
          </tr></thead>
          <tbody className="divide-y divide-white/5">
            {demoInvoices.map(inv => (
              <tr key={inv.id} className="hover:bg-white/5">
                <td className="table-cell font-mono text-primary-300">{inv.id}</td>
                <td className="table-cell">{inv.date}</td>
                <td className="table-cell">{inv.plan}</td>
                <td className="table-cell font-medium text-white">{inv.amount}</td>
                <td className="table-cell"><span className="text-green-400 text-xs font-medium">✓ {inv.status}</span></td>
                <td className="table-cell"><button onClick={() => toast.success('Invoice downloaded!')} className="text-primary-400 hover:text-primary-300 text-xs">Download PDF</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
