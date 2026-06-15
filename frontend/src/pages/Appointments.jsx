import { useState, useEffect } from 'react'
import { apiAppointments } from '../api/index'
import Badge from '../components/ui/Badge'
import toast from 'react-hot-toast'
import { HiOutlinePlus, HiOutlinePencil, HiOutlineTrash, HiOutlineCalendar } from 'react-icons/hi'

const TYPES = ['demo','consultation','clinic','follow-up','other']
const STATUSES = ['scheduled','confirmed','completed','cancelled','no-show']
const STATUS_COLORS = { scheduled:'info', confirmed:'success', completed:'success', cancelled:'danger', 'no-show':'warning' }
const TYPE_EMOJIS = { demo:'🎯', consultation:'💼', clinic:'🏥', 'follow-up':'🔄', other:'📋' }
const TIMES = ['09:00','09:30','10:00','10:30','11:00','11:30','12:00','12:30','14:00','14:30','15:00','15:30','16:00','16:30','17:00','17:30','18:00']

const emptyForm = { customerName:'', customerPhone:'', customerEmail:'', type:'demo', date:'', time:'09:00', duration:30, notes:'', status:'scheduled' }

export default function Appointments() {
  const [appointments, setAppointments] = useState([])
  const [pagination, setPagination] = useState({})
  const [loading, setLoading] = useState(true)
  const [modal, setModal] = useState(null)
  const [form, setForm] = useState(emptyForm)
  const [saving, setSaving] = useState(false)
  const [tab, setTab] = useState('upcoming')

  const load = async () => {
    setLoading(true)
    try {
      const now = new Date()
      const params = tab === 'upcoming'
        ? { startDate: now.toISOString() }
        : { endDate: now.toISOString() }
      const res = await apiAppointments.getAppointments({ ...params, limit: 20 })
      setAppointments(res.data.data || [])
      setPagination(res.data.pagination || {})
    } catch { toast.error('Failed to load appointments') }
    finally { setLoading(false) }
  }

  useEffect(() => { load() }, [tab])

  const openAdd = () => { setForm(emptyForm); setModal('add') }
  const openEdit = (a) => { setForm({ ...a, date: a.date ? new Date(a.date).toISOString().split('T')[0] : '' }); setModal(a) }

  const handleSave = async () => {
    if (!form.customerName || !form.customerPhone || !form.date || !form.time) return toast.error('Fill all required fields')
    setSaving(true)
    try {
      if (modal === 'add') { await apiAppointments.createAppointment(form); toast.success('Appointment booked!') }
      else { await apiAppointments.updateAppointment(modal._id, form); toast.success('Appointment updated!') }
      setModal(null); load()
    } catch (e) { toast.error(e.response?.data?.message || 'Failed to save') }
    finally { setSaving(false) }
  }

  const handleDelete = async (id) => {
    if (!window.confirm('Cancel this appointment?')) return
    try { await apiAppointments.updateAppointment(id, { status: 'cancelled' }); toast.success('Appointment cancelled'); load() }
    catch { toast.error('Failed to cancel') }
  }

  const handleComplete = async (id) => {
    try { await apiAppointments.updateAppointment(id, { status: 'completed' }); toast.success('Marked as completed'); load() }
    catch { toast.error('Failed to update') }
  }

  const stats = { total: appointments.length, scheduled: appointments.filter(a=>a.status==='scheduled').length, completed: appointments.filter(a=>a.status==='completed').length, cancelled: appointments.filter(a=>a.status==='cancelled').length }

  return (
    <div className="space-y-5 animate-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="page-title">Appointments</h1>
          <p className="text-gray-400 text-sm mt-1">Manage customer appointments and bookings</p>
        </div>
        <button onClick={openAdd} className="btn-primary">
          <HiOutlinePlus className="w-4 h-4" /> Book Appointment
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-3">
        {[
          { label: 'Total', val: stats.total, color: 'text-white' },
          { label: 'Scheduled', val: stats.scheduled, color: 'text-blue-400' },
          { label: 'Completed', val: stats.completed, color: 'text-green-400' },
          { label: 'Cancelled', val: stats.cancelled, color: 'text-red-400' },
        ].map(s => (
          <div key={s.label} className="glass-card p-4 text-center">
            <p className={`text-2xl font-bold ${s.color}`}>{s.val}</p>
            <p className="text-gray-500 text-sm">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div className="flex gap-1 glass-card p-1 w-fit">
        {['upcoming','past'].map(t => (
          <button key={t} onClick={() => setTab(t)} className={`px-4 py-2 rounded-lg text-sm font-medium capitalize transition-all ${tab===t ? 'bg-primary-600 text-white' : 'text-gray-400 hover:text-white'}`}>
            {t === 'upcoming' ? '📅 Upcoming' : '📁 Past'}
          </button>
        ))}
      </div>

      {/* Appointment cards */}
      {loading ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array(6).fill(0).map((_,i) => <div key={i} className="glass-card h-40 animate-pulse"/>)}
        </div>
      ) : appointments.length === 0 ? (
        <div className="glass-card p-16 text-center text-gray-500">
          <HiOutlineCalendar className="w-12 h-12 mx-auto mb-3 opacity-30" />
          <p>No {tab} appointments</p>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {appointments.map(a => (
            <div key={a._id} className="glass-card p-5 hover:border-white/20 transition-all">
              <div className="flex items-start justify-between mb-3">
                <div>
                  <span className="text-2xl">{TYPE_EMOJIS[a.type] || '📋'}</span>
                  <Badge variant={STATUS_COLORS[a.status] || 'neutral'} className="ml-2">{a.status}</Badge>
                </div>
                <Badge variant="neutral">{a.type}</Badge>
              </div>
              <h3 className="text-white font-semibold text-lg mb-1">{a.customerName}</h3>
              <p className="text-gray-400 text-sm mb-3">{a.customerPhone}</p>
              <div className="flex items-center gap-2 text-sm text-gray-300 mb-3">
                <HiOutlineCalendar className="w-4 h-4 text-primary-400 flex-shrink-0" />
                <span>{new Date(a.date).toLocaleDateString('en-IN', { weekday:'short', month:'short', day:'numeric' })} at {a.time}</span>
              </div>
              {a.notes && <p className="text-gray-500 text-xs mb-3 line-clamp-2">{a.notes}</p>}
              <div className="flex gap-2 pt-3 border-t border-white/10">
                <button onClick={() => openEdit(a)} className="flex-1 btn-secondary text-xs py-1.5 justify-center">
                  <HiOutlinePencil className="w-3.5 h-3.5"/>Edit
                </button>
                {a.status !== 'completed' && (
                  <button onClick={() => handleComplete(a._id)} className="flex-1 py-1.5 rounded-lg bg-green-600/20 hover:bg-green-600/30 text-green-300 text-xs border border-green-500/20 transition-colors">
                    ✓ Done
                  </button>
                )}
                <button onClick={() => handleDelete(a._id)} className="p-1.5 rounded-lg text-gray-400 hover:text-red-400 hover:bg-red-500/10 transition-colors">
                  <HiOutlineTrash className="w-4 h-4"/>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Booking Modal */}
      {modal !== null && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
          <div className="glass-card p-6 w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <h2 className="section-title mb-5">{modal === 'add' ? '📅 Book Appointment' : '✏️ Edit Appointment'}</h2>
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div><label className="label">Customer Name *</label><input className="input-field" value={form.customerName} onChange={e=>setForm({...form,customerName:e.target.value})} placeholder="Name"/></div>
                <div><label className="label">Phone *</label><input className="input-field" value={form.customerPhone} onChange={e=>setForm({...form,customerPhone:e.target.value})} placeholder="+91..."/></div>
              </div>
              <div><label className="label">Email</label><input className="input-field" type="email" value={form.customerEmail} onChange={e=>setForm({...form,customerEmail:e.target.value})} placeholder="email@example.com"/></div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="label">Type</label>
                  <select className="input-field" value={form.type} onChange={e=>setForm({...form,type:e.target.value})}>
                    {TYPES.map(t=><option key={t} value={t}>{TYPE_EMOJIS[t]} {t}</option>)}
                  </select>
                </div>
                <div>
                  <label className="label">Status</label>
                  <select className="input-field" value={form.status} onChange={e=>setForm({...form,status:e.target.value})}>
                    {STATUSES.map(s=><option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div><label className="label">Date *</label><input className="input-field" type="date" value={form.date} onChange={e=>setForm({...form,date:e.target.value})}/></div>
                <div>
                  <label className="label">Time *</label>
                  <select className="input-field" value={form.time} onChange={e=>setForm({...form,time:e.target.value})}>
                    {TIMES.map(t=><option key={t} value={t}>{t}</option>)}
                  </select>
                </div>
              </div>
              <div>
                <label className="label">Duration</label>
                <select className="input-field" value={form.duration} onChange={e=>setForm({...form,duration:Number(e.target.value)})}>
                  {[15,30,45,60,90,120].map(d=><option key={d} value={d}>{d} minutes</option>)}
                </select>
              </div>
              <div><label className="label">Notes</label><textarea className="input-field" rows={3} value={form.notes} onChange={e=>setForm({...form,notes:e.target.value})} placeholder="Additional notes..."/></div>
            </div>
            <div className="flex gap-3 mt-5">
              <button onClick={handleSave} disabled={saving} className="btn-primary flex-1 justify-center">{saving ? 'Saving...' : 'Save'}</button>
              <button onClick={() => setModal(null)} className="btn-secondary flex-1 justify-center">Cancel</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
