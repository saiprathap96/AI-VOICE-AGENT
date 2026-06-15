import { useState, useEffect } from 'react'
import { apiLeads } from '../api/index'
import Badge from '../components/ui/Badge'
import toast from 'react-hot-toast'
import { formatDistanceToNow } from 'date-fns'
import { HiOutlineSearch, HiOutlinePlus, HiOutlinePencil, HiOutlineTrash } from 'react-icons/hi'

const STATUSES = ['new','interested','not-interested','follow-up-required','appointment-booked','complaint']
const STATUS_COLORS = { new:'info', interested:'success', 'not-interested':'danger', 'follow-up-required':'warning', 'appointment-booked':'purple', complaint:'danger' }
const SOURCES = ['inbound-call','outbound-call','manual','web-form']

const emptyForm = { name:'', phone:'', email:'', requirement:'', budget:'', status:'new', source:'manual', notes:'', followUpDate:'' }

export default function Leads() {
  const [leads, setLeads] = useState([])
  const [pagination, setPagination] = useState({})
  const [loading, setLoading] = useState(true)
  const [filters, setFilters] = useState({ search:'', status:'' })
  const [page, setPage] = useState(1)
  const [modal, setModal] = useState(null) // null | 'add' | lead object
  const [form, setForm] = useState(emptyForm)
  const [saving, setSaving] = useState(false)

  const load = async () => {
    setLoading(true)
    try {
      const params = { page, limit: 20, ...Object.fromEntries(Object.entries(filters).filter(([,v])=>v)) }
      const res = await apiLeads.getLeads(params)
      setLeads(res.data.data || [])
      setPagination(res.data.pagination || {})
    } catch { toast.error('Failed to load leads') }
    finally { setLoading(false) }
  }

  useEffect(() => { load() }, [page, filters])

  const openAdd = () => { setForm(emptyForm); setModal('add') }
  const openEdit = (lead) => { setForm({ ...lead, followUpDate: lead.followUpDate ? new Date(lead.followUpDate).toISOString().split('T')[0] : '' }); setModal(lead) }

  const handleSave = async () => {
    if (!form.name || !form.phone) return toast.error('Name and phone required')
    setSaving(true)
    try {
      if (modal === 'add') {
        await apiLeads.createLead(form)
        toast.success('Lead added!')
      } else {
        await apiLeads.updateLead(modal._id, form)
        toast.success('Lead updated!')
      }
      setModal(null)
      load()
    } catch (e) { toast.error(e.response?.data?.message || 'Failed to save') }
    finally { setSaving(false) }
  }

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this lead?')) return
    try { await apiLeads.deleteLead(id); toast.success('Lead deleted'); load() }
    catch { toast.error('Failed to delete') }
  }

  const handleStatusChange = async (id, status) => {
    try { await apiLeads.updateLead(id, { status }); load() }
    catch { toast.error('Failed to update status') }
  }

  return (
    <div className="space-y-5 animate-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="page-title">Leads</h1>
          <p className="text-gray-400 text-sm mt-1">{pagination.total || 0} total leads</p>
        </div>
        <button onClick={openAdd} className="btn-primary">
          <HiOutlinePlus className="w-4 h-4" /> Add Lead
        </button>
      </div>

      {/* Status Cards */}
      <div className="grid grid-cols-3 sm:grid-cols-6 gap-3">
        {STATUSES.map(s => {
          const count = leads.filter(l => l.status === s).length
          return (
            <button
              key={s}
              onClick={() => setFilters({ ...filters, status: filters.status === s ? '' : s })}
              className={`glass-card p-3 text-center transition-all ${filters.status === s ? 'border-primary-500/50 bg-primary-500/10' : 'hover:border-white/20'}`}
            >
              <p className="text-white font-bold text-xl">{count}</p>
              <p className="text-gray-500 text-xs capitalize mt-0.5">{s.replace(/-/g,' ')}</p>
            </button>
          )
        })}
      </div>

      {/* Filters */}
      <div className="glass-card p-4 flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-48">
          <HiOutlineSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 w-4 h-4" />
          <input className="input-field pl-9" placeholder="Search leads..." value={filters.search} onChange={e => setFilters({ ...filters, search: e.target.value })} />
        </div>
        <select className="input-field w-44" value={filters.status} onChange={e => setFilters({ ...filters, status: e.target.value })}>
          <option value="">All Statuses</option>
          {STATUSES.map(s => <option key={s} value={s}>{s.replace(/-/g,' ')}</option>)}
        </select>
        {Object.values(filters).some(Boolean) && <button onClick={() => setFilters({search:'',status:''})} className="text-gray-400 hover:text-white text-sm">✕ Clear</button>}
      </div>

      {/* Table */}
      <div className="glass-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-white/10">
                <th className="table-header">Name</th>
                <th className="table-header hidden sm:table-cell">Phone</th>
                <th className="table-header hidden md:table-cell">Requirement</th>
                <th className="table-header hidden lg:table-cell">Budget</th>
                <th className="table-header">Status</th>
                <th className="table-header hidden lg:table-cell">Source</th>
                <th className="table-header hidden md:table-cell">Added</th>
                <th className="table-header">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {loading ? Array(5).fill(0).map((_,i) => (
                <tr key={i}>{Array(8).fill(0).map((__,j) => <td key={j} className="table-cell"><div className="h-4 bg-white/10 rounded animate-pulse"/></td>)}</tr>
              )) : leads.length === 0 ? (
                <tr><td colSpan={8} className="py-16 text-center text-gray-500"><div className="text-4xl mb-2">👥</div><p>No leads found</p></td></tr>
              ) : leads.map(lead => (
                <tr key={lead._id} className="hover:bg-white/5 transition-colors">
                  <td className="table-cell">
                    <div>
                      <p className="text-white font-medium">{lead.name}</p>
                      <p className="text-gray-500 text-xs">{lead.email}</p>
                    </div>
                  </td>
                  <td className="table-cell hidden sm:table-cell">{lead.phone}</td>
                  <td className="table-cell hidden md:table-cell max-w-xs truncate">{lead.requirement || '—'}</td>
                  <td className="table-cell hidden lg:table-cell text-gray-400">{lead.budget || '—'}</td>
                  <td className="table-cell">
                    <select
                      value={lead.status}
                      onChange={e => handleStatusChange(lead._id, e.target.value)}
                      className="text-xs bg-transparent border-0 text-white focus:outline-none cursor-pointer"
                    >
                      {STATUSES.map(s => <option key={s} value={s} className="bg-dark-800">{s.replace(/-/g,' ')}</option>)}
                    </select>
                  </td>
                  <td className="table-cell hidden lg:table-cell"><Badge variant="neutral">{lead.source?.replace(/-/g,' ')}</Badge></td>
                  <td className="table-cell hidden md:table-cell text-gray-500 text-xs">{formatDistanceToNow(new Date(lead.createdAt), { addSuffix: true })}</td>
                  <td className="table-cell">
                    <div className="flex gap-1">
                      <button onClick={() => openEdit(lead)} className="p-1.5 rounded-lg text-gray-400 hover:text-white hover:bg-white/10 transition-colors"><HiOutlinePencil className="w-4 h-4"/></button>
                      <button onClick={() => handleDelete(lead._id)} className="p-1.5 rounded-lg text-gray-400 hover:text-red-400 hover:bg-red-500/10 transition-colors"><HiOutlineTrash className="w-4 h-4"/></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal */}
      {modal !== null && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
          <div className="glass-card p-6 w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <h2 className="section-title mb-5">{modal === 'add' ? 'Add New Lead' : 'Edit Lead'}</h2>
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div><label className="label">Name *</label><input className="input-field" value={form.name} onChange={e=>setForm({...form,name:e.target.value})} placeholder="Customer name"/></div>
                <div><label className="label">Phone *</label><input className="input-field" value={form.phone} onChange={e=>setForm({...form,phone:e.target.value})} placeholder="+91..."/></div>
              </div>
              <div><label className="label">Email</label><input className="input-field" type="email" value={form.email} onChange={e=>setForm({...form,email:e.target.value})} placeholder="email@example.com"/></div>
              <div><label className="label">Requirement</label><input className="input-field" value={form.requirement} onChange={e=>setForm({...form,requirement:e.target.value})} placeholder="What does the customer need?"/></div>
              <div className="grid grid-cols-2 gap-4">
                <div><label className="label">Budget</label><input className="input-field" value={form.budget} onChange={e=>setForm({...form,budget:e.target.value})} placeholder="Rs. 10,000"/></div>
                <div>
                  <label className="label">Status</label>
                  <select className="input-field" value={form.status} onChange={e=>setForm({...form,status:e.target.value})}>
                    {STATUSES.map(s=><option key={s} value={s}>{s.replace(/-/g,' ')}</option>)}
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="label">Source</label>
                  <select className="input-field" value={form.source} onChange={e=>setForm({...form,source:e.target.value})}>
                    {SOURCES.map(s=><option key={s} value={s}>{s.replace(/-/g,' ')}</option>)}
                  </select>
                </div>
                <div><label className="label">Follow-up Date</label><input className="input-field" type="date" value={form.followUpDate} onChange={e=>setForm({...form,followUpDate:e.target.value})}/></div>
              </div>
              <div><label className="label">Notes</label><textarea className="input-field" rows={3} value={form.notes} onChange={e=>setForm({...form,notes:e.target.value})} placeholder="Additional notes..."/></div>
            </div>
            <div className="flex gap-3 mt-5">
              <button onClick={handleSave} disabled={saving} className="btn-primary flex-1 justify-center">
                {saving ? 'Saving...' : 'Save Lead'}
              </button>
              <button onClick={() => setModal(null)} className="btn-secondary flex-1 justify-center">Cancel</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
