import { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { apiCalls } from '../api/index'
import toast from 'react-hot-toast'
import Vapi from '@vapi-ai/web'

// NOTE: Usually public keys go in .env, but hardcoding for immediate testing
const VAPI_PUBLIC_KEY = '52e472bc-0ef0-4633-9447-51d31fb740e2';
const vapi = new Vapi(VAPI_PUBLIC_KEY);

const VOICES = [
  { id: 'alloy', name: 'Aria', desc: 'Professional Female', emoji: '👩‍💼' },
  { id: 'echo', name: 'James', desc: 'Professional Male', emoji: '👨‍💼' },
  { id: 'fable', name: 'Priya', desc: 'Friendly Female', emoji: '👩' },
  { id: 'onyx', name: 'Ravi', desc: 'Friendly Male', emoji: '👨' },
  { id: 'nova', name: 'Luna', desc: 'Casual', emoji: '🌙' },
  { id: 'shimmer', name: 'Max', desc: 'Sales Expert', emoji: '⚡' },
]

const LANGUAGES = [
  { code: 'en', label: '🇬🇧 English' },
  { code: 'hi', label: '🇮🇳 Hindi' },
  { code: 'te', label: '🏛️ Telugu' },
  { code: 'ta', label: '🌺 Tamil' },
  { code: 'kn', label: '🏰 Kannada' },
]

const TONES = ['Professional', 'Friendly', 'Sales', 'Support', 'Casual']
const PURPOSES = ['Product Inquiry', 'Pricing Information', 'Technical Support', 'Appointment Booking', 'Lead Follow-up', 'Service Demo', 'Complaint Resolution', 'General Inquiry']

const DEMO_CONVERSATION = [
  { speaker: 'ai', text: 'Hello! Thank you for this call. I am Aria, your AI assistant. How may I help you today?' },
  { speaker: 'customer', text: 'Hi, I wanted to know about your pricing plans.' },
  { speaker: 'ai', text: 'Of course! We offer three plans: Starter at ₹2,999/month, Professional at ₹7,999/month, and Enterprise with custom pricing. Which one interests you?' },
  { speaker: 'customer', text: 'Tell me more about the Professional plan.' },
  { speaker: 'ai', text: 'The Professional plan includes 500 AI calls/month, full transcription, lead capture, CRM integration, and priority support. Perfect for growing businesses!' },
  { speaker: 'customer', text: 'That sounds great. Can I get a demo?' },
  { speaker: 'ai', text: 'Absolutely! I have noted your interest. Our team will schedule a demo at your convenience. Can I confirm your email address?' },
  { speaker: 'customer', text: 'Sure, it is customer@example.com' },
  { speaker: 'ai', text: 'Thank you! A demo invitation has been sent to your email. Is there anything else I can help you with?' },
]

export default function MakeCall() {
  const navigate = useNavigate()
  const [form, setForm] = useState({
    customerName: '', customerPhone: '', customerEmail: '',
    language: 'en', purpose: 'Product Inquiry',
    voice: 'alloy', tone: 'Professional', direction: 'outbound',
  })
  const [callState, setCallState] = useState('idle') // idle | calling | active | ended
  const [duration, setDuration] = useState(0)
  const [transcript, setTranscript] = useState([])
  const [submitting, setSubmitting] = useState(false)
  const [completedCall, setCompletedCall] = useState(null)
  const timerRef = useRef(null)
  const transcriptRef = useRef(null)

  useEffect(() => {
    return () => { if (timerRef.current) clearInterval(timerRef.current) }
  }, [])

  // Vapi event listeners
  useEffect(() => {
    const onCallStart = () => {
      setCallState('active');
      setDuration(0);
      if (timerRef.current) clearInterval(timerRef.current);
      timerRef.current = setInterval(() => setDuration(d => d + 1), 1000);
      toast.success('Call Connected! Speak now.');
    };

    const onCallEnd = () => {
      if (timerRef.current) clearInterval(timerRef.current);
      setCallState('ended');
      toast.success('Call ended. The result will appear in your dashboard shortly.');
    };

    const onSpeechStart = () => {
      // Could show a speaking indicator
    };

    const onMessage = (message) => {
      if (message.type === 'transcript') {
        setTranscript(prev => [...prev, {
          speaker: message.role === 'assistant' ? 'ai' : 'customer',
          text: message.transcript
        }]);
      }
    };

    const onError = (e) => {
      console.error(e);
      toast.error('Vapi Error: ' + e.message);
      setCallState('idle');
      if (timerRef.current) clearInterval(timerRef.current);
    };

    vapi.on('call-start', onCallStart);
    vapi.on('call-end', onCallEnd);
    vapi.on('speech-start', onSpeechStart);
    vapi.on('message', onMessage);
    vapi.on('error', onError);

    return () => {
      vapi.removeAllListeners();
    };
  }, []);

  useEffect(() => {
    if (transcriptRef.current) transcriptRef.current.scrollTop = transcriptRef.current.scrollHeight
  }, [transcript])

  const startWebCall = async () => {
    if (!form.customerName) return toast.error('Customer name is required for web calls')
    setCallState('calling')
    setSubmitting(true)
    setTranscript([])

    try {
      // 1. Create call record in DB
      const res = await apiCalls.initVoiceWebCall({
        customerName: form.customerName,
        customerEmail: form.customerEmail,
        purpose: form.purpose
      })
      const pendingCall = res.data.data;
      setCompletedCall(pendingCall);

      // 2. Start Vapi Web SDK
      const systemPrompt = `You are a helpful AI Voice Assistant calling on behalf of the business.
Your primary goal is: ${form.purpose}.
The customer's name is ${form.customerName}.
Be polite, concise, and sound as human as possible.`;

      await vapi.start({
        model: {
          provider: 'openai',
          model: 'gpt-4o-mini',
          messages: [{ role: 'system', content: systemPrompt }]
        },
        voice: {
          provider: '11labs',
          voiceId: 'burt' // Using default Vapi voice ID (burt)
        },
        firstMessage: `Hi ${form.customerName}! I am the AI assistant. How can I help you today?`,
        metadata: {
          internalCallId: pendingCall._id,
          businessId: pendingCall.businessId
        }
      });
      
      // Note: State updates to 'active' are handled by the vapi 'call-start' event
    } catch (error) {
      toast.error(error.response?.data?.message || error.message || 'Failed to start web call')
      setCallState('idle')
    } finally {
      setSubmitting(false)
    }
  }

  const endCallUI = () => {
    vapi.stop();
    if (timerRef.current) clearInterval(timerRef.current)
    setCallState('ended')
    toast.success('Call ended. The result will appear in your calls dashboard shortly!')
  }

  const fmt = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`

  return (
    <div className="space-y-6 animate-in">
      <div>
        <h1 className="page-title">Make AI Call</h1>
        <p className="text-gray-400 text-sm mt-1">Configure and initiate an AI-powered customer call</p>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Left: Form */}
        <div className="glass-card p-6 space-y-5">
          <h2 className="section-title">Call Configuration</h2>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">Customer Name</label>
              <input className="input-field" placeholder="Arjun Sharma" value={form.customerName} onChange={e => setForm({ ...form, customerName: e.target.value })} disabled={callState !== 'idle'} />
            </div>
            <div>
              <label className="label">Phone Number *</label>
              <input className="input-field" placeholder="+91 98765 43210" value={form.customerPhone} onChange={e => setForm({ ...form, customerPhone: e.target.value })} disabled={callState !== 'idle'} />
            </div>
          </div>

          <div>
            <label className="label">Customer Email</label>
            <input className="input-field" type="email" placeholder="customer@example.com" value={form.customerEmail} onChange={e => setForm({ ...form, customerEmail: e.target.value })} disabled={callState !== 'idle'} />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">Language</label>
              <select className="input-field" value={form.language} onChange={e => setForm({ ...form, language: e.target.value })} disabled={callState !== 'idle'}>
                {LANGUAGES.map(l => <option key={l.code} value={l.code}>{l.label}</option>)}
              </select>
            </div>
            <div>
              <label className="label">Call Direction</label>
              <select className="input-field" value={form.direction} onChange={e => setForm({ ...form, direction: e.target.value })} disabled={callState !== 'idle'}>
                <option value="outbound">📤 Outbound</option>
                <option value="inbound">📥 Inbound</option>
              </select>
            </div>
          </div>

          <div>
            <label className="label">Call Purpose</label>
            <select className="input-field" value={form.purpose} onChange={e => setForm({ ...form, purpose: e.target.value })} disabled={callState !== 'idle'}>
              {PURPOSES.map(p => <option key={p} value={p}>{p}</option>)}
            </select>
          </div>

          {/* Voice Selection */}
          <div>
            <label className="label">AI Voice</label>
            <div className="grid grid-cols-3 gap-2">
              {VOICES.map(v => (
                <button
                  key={v.id}
                  type="button"
                  onClick={() => setForm({ ...form, voice: v.id })}
                  disabled={callState !== 'idle'}
                  className={`p-2.5 rounded-lg border text-left transition-all ${form.voice === v.id ? 'border-primary-500 bg-primary-500/10' : 'border-white/10 bg-white/5 hover:border-white/20'}`}
                >
                  <div className="text-lg mb-1">{v.emoji}</div>
                  <div className="text-white text-xs font-medium">{v.name}</div>
                  <div className="text-gray-500 text-xs">{v.desc}</div>
                </button>
              ))}
            </div>
          </div>

          {/* Tone Selection */}
          <div>
            <label className="label">Voice Tone</label>
            <div className="flex flex-wrap gap-2">
              {TONES.map(t => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setForm({ ...form, tone: t })}
                  disabled={callState !== 'idle'}
                  className={`px-3 py-1.5 rounded-lg text-sm border transition-all ${form.tone === t ? 'border-primary-500 bg-primary-500/10 text-primary-300' : 'border-white/10 text-gray-400 hover:text-white hover:border-white/20'}`}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>

          {/* Initiate button */}
          {callState === 'idle' && (
            <button
              onClick={startWebCall}
              disabled={submitting}
              className="w-full py-4 bg-purple-600 hover:bg-purple-700 text-white font-semibold rounded-xl transition-all duration-200 flex items-center justify-center gap-2 text-lg disabled:opacity-50"
            >
              🎤 {submitting ? 'Connecting Mic...' : 'Test AI via Browser Audio'}
            </button>
          )}
          {callState === 'calling' && (
            <div className="w-full py-4 bg-yellow-600/20 border border-yellow-500/30 text-yellow-300 font-semibold rounded-xl text-center call-pulse">
              ⏳ Connecting...
            </div>
          )}
          {callState === 'active' && (
            <button
              onClick={endCallUI}
              className="w-full py-4 bg-red-600 hover:bg-red-700 text-white font-semibold rounded-xl transition-all duration-200 flex items-center justify-center gap-2"
            >
              🔴 End Call Tracking ({fmt(duration)})
            </button>
          )}
          {callState === 'ending' && (
            <div className="w-full py-4 bg-gray-600/20 border border-gray-500/30 text-gray-300 font-semibold rounded-xl text-center">
              💾 Saving call data...
            </div>
          )}
        </div>

        {/* Right: Live Call UI */}
        <div className="glass-card p-6 flex flex-col">
          {callState === 'idle' && (
            <div className="flex-1 flex flex-col items-center justify-center text-center">
              <div className="w-24 h-24 rounded-full bg-gradient-to-br from-primary-500/20 to-purple-500/20 border border-primary-500/30 flex items-center justify-center mb-4">
                <span className="text-5xl">🎙️</span>
              </div>
              <h3 className="text-white font-semibold text-lg mb-2">AI Assistant Ready</h3>
              <p className="text-gray-400 text-sm">Fill in the call details and click "Initiate AI Call" to start</p>
              <div className="mt-6 grid grid-cols-2 gap-3 w-full max-w-xs">
                {['Speech-to-Text', 'Lead Capture', 'Auto Summary', 'Recording'].map(f => (
                  <div key={f} className="glass-card p-2 text-center text-xs text-gray-400">✓ {f}</div>
                ))}
              </div>
            </div>
          )}

          {callState === 'calling' && (
            <div className="flex-1 flex flex-col items-center justify-center">
              <div className="w-24 h-24 rounded-full bg-yellow-500/10 border-2 border-yellow-500/30 flex items-center justify-center mb-4 call-pulse">
                <span className="text-5xl">📞</span>
              </div>
              <p className="text-yellow-300 font-semibold text-lg">Dialing {form.customerPhone}...</p>
              <p className="text-gray-400 text-sm mt-2">AI connecting to customer</p>
              <div className="flex gap-2 mt-4">
                {[0,1,2].map(i => (
                  <div key={i} className="w-2 h-2 bg-yellow-400 rounded-full animate-bounce" style={{ animationDelay: `${i * 0.2}s` }} />
                ))}
              </div>
            </div>
          )}

          {(callState === 'active' || callState === 'ending') && (
            <div className="flex flex-col h-full">
              {/* Call header */}
              <div className="flex items-center gap-3 mb-4 pb-4 border-b border-white/10">
                <div className="w-12 h-12 rounded-full bg-green-500/10 border border-green-500/30 flex items-center justify-center">
                  <span className="text-2xl">👤</span>
                </div>
                <div className="flex-1">
                  <p className="text-white font-semibold">{form.customerName || form.customerPhone}</p>
                  <p className="text-gray-400 text-sm">{form.customerPhone}</p>
                </div>
                <div className="text-right">
                  <div className="flex items-center gap-1.5 text-green-400 text-sm font-mono">
                    <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></span>
                    {fmt(duration)}
                  </div>
                  <p className="text-gray-500 text-xs">Live</p>
                </div>
              </div>

              {/* Sound wave */}
              <div className="flex items-end justify-center gap-1 h-10 mb-4">
                {[3,7,5,9,4,8,6,10,4,7,5,8,3].map((h, i) => (
                  <div key={i} className="w-1.5 bg-primary-500 rounded-full animate-pulse" style={{ height: `${h * 4}px`, animationDelay: `${i * 0.1}s` }} />
                ))}
              </div>

              {/* Live Transcript */}
              <div className="flex-1 overflow-y-auto space-y-3 mb-4 min-h-0" ref={transcriptRef}>
                {transcript.map((msg, i) => (
                  <div key={i} className={`flex gap-2 ${msg.speaker === 'ai' ? 'justify-end' : 'justify-start'}`}>
                    {msg.speaker === 'customer' && (
                      <div className="w-7 h-7 rounded-full bg-gray-600 flex items-center justify-center flex-shrink-0 text-xs">👤</div>
                    )}
                    <div className={`max-w-[80%] px-3 py-2 rounded-xl text-sm ${msg.speaker === 'ai' ? 'bg-primary-600/30 text-primary-100 rounded-br-sm' : 'bg-white/10 text-gray-200 rounded-bl-sm'}`}>
                      <p className="text-xs font-semibold mb-0.5 opacity-60">{msg.speaker === 'ai' ? 'AI Assistant' : 'Customer'}</p>
                      {msg.text}
                    </div>
                    {msg.speaker === 'ai' && (
                      <div className="w-7 h-7 rounded-full bg-primary-600 flex items-center justify-center flex-shrink-0 text-xs">🤖</div>
                    )}
                  </div>
                ))}
                {callState === 'active' && transcript.length > 0 && (
                  <div className="flex justify-end gap-2">
                    <div className="bg-primary-600/20 px-3 py-2 rounded-xl text-sm text-primary-300 rounded-br-sm">
                      <div className="flex gap-1">
                        <span className="animate-bounce" style={{ animationDelay: '0ms' }}>●</span>
                        <span className="animate-bounce" style={{ animationDelay: '150ms' }}>●</span>
                        <span className="animate-bounce" style={{ animationDelay: '300ms' }}>●</span>
                      </div>
                    </div>
                    <div className="w-7 h-7 rounded-full bg-primary-600 flex items-center justify-center text-xs">🤖</div>
                  </div>
                )}
              </div>
            </div>
          )}

          {callState === 'ended' && completedCall && (
            <div className="flex flex-col gap-4">
              <div className="text-center py-4">
                <div className="text-4xl mb-2">✅</div>
                <h3 className="text-white font-bold text-lg">Call Completed!</h3>
                <p className="text-gray-400 text-sm">AI summary and lead captured automatically</p>
              </div>
              <div className="glass-card p-4 space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-400">Status</span>
                  <span className="text-green-400 font-medium">Completed</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-400">Sentiment</span>
                  <span className="text-primary-300 font-medium capitalize">{completedCall.sentiment}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-400">Outcome</span>
                  <span className="text-white font-medium capitalize">{completedCall.outcome?.replace('-', ' ')}</span>
                </div>
              </div>
              <div className="flex gap-3">
                <button
                  onClick={() => navigate(`/calls/${completedCall._id}`)}
                  className="flex-1 btn-primary justify-center"
                >
                  View Full Details
                </button>
                <button
                  onClick={() => { setCallState('idle'); setTranscript([]); setDuration(0); setCompletedCall(null) }}
                  className="flex-1 btn-secondary justify-center"
                >
                  New Call
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
