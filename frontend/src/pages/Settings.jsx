import { useState, useEffect } from 'react'
import { apiSettings } from '../api/index'
import toast from 'react-hot-toast'

const VOICES = [
  { id:'alloy', name:'Aria', desc:'Professional Female', emoji:'👩‍💼' },
  { id:'echo', name:'James', desc:'Professional Male', emoji:'👨‍💼' },
  { id:'fable', name:'Priya', desc:'Friendly Female', emoji:'👩' },
  { id:'onyx', name:'Ravi', desc:'Friendly Male', emoji:'👨' },
  { id:'nova', name:'Luna', desc:'Casual', emoji:'🌙' },
  { id:'shimmer', name:'Max', desc:'Sales Expert', emoji:'⚡' },
]
const LANGUAGES = [{ code:'en', label:'English' },{ code:'hi', label:'Hindi' },{ code:'te', label:'Telugu' },{ code:'ta', label:'Tamil' },{ code:'kn', label:'Kannada' }]
const TONES = ['professional','friendly','sales','support','casual']
const TABS = ['AI Configuration','Notifications','Recording','Business Profile']

export default function Settings() {
  const [tab, setTab] = useState(0)
  const [settings, setSettings] = useState(null)
  const [business, setBusiness] = useState(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [handoffInput, setHandoffInput] = useState('')

  useEffect(() => {
    const load = async () => {
      try {
        const res = await apiSettings.getSettings()
        setSettings(res.data.data.settings)
        setBusiness(res.data.data.business)
      } catch { toast.error('Failed to load settings') }
      finally { setLoading(false) }
    }
    load()
  }, [])

  const updateAI = (key, val) => setSettings(s => ({ ...s, ai: { ...s.ai, [key]: val } }))
  const updateNotif = (key, val) => setSettings(s => ({ ...s, notifications: { ...s.notifications, [key]: val } }))
  const updateRec = (key, val) => setSettings(s => ({ ...s, recording: { ...s.recording, [key]: val } }))
  const updateBiz = (key, val) => setBusiness(b => ({ ...b, [key]: val }))

  const addHandoffTrigger = () => {
    if (!handoffInput.trim()) return
    updateAI('humanHandoffTriggers', [...(settings?.ai?.humanHandoffTriggers||[]), handoffInput.trim()])
    setHandoffInput('')
  }
  const removeHandoffTrigger = (i) => {
    const arr = [...(settings?.ai?.humanHandoffTriggers||[])]
    arr.splice(i, 1)
    updateAI('humanHandoffTriggers', arr)
  }

  const handleSave = async () => {
    setSaving(true)
    try {
      await apiSettings.updateSettings(settings)
      if (business) await apiSettings.updateBusiness({ name: business.name, email: business.email, phone: business.phone, website: business.website, industry: business.industry })
      toast.success('Settings saved!')
    } catch { toast.error('Failed to save settings') }
    finally { setSaving(false) }
  }

  if (loading) return <div className="flex items-center justify-center h-64"><div className="w-8 h-8 border-2 border-primary-500 border-t-transparent rounded-full animate-spin"/></div>

  return (
    <div className="space-y-5 animate-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="page-title">Settings</h1>
          <p className="text-gray-400 text-sm mt-1">Configure your AI Voice Hub platform</p>
        </div>
        <button onClick={handleSave} disabled={saving} className="btn-primary">
          {saving ? '⏳ Saving...' : '💾 Save Changes'}
        </button>
      </div>

      {/* Tab Navigation */}
      <div className="flex flex-wrap gap-1 glass-card p-1">
        {TABS.map((t, i) => (
          <button key={t} onClick={() => setTab(i)} className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${tab===i ? 'bg-primary-600 text-white' : 'text-gray-400 hover:text-white hover:bg-white/10'}`}>
            {t}
          </button>
        ))}
      </div>

      {/* Tab 0: AI Configuration */}
      {tab === 0 && settings && (
        <div className="glass-card p-6 space-y-6">
          <div>
            <h2 className="section-title mb-4">AI Voice Selection</h2>
            <div className="grid grid-cols-3 sm:grid-cols-6 gap-3">
              {VOICES.map(v => (
                <button key={v.id} onClick={() => updateAI('voice', v.id)}
                  className={`p-3 rounded-xl border text-center transition-all ${settings.ai?.voice===v.id ? 'border-primary-500 bg-primary-500/10' : 'border-white/10 hover:border-white/20'}`}>
                  <div className="text-2xl mb-1">{v.emoji}</div>
                  <p className="text-white text-xs font-medium">{v.name}</p>
                  <p className="text-gray-500 text-xs">{v.desc}</p>
                </button>
              ))}
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-5">
            <div>
              <label className="label">Default Language</label>
              <select className="input-field" value={settings.ai?.language||'en'} onChange={e=>updateAI('language',e.target.value)}>
                {LANGUAGES.map(l=><option key={l.code} value={l.code}>{l.label}</option>)}
              </select>
            </div>
            <div>
              <label className="label">Voice Tone</label>
              <select className="input-field" value={settings.ai?.tone||'professional'} onChange={e=>updateAI('tone',e.target.value)}>
                {TONES.map(t=><option key={t} value={t} className="capitalize">{t}</option>)}
              </select>
            </div>
          </div>

          <div>
            <label className="label">AI System Prompt</label>
            <p className="text-gray-500 text-xs mb-2">This is the base instruction for your AI assistant. It shapes how the AI behaves on calls.</p>
            <textarea
              className="input-field"
              rows={4}
              value={settings.ai?.systemPrompt||''}
              onChange={e=>updateAI('systemPrompt',e.target.value)}
              placeholder="You are a helpful AI assistant for [Business Name]..."
            />
          </div>

          <div>
            <label className="label">Max Call Duration: {settings.ai?.maxCallDuration||300}s ({Math.floor((settings.ai?.maxCallDuration||300)/60)} min)</label>
            <input type="range" min={60} max={1800} step={30} value={settings.ai?.maxCallDuration||300} onChange={e=>updateAI('maxCallDuration',Number(e.target.value))} className="w-full accent-primary-500 mt-2"/>
            <div className="flex justify-between text-xs text-gray-500 mt-1"><span>1 min</span><span>30 min</span></div>
          </div>

          <div>
            <label className="label">Human Handoff Triggers</label>
            <p className="text-gray-500 text-xs mb-2">When customers say these phrases, the AI will mark for human handoff</p>
            <div className="flex gap-2 mb-2">
              <input className="input-field flex-1" placeholder="e.g. speak to human" value={handoffInput} onChange={e=>setHandoffInput(e.target.value)} onKeyDown={e=>e.key==='Enter'&&addHandoffTrigger()}/>
              <button onClick={addHandoffTrigger} className="btn-secondary">Add</button>
            </div>
            <div className="flex flex-wrap gap-2">
              {(settings.ai?.humanHandoffTriggers||[]).map((t,i)=>(
                <span key={i} className="flex items-center gap-1 bg-white/5 border border-white/10 px-3 py-1 rounded-full text-sm text-gray-300">
                  {t}<button onClick={()=>removeHandoffTrigger(i)} className="text-gray-500 hover:text-red-400 ml-1">×</button>
                </span>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Tab 1: Notifications */}
      {tab === 1 && settings && (
        <div className="glass-card p-6 space-y-5">
          <h2 className="section-title">Notification Settings</h2>
          <div>
            <label className="label">Notification Email</label>
            <input className="input-field" type="email" value={settings.notifications?.email||''} onChange={e=>updateNotif('email',e.target.value)} placeholder="admin@company.com"/>
          </div>
          {[
            { key:'emailOnNewLead', label:'Email on New Lead', desc:'Get notified when AI captures a new lead' },
            { key:'emailOnHandoff', label:'Email on Human Handoff', desc:'Get notified when AI cannot handle a query' },
            { key:'emailOnDailyReport', label:'Daily Summary Report', desc:'Receive a daily report every morning' },
          ].map(n=>(
            <label key={n.key} className="flex items-start gap-3 cursor-pointer">
              <input type="checkbox" checked={settings.notifications?.[n.key]||false} onChange={e=>updateNotif(n.key,e.target.checked)} className="accent-primary-500 mt-1 w-4 h-4 flex-shrink-0"/>
              <div>
                <p className="text-white text-sm font-medium">{n.label}</p>
                <p className="text-gray-500 text-xs">{n.desc}</p>
              </div>
            </label>
          ))}
        </div>
      )}

      {/* Tab 2: Recording */}
      {tab === 2 && settings && (
        <div className="glass-card p-6 space-y-5">
          <h2 className="section-title">Recording Settings</h2>
          <label className="flex items-center gap-3 cursor-pointer">
            <input type="checkbox" checked={settings.recording?.enabled||false} onChange={e=>updateRec('enabled',e.target.checked)} className="accent-primary-500 w-4 h-4"/>
            <div>
              <p className="text-white text-sm font-medium">Enable Call Recording</p>
              <p className="text-gray-500 text-xs">Record all AI calls and store for review</p>
            </div>
          </label>
          <div>
            <label className="label">Storage Type</label>
            <select className="input-field" value={settings.recording?.storageType||'local'} onChange={e=>updateRec('storageType',e.target.value)}>
              <option value="local">💾 Local Storage (free, limited)</option>
              <option value="s3">☁️ AWS S3 (scalable, add credentials in .env)</option>
              <option value="gcs">🔵 Google Cloud Storage (add credentials in .env)</option>
            </select>
          </div>
          <div>
            <label className="label">Retention Period: {settings.recording?.retentionDays||90} days</label>
            <input type="range" min={7} max={365} step={7} value={settings.recording?.retentionDays||90} onChange={e=>updateRec('retentionDays',Number(e.target.value))} className="w-full accent-primary-500 mt-2"/>
            <div className="flex justify-between text-xs text-gray-500 mt-1"><span>7 days</span><span>365 days</span></div>
          </div>
        </div>
      )}

      {/* Tab 3: Business Profile */}
      {tab === 3 && business && (
        <div className="glass-card p-6 space-y-5">
          <h2 className="section-title">Business Profile</h2>
          <div className="grid sm:grid-cols-2 gap-4">
            <div><label className="label">Business Name</label><input className="input-field" value={business.name||''} onChange={e=>updateBiz('name',e.target.value)}/></div>
            <div><label className="label">Email</label><input className="input-field" type="email" value={business.email||''} onChange={e=>updateBiz('email',e.target.value)}/></div>
            <div><label className="label">Phone</label><input className="input-field" value={business.phone||''} onChange={e=>updateBiz('phone',e.target.value)}/></div>
            <div><label className="label">Website</label><input className="input-field" value={business.website||''} onChange={e=>updateBiz('website',e.target.value)} placeholder="https://..."/></div>
            <div>
              <label className="label">Industry</label>
              <select className="input-field" value={business.industry||'General'} onChange={e=>updateBiz('industry',e.target.value)}>
                {['Technology','Healthcare','Finance','Retail','Education','Real Estate','Hospitality','Manufacturing','General'].map(i=><option key={i} value={i}>{i}</option>)}
              </select>
            </div>
            <div>
              <label className="label">Plan</label>
              <div className="input-field bg-white/3 text-gray-300 capitalize">{business.plan||'free'}</div>
            </div>
          </div>
          <div>
            <label className="label">Logo Upload</label>
            <div className="border-2 border-dashed border-white/20 rounded-lg p-6 text-center hover:border-primary-500/30 transition-colors cursor-pointer">
              <p className="text-gray-500 text-sm">Click to upload logo or drag and drop</p>
              <p className="text-gray-600 text-xs mt-1">PNG, JPG up to 2MB</p>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
