import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { apiCalls } from '../api/index'
import Badge from '../components/ui/Badge'
import toast from 'react-hot-toast'
import { formatDistanceToNow } from 'date-fns'
import { HiOutlineSearch, HiOutlineFilter, HiOutlineEye, HiOutlineTrash, HiOutlineDownload } from 'react-icons/hi'

const STATUS_COLORS = { completed: 'success', missed: 'danger', failed: 'danger', 'in-progress': 'info', initiated: 'neutral', 'human-handoff': 'warning' }
const SENTIMENT_COLORS = { happy: 'success', interested: 'info', neutral: 'neutral', angry: 'danger', confused: 'warning' }

function fmt(s) { const m = Math.floor(s / 60); return `${m}:${String(s % 60).padStart(2, '0')}` }

const LANG_NAMES = { en: 'English', hi: 'Hindi', te: 'Telugu', ta: 'Tamil', kn: 'Kannada' }

export default function CallHistory() {
  const navigate = useNavigate()
  const [calls, setCalls] = useState([])
  const [pagination, setPagination] = useState({})
  const [loading, setLoading] = useState(true)
  const [page, setPage] = useState(1)
  const [filters, setFilters] = useState({ search: '', status: '', sentiment: '', language: '', outcome: '' })

  const load = async () => {
    setLoading(true)
    try {
      const params = { page, limit: 15, ...Object.fromEntries(Object.entries(filters).filter(([, v]) => v)) }
      const res = await apiCalls.getCalls(params)
      setCalls(res.data.data || [])
      setPagination(res.data.pagination || {})
    } catch (e) { toast.error('Failed to load calls') }
    finally { setLoading(false) }
  }

  useEffect(() => { load() }, [page, filters])

  const handleDelete = async (id, e) => {
    e.stopPropagation()
    if (!window.confirm('Delete this call record?')) return
    try {
      await apiCalls.deleteCall(id)
      toast.success('Call deleted')
      load()
    } catch { toast.error('Failed to delete') }
  }

  const clearFilters = () => setFilters({ search: '', status: '', sentiment: '', language: '', outcome: '' })

  return (
    <div className="space-y-5 animate-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="page-title">Call History</h1>
          <p className="text-gray-400 text-sm mt-1">{pagination.total || 0} total calls</p>
        </div>
        <button className="btn-secondary text-sm">
          <HiOutlineDownload className="w-4 h-4" />
          Export
        </button>
      </div>

      {/* Filters */}
      <div className="glass-card p-4">
        <div className="flex flex-wrap gap-3 items-center">
          <div className="relative flex-1 min-w-48">
            <HiOutlineSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 w-4 h-4" />
            <input
              className="input-field pl-9"
              placeholder="Search customer name or phone..."
              value={filters.search}
              onChange={e => setFilters({ ...filters, search: e.target.value })}
            />
          </div>
          <select className="input-field w-36" value={filters.status} onChange={e => setFilters({ ...filters, status: e.target.value })}>
            <option value="">All Status</option>
            {['completed','missed','failed','in-progress','human-handoff'].map(s => <option key={s} value={s}>{s}</option>)}
          </select>
          <select className="input-field w-36" value={filters.sentiment} onChange={e => setFilters({ ...filters, sentiment: e.target.value })}>
            <option value="">All Sentiment</option>
            {['happy','interested','neutral','angry','confused'].map(s => <option key={s} value={s}>{s}</option>)}
          </select>
          <select className="input-field w-32" value={filters.language} onChange={e => setFilters({ ...filters, language: e.target.value })}>
            <option value="">Language</option>
            {Object.entries(LANG_NAMES).map(([k,v]) => <option key={k} value={k}>{v}</option>)}
          </select>
          {Object.values(filters).some(Boolean) && (
            <button onClick={clearFilters} className="text-gray-400 hover:text-white text-sm">✕ Clear</button>
          )}
        </div>
      </div>

      {/* Table */}
      <div className="glass-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-white/10">
                <th className="table-header">Customer</th>
                <th className="table-header hidden sm:table-cell">Phone</th>
                <th className="table-header">Direction</th>
                <th className="table-header hidden md:table-cell">Duration</th>
                <th className="table-header hidden lg:table-cell">Language</th>
                <th className="table-header">Sentiment</th>
                <th className="table-header">Status</th>
                <th className="table-header hidden lg:table-cell">Date</th>
                <th className="table-header">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {loading ? (
                Array(5).fill(0).map((_, i) => (
                  <tr key={i}>
                    {Array(9).fill(0).map((__, j) => <td key={j} className="table-cell"><div className="h-4 bg-white/10 rounded animate-pulse" /></td>)}
                  </tr>
                ))
              ) : calls.length === 0 ? (
                <tr>
                  <td colSpan={9} className="py-16 text-center text-gray-500">
                    <div className="text-4xl mb-3">📞</div>
                    <p>No calls found</p>
                    <Link to="/calls/new" className="text-primary-400 hover:text-primary-300 text-sm mt-1 inline-block">Make your first call →</Link>
                  </td>
                </tr>
              ) : calls.map(call => (
                <tr
                  key={call._id}
                  className="hover:bg-white/5 cursor-pointer transition-colors"
                  onClick={() => navigate(`/calls/${call._id}`)}
                >
                  <td className="table-cell font-medium text-white">{call.customerName}</td>
                  <td className="table-cell hidden sm:table-cell text-gray-400">{call.customerPhone}</td>
                  <td className="table-cell"><Badge variant={call.direction === 'inbound' ? 'info' : 'neutral'}>{call.direction}</Badge></td>
                  <td className="table-cell hidden md:table-cell font-mono">{fmt(call.duration)}</td>
                  <td className="table-cell hidden lg:table-cell">{LANG_NAMES[call.language] || call.language}</td>
                  <td className="table-cell"><Badge variant={SENTIMENT_COLORS[call.sentiment] || 'neutral'}>{call.sentiment}</Badge></td>
                  <td className="table-cell"><Badge variant={STATUS_COLORS[call.status] || 'neutral'}>{call.status}</Badge></td>
                  <td className="table-cell hidden lg:table-cell text-gray-500 text-xs">{formatDistanceToNow(new Date(call.createdAt), { addSuffix: true })}</td>
                  <td className="table-cell">
                    <div className="flex gap-1" onClick={e => e.stopPropagation()}>
                      <button onClick={() => navigate(`/calls/${call._id}`)} className="p-1.5 rounded-lg text-gray-400 hover:text-white hover:bg-white/10 transition-colors">
                        <HiOutlineEye className="w-4 h-4" />
                      </button>
                      <button onClick={e => handleDelete(call._id, e)} className="p-1.5 rounded-lg text-gray-400 hover:text-red-400 hover:bg-red-500/10 transition-colors">
                        <HiOutlineTrash className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {pagination.pages > 1 && (
          <div className="flex items-center justify-between p-4 border-t border-white/10">
            <p className="text-gray-400 text-sm">Page {page} of {pagination.pages}</p>
            <div className="flex gap-2">
              <button disabled={page <= 1} onClick={() => setPage(p => p - 1)} className="btn-secondary text-sm disabled:opacity-40">← Prev</button>
              <button disabled={page >= pagination.pages} onClick={() => setPage(p => p + 1)} className="btn-secondary text-sm disabled:opacity-40">Next →</button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
