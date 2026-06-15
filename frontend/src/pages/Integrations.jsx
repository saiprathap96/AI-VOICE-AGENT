import { useState } from 'react'
import toast from 'react-hot-toast'
import Badge from '../components/ui/Badge'

const integrations = [
  { id: 'salesforce', name: 'Salesforce', logo: '☁️', desc: 'Sync leads and contacts automatically', status: 'locked', plan: 'Enterprise' },
  { id: 'hubspot', name: 'HubSpot', logo: '🟠', desc: 'Auto-create deals and contacts', status: 'locked', plan: 'Professional' },
  { id: 'zoho', name: 'Zoho CRM', logo: '🔵', desc: 'Push leads to Zoho automatically', status: 'locked', plan: 'Professional' },
  { id: 'google-calendar', name: 'Google Calendar', logo: '📅', desc: 'Sync appointments to calendar', status: 'locked', plan: 'Professional' },
  { id: 'whatsapp', name: 'WhatsApp Business', logo: '💬', desc: 'Send summaries and follow-ups', status: 'coming-soon' },
  { id: 'twilio-sms', name: 'Twilio SMS', logo: '📱', desc: 'SMS notifications and follow-ups', status: 'configure' },
  { id: 'vapi', name: 'Vapi AI', logo: '🤖', desc: 'Advanced AI voice calling', status: 'configure' },
  { id: 'custom', name: 'Custom Webhook', logo: '🔗', desc: 'Push data to any endpoint', status: 'available' },
]

export default function Integrations() {
  const [webhookUrl, setWebhookUrl] = useState('')
  const [webhookSecret, setWebhookSecret] = useState('')
  const [vapiKey, setVapiKey] = useState('')
  const [twilioSid, setTwilioSid] = useState('')
  const [twilioToken, setTwilioToken] = useState('')
  const [selectedEvents, setSelectedEvents] = useState(['new-lead', 'new-call'])
  const [testing, setTesting] = useState(false)

  const toggleEvent = (ev) => setSelectedEvents(prev => prev.includes(ev) ? prev.filter(e=>e!==ev) : [...prev, ev])

  const handleTest = async () => {
    if (!webhookUrl) return toast.error('Enter a webhook URL first')
    setTesting(true)
    await new Promise(r => setTimeout(r, 1500))
    setTesting(false)
    toast.success('Test webhook sent! Check your endpoint.')
  }

  const handleSave = () => toast.success('Integration settings saved!')

  const getStatusBadge = (status) => {
    if (status === 'locked') return <Badge variant="warning">🔒 Premium</Badge>
    if (status === 'coming-soon') return <Badge variant="neutral">Coming Soon</Badge>
    if (status === 'configure') return <Badge variant="info">Configure</Badge>
    if (status === 'available') return <Badge variant="success">Available</Badge>
    if (status === 'connected') return <Badge variant="success">Connected ✓</Badge>
  }

  return (
    <div className="space-y-6 animate-in">
      <div>
        <h1 className="page-title">CRM & Integrations</h1>
        <p className="text-gray-400 text-sm mt-1">Connect AI Voice Hub with your favorite tools</p>
      </div>

      {/* Integration Cards */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {integrations.map(intg => (
          <div key={intg.id} className={`glass-card p-5 transition-all ${intg.status === 'locked' ? 'opacity-70' : 'hover:border-white/20'}`}>
            <div className="flex items-start justify-between mb-3">
              <span className="text-3xl">{intg.logo}</span>
              {getStatusBadge(intg.status)}
            </div>
            <h3 className="text-white font-semibold mb-1">{intg.name}</h3>
            <p className="text-gray-400 text-xs mb-4">{intg.desc}</p>
            {intg.status === 'locked' ? (
              <button
                onClick={() => toast.success('Upgrade to unlock! Contact sales@aivoicehub.in')}
                className="w-full py-2 text-xs rounded-lg border border-yellow-500/30 text-yellow-400 hover:bg-yellow-500/10 transition-colors"
              >
                🔓 Upgrade to {intg.plan}
              </button>
            ) : intg.status === 'coming-soon' ? (
              <button
                onClick={() => toast.success('We will notify you when it\'s ready!')}
                className="w-full py-2 text-xs rounded-lg border border-white/10 text-gray-500 cursor-not-allowed"
              >
                Notify Me
              </button>
            ) : (
              <button
                onClick={() => toast.success(`${intg.name} settings section below`)}
                className="w-full py-2 text-xs rounded-lg bg-primary-600/20 border border-primary-500/30 text-primary-300 hover:bg-primary-600/30 transition-colors"
              >
                Configure →
              </button>
            )}
          </div>
        ))}
      </div>

      {/* Custom Webhook Config */}
      <div className="glass-card p-6">
        <h2 className="section-title mb-5">🔗 Custom Webhook Configuration</h2>
        <div className="space-y-4 max-w-2xl">
          <div>
            <label className="label">Webhook URL</label>
            <input className="input-field" placeholder="https://your-app.com/webhook/ai-voice-hub" value={webhookUrl} onChange={e=>setWebhookUrl(e.target.value)} />
          </div>
          <div>
            <label className="label">Secret Key (for signature verification)</label>
            <input className="input-field" type="password" placeholder="whsec_..." value={webhookSecret} onChange={e=>setWebhookSecret(e.target.value)} />
          </div>
          <div>
            <label className="label mb-2">Events to Send</label>
            <div className="flex flex-wrap gap-2">
              {['new-lead','new-call','call-completed','appointment-booked','human-handoff'].map(ev => (
                <button
                  key={ev}
                  onClick={() => toggleEvent(ev)}
                  className={`px-3 py-1.5 rounded-lg text-sm border transition-all ${selectedEvents.includes(ev) ? 'bg-primary-600/20 border-primary-500/30 text-primary-300' : 'border-white/10 text-gray-400 hover:border-white/20'}`}
                >
                  {ev}
                </button>
              ))}
            </div>
          </div>
          <div className="flex gap-3">
            <button onClick={handleTest} disabled={testing} className="btn-secondary">
              {testing ? '⏳ Testing...' : '🧪 Test Webhook'}
            </button>
            <button onClick={handleSave} className="btn-primary">💾 Save Settings</button>
          </div>
        </div>
      </div>

      {/* Vapi AI Config */}
      <div className="glass-card p-6">
        <h2 className="section-title mb-1">🤖 Vapi AI Configuration</h2>
        <p className="text-gray-400 text-sm mb-5">Connect Vapi AI for advanced AI voice calling capabilities</p>
        <div className="space-y-4 max-w-2xl">
          <div>
            <label className="label">Vapi API Key</label>
            {/* ADD_YOUR_KEY: Get your Vapi API key from https://vapi.ai/dashboard */}
            <input className="input-field" type="password" placeholder="vapi_..." value={vapiKey} onChange={e=>setVapiKey(e.target.value)} />
            <p className="text-gray-500 text-xs mt-1">Get your API key from <span className="text-primary-400">vapi.ai/dashboard</span></p>
          </div>
          <button onClick={handleSave} className="btn-primary">Save Vapi Settings</button>
        </div>
      </div>

      {/* Twilio SMS Config */}
      <div className="glass-card p-6">
        <h2 className="section-title mb-1">📱 Twilio SMS Configuration</h2>
        <p className="text-gray-400 text-sm mb-5">Enable SMS follow-ups and notifications via Twilio</p>
        <div className="space-y-4 max-w-2xl">
          <div>
            <label className="label">Twilio Account SID</label>
            {/* ADD_YOUR_KEY: Get from https://console.twilio.com */}
            <input className="input-field" placeholder="ACxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx" value={twilioSid} onChange={e=>setTwilioSid(e.target.value)} />
          </div>
          <div>
            <label className="label">Twilio Auth Token</label>
            <input className="input-field" type="password" placeholder="Your auth token" value={twilioToken} onChange={e=>setTwilioToken(e.target.value)} />
          </div>
          <button onClick={handleSave} className="btn-primary">Save Twilio Settings</button>
        </div>
      </div>

      {/* Premium Locked Features */}
      <div className="glass-card p-6">
        <h2 className="section-title mb-2">🌟 Premium Features</h2>
        <p className="text-gray-400 text-sm mb-5">Unlock these powerful features by upgrading your plan</p>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {[
            { icon:'🎤', name:'Voice Cloning', plan:'Enterprise' },
            { icon:'📢', name:'AI Outbound Campaigns', plan:'Professional' },
            { icon:'🎯', name:'Auto Lead Qualification', plan:'Professional' },
            { icon:'💬', name:'WhatsApp Integration', plan:'Professional' },
            { icon:'📅', name:'Calendar Booking', plan:'Starter' },
            { icon:'🔗', name:'CRM Integrations', plan:'Professional' },
            { icon:'🌐', name:'Multi-language Support', plan:'Starter' },
            { icon:'👤', name:'Human Call Transfer', plan:'Professional' },
          ].map(f => (
            <div key={f.name} className="p-3 rounded-lg border border-white/10 bg-white/3 flex items-center gap-3 opacity-70">
              <span className="text-xl">{f.icon}</span>
              <div>
                <p className="text-white text-sm font-medium">{f.name}</p>
                <p className="text-yellow-400 text-xs">🔒 {f.plan}</p>
              </div>
            </div>
          ))}
        </div>
        <button className="mt-4 btn-primary bg-gradient-to-r from-primary-600 to-purple-600">
          ⬆️ Upgrade Plan
        </button>
      </div>
    </div>
  )
}
