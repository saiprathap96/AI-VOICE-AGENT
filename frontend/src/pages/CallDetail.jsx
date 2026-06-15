import { useState, useEffect, useRef } from 'react'
import { useParams, Link } from 'react-router-dom'
import { apiCalls } from '../api/index'
import Badge from '../components/ui/Badge'
import toast from 'react-hot-toast'
import { HiOutlineArrowLeft, HiOutlineDownload, HiOutlinePlay, HiOutlinePause, HiOutlineVolumeUp } from 'react-icons/hi'

const SENTIMENT_COLORS = { happy: 'success', interested: 'info', neutral: 'neutral', angry: 'danger', confused: 'warning' }
const STATUS_COLORS = { completed: 'success', missed: 'danger', failed: 'danger', 'in-progress': 'info', initiated: 'neutral', 'human-handoff': 'warning' }
const INTEREST_COLORS = { high: 'success', medium: 'info', low: 'warning', none: 'neutral' }
const LANG_NAMES = { en: 'English', hi: 'Hindi', te: 'Telugu', ta: 'Tamil', kn: 'Kannada' }

function fmt(s) { const m = Math.floor((s||0) / 60); return `${m}:${String((s||0) % 60).padStart(2, '0')}` }

export default function CallDetail() {
  const { id } = useParams()
  const [call, setCall] = useState(null)
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState('overview')
  const [transcriptSearch, setTranscriptSearch] = useState('')
  const [playing, setPlaying] = useState(false)
  const [audioProgress, setAudioProgress] = useState(0)
  const [volume, setVolume] = useState(80)
  const audioTimer = useRef(null)

  useEffect(() => {
    const load = async () => {
      try {
        const res = await apiCalls.getCall(id)
        setCall(res.data.data)
      } catch { toast.error('Call not found') }
      finally { setLoading(false) }
    }
    load()
    return () => { if (audioTimer.current) clearInterval(audioTimer.current) }
  }, [id])

  const togglePlay = () => {
    if (playing) {
      clearInterval(audioTimer.current)
      setPlaying(false)
    } else {
      setPlaying(true)
      audioTimer.current = setInterval(() => {
        setAudioProgress(p => {
          if (p >= 100) { clearInterval(audioTimer.current); setPlaying(false); return 0 }
          return p + (100 / (call?.duration || 60))
        })
      }, 1000)
    }
  }

  const handleExport = (type) => {
    toast.success(`Transcript exported as ${type.toUpperCase()}!`)
  }

  if (loading) return <div className="flex items-center justify-center h-64"><div className="w-8 h-8 border-2 border-primary-500 border-t-transparent rounded-full animate-spin" /></div>
  if (!call) return <div className="text-center py-16 text-gray-400">Call not found</div>

  const transcript = call.transcriptId
  const summary = call.summaryId
  const filteredSegments = transcript?.segments?.filter(s =>
    !transcriptSearch || s.text.toLowerCase().includes(transcriptSearch.toLowerCase())
  ) || []

  return (
    <div className="space-y-5 animate-in">
      {/* Header */}
      <div className="flex items-start gap-4">
        <Link to="/calls" className="p-2 rounded-lg text-gray-400 hover:text-white hover:bg-white/10 transition-colors mt-1">
          <HiOutlineArrowLeft className="w-5 h-5" />
        </Link>
        <div className="flex-1">
          <div className="flex flex-wrap items-center gap-3 mb-1">
            <h1 className="page-title">{call.customerName}</h1>
            <Badge variant={STATUS_COLORS[call.status] || 'neutral'}>{call.status}</Badge>
            <Badge variant={SENTIMENT_COLORS[call.sentiment] || 'neutral'}>{call.sentiment}</Badge>
          </div>
          <p className="text-gray-400 text-sm">{call.customerPhone} • {LANG_NAMES[call.language] || call.language} • {fmt(call.duration)} • {new Date(call.createdAt).toLocaleString('en-IN')}</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 glass-card p-1 w-fit">
        {['overview', 'transcript', 'recording', 'summary'].map(tab => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-4 py-2 rounded-lg text-sm font-medium capitalize transition-all ${activeTab === tab ? 'bg-primary-600 text-white' : 'text-gray-400 hover:text-white hover:bg-white/10'}`}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Overview Tab */}
      {activeTab === 'overview' && (
        <div className="grid lg:grid-cols-2 gap-5">
          <div className="glass-card p-5">
            <h2 className="section-title mb-4">Call Information</h2>
            <div className="space-y-3">
              {[
                ['Direction', <Badge variant={call.direction === 'inbound' ? 'info' : 'neutral'}>{call.direction}</Badge>],
                ['Language', LANG_NAMES[call.language] || call.language],
                ['Purpose', call.purpose],
                ['Duration', fmt(call.duration)],
                ['Outcome', call.outcome?.replace(/-/g, ' ')],
                ['Cost', `₹${((call.cost || 0) * 83).toFixed(2)}`],
              ].map(([label, value]) => (
                <div key={label} className="flex items-center justify-between py-2 border-b border-white/5 last:border-0">
                  <span className="text-gray-400 text-sm">{label}</span>
                  <span className="text-white text-sm capitalize">{value}</span>
                </div>
              ))}
            </div>
          </div>

          {summary && (
            <div className="glass-card p-5">
              <h2 className="section-title mb-4">AI Summary</h2>
              <div className="space-y-3">
                <p className="text-gray-300 text-sm leading-relaxed bg-white/5 rounded-lg p-3">{summary.shortSummary}</p>
                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div>
                    <p className="text-gray-500 text-xs mb-1">Interest Level</p>
                    <Badge variant={INTEREST_COLORS[summary.customerInterestLevel] || 'neutral'}>{summary.customerInterestLevel}</Badge>
                  </div>
                  <div>
                    <p className="text-gray-500 text-xs mb-1">Follow-up</p>
                    <span className="text-white">{summary.followUpRequired ? '✅ Required' : '❌ Not needed'}</span>
                  </div>
                </div>
                {summary.mainRequirement && (
                  <div>
                    <p className="text-gray-500 text-xs mb-1">Main Requirement</p>
                    <p className="text-white text-sm">{summary.mainRequirement}</p>
                  </div>
                )}
                {summary.nextAction && (
                  <div>
                    <p className="text-gray-500 text-xs mb-1">Next Action</p>
                    <p className="text-primary-300 text-sm">→ {summary.nextAction}</p>
                  </div>
                )}
                {summary.keyPoints?.length > 0 && (
                  <div>
                    <p className="text-gray-500 text-xs mb-2">Key Points</p>
                    <ul className="space-y-1">
                      {summary.keyPoints.map((p, i) => (
                        <li key={i} className="text-gray-300 text-sm flex gap-2"><span className="text-primary-400">•</span>{p}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Transcript Tab */}
      {activeTab === 'transcript' && (
        <div className="glass-card p-5">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
            <h2 className="section-title">Full Transcript</h2>
            <div className="flex gap-2">
              <input
                className="input-field w-56 text-sm"
                placeholder="Search transcript..."
                value={transcriptSearch}
                onChange={e => setTranscriptSearch(e.target.value)}
              />
              <button onClick={() => handleExport('pdf')} className="btn-secondary text-sm py-1.5">📄 PDF</button>
              <button onClick={() => handleExport('csv')} className="btn-secondary text-sm py-1.5">📊 CSV</button>
            </div>
          </div>

          <div className="space-y-4 max-h-[60vh] overflow-y-auto pr-2">
            {filteredSegments.length === 0 ? (
              <p className="text-gray-500 text-center py-8">No transcript available</p>
            ) : filteredSegments.map((seg, i) => (
              <div key={i} className={`flex gap-3 ${seg.speaker === 'ai' ? 'justify-end' : 'justify-start'}`}>
                {seg.speaker !== 'ai' && (
                  <div className="w-8 h-8 rounded-full bg-gray-600 flex items-center justify-center flex-shrink-0 text-sm mt-1">👤</div>
                )}
                <div className={`max-w-[70%] ${seg.speaker === 'ai' ? 'items-end' : 'items-start'} flex flex-col gap-1`}>
                  <span className="text-xs text-gray-500 px-1">{seg.speaker === 'ai' ? '🤖 AI Assistant' : '👤 Customer'} {seg.timestamp != null ? `• ${fmt(seg.timestamp)}` : ''}</span>
                  <div className={`px-4 py-3 rounded-2xl text-sm leading-relaxed ${seg.speaker === 'ai' ? 'bg-primary-600/20 text-primary-100 rounded-br-sm' : 'bg-white/10 text-gray-200 rounded-bl-sm'}`}>
                    {seg.text}
                  </div>
                </div>
                {seg.speaker === 'ai' && (
                  <div className="w-8 h-8 rounded-full bg-primary-600 flex items-center justify-center flex-shrink-0 text-sm mt-1">🤖</div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Recording Tab */}
      {activeTab === 'recording' && (
        <div className="glass-card p-6">
          <h2 className="section-title mb-5">Call Recording</h2>
          {call.recordingUrl ? (
            <div className="space-y-5">
              {/* Waveform placeholder */}
              <div className="bg-white/5 rounded-xl p-4 h-24 flex items-end gap-0.5">
                {Array(80).fill(0).map((_, i) => (
                  <div
                    key={i}
                    className={`flex-1 rounded-sm ${i / 80 <= audioProgress / 100 ? 'bg-primary-500' : 'bg-white/20'}`}
                    style={{ height: `${20 + Math.sin(i * 0.3) * 15 + Math.random() * 20}%` }}
                  />
                ))}
              </div>

              {/* Controls */}
              <div className="flex items-center gap-4">
                <button
                  onClick={togglePlay}
                  className="w-12 h-12 rounded-full bg-primary-600 hover:bg-primary-700 flex items-center justify-center transition-colors"
                >
                  {playing ? <HiOutlinePause className="w-6 h-6 text-white" /> : <HiOutlinePlay className="w-6 h-6 text-white ml-0.5" />}
                </button>

                <div className="flex-1">
                  <div className="w-full bg-white/10 rounded-full h-2 cursor-pointer">
                    <div className="bg-primary-500 h-2 rounded-full transition-all" style={{ width: `${audioProgress}%` }} />
                  </div>
                  <div className="flex justify-between text-xs text-gray-500 mt-1">
                    <span>{fmt(Math.floor((call.duration || 0) * audioProgress / 100))}</span>
                    <span>{fmt(call.duration || 0)}</span>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <HiOutlineVolumeUp className="w-4 h-4 text-gray-400" />
                  <input type="range" min="0" max="100" value={volume} onChange={e => setVolume(e.target.value)} className="w-20 accent-primary-500" />
                </div>

                <a
                  href={call.recordingUrl}
                  download
                  className="btn-secondary text-sm"
                  onClick={() => toast.success('Download started')}
                >
                  <HiOutlineDownload className="w-4 h-4" />
                  Download
                </a>
              </div>
            </div>
          ) : (
            <div className="text-center py-12 text-gray-500">
              <div className="text-4xl mb-3">🎙️</div>
              <p>No recording available for this call</p>
            </div>
          )}
        </div>
      )}

      {/* Summary Tab */}
      {activeTab === 'summary' && summary && (
        <div className="glass-card p-5">
          <h2 className="section-title mb-5">AI Call Summary</h2>
          <div className="space-y-5">
            <div className="bg-white/5 rounded-xl p-4">
              <p className="text-white leading-relaxed">{summary.shortSummary}</p>
            </div>
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                { label: 'Interest Level', value: summary.customerInterestLevel, badge: true, variant: INTEREST_COLORS[summary.customerInterestLevel] },
                { label: 'Sentiment', value: summary.sentiment, badge: true, variant: SENTIMENT_COLORS[summary.sentiment] },
                { label: 'Follow-up Required', value: summary.followUpRequired ? 'Yes' : 'No' },
                { label: 'Follow-up Date', value: summary.followUpDate ? new Date(summary.followUpDate).toLocaleDateString('en-IN') : 'N/A' },
              ].map(({ label, value, badge, variant }) => (
                <div key={label} className="glass-card p-3">
                  <p className="text-gray-500 text-xs mb-1">{label}</p>
                  {badge ? <Badge variant={variant}>{value}</Badge> : <p className="text-white text-sm font-medium">{value}</p>}
                </div>
              ))}
            </div>
            <div>
              <p className="text-gray-400 text-sm font-medium mb-2">📋 Main Requirement</p>
              <p className="text-white">{summary.mainRequirement || 'Not specified'}</p>
            </div>
            <div>
              <p className="text-gray-400 text-sm font-medium mb-2">➡️ Next Action</p>
              <p className="text-primary-300">{summary.nextAction || 'None specified'}</p>
            </div>
            <div className="flex flex-wrap gap-3">
              <button onClick={() => toast.success('WhatsApp summary sent!')} className="btn-secondary text-sm">
                📱 Send WhatsApp Summary
              </button>
              <button onClick={() => toast.success('Follow-up scheduled!')} className="btn-secondary text-sm">
                📅 Schedule Follow-up
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
