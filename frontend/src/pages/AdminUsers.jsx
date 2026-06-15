import { useState, useEffect } from 'react'
import { apiAdmin } from '../api/index'
import toast from 'react-hot-toast'
import Badge from '../components/ui/Badge'
import { HiOutlinePlus, HiOutlinePencil, HiOutlineTrash } from 'react-icons/hi'

const emptyForm = { name:'', email:'', password:'', role:'staff', phone:'' }

export default function AdminUsers() {
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [modal, setModal] = useState(null)
  const [form, setForm] = useState(emptyForm)
  const [saving, setSaving] = useState(false)

  const load = async () => {
    try {
      const res = await apiAdmin.getUsers()
      setUsers(res.data.data || [])
    } catch { toast.error('Failed to load users') }
    finally { setLoading(false) }
  }

  useEffect(() => { load() }, [])

  const openAdd = () => { setForm(emptyForm); setModal('add') }
  const openEdit = (u) => { setForm({ ...u, password: '' }); setModal(u) }

  const handleSave = async () => {
    if (!form.name || !form.email) return toast.error('Name and email required')
    if (modal === 'add' && !form.password) return toast.error('Password required')
    setSaving(true)
    try {
      if (modal === 'add') { await apiAdmin.createUser(form); toast.success('User created!') }
      else { await apiAdmin.updateUser(modal._id, { name: form.name, role: form.role, phone: form.phone, isActive: form.isActive }); toast.success('User updated!') }
      setModal(null); load()
    } catch (e) { toast.error(e.response?.data?.message || 'Failed to save') }
    finally { setSaving(false) }
  }

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this user?')) return
    try { await apiAdmin.deleteUser(id); toast.success('User deleted'); load() }
    catch (e) { toast.error(e.response?.data?.message || 'Failed to delete') }
  }

  return (
    <div className="space-y-5 animate-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="page-title">User Management</h1>
          <p className="text-gray-400 text-sm mt-1">Manage team access to AI Voice Hub</p>
        </div>
        <button onClick={openAdd} className="btn-primary"><HiOutlinePlus className="w-4 h-4"/> Add User</button>
      </div>

      <div className="glass-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-white/10">
                <th className="table-header">Name</th>
                <th className="table-header">Email</th>
                <th className="table-header">Role</th>
                <th className="table-header hidden md:table-cell">Phone</th>
                <th className="table-header">Status</th>
                <th className="table-header hidden lg:table-cell">Last Login</th>
                <th className="table-header">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {loading ? Array(3).fill(0).map((_,i)=>(
                <tr key={i}>{Array(7).fill(0).map((__,j)=><td key={j} className="table-cell"><div className="h-4 bg-white/10 rounded animate-pulse"/></td>)}</tr>
              )) : users.map(u => (
                <tr key={u._id} className="hover:bg-white/5 transition-colors">
                  <td className="table-cell">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary-500 to-purple-600 flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
                        {u.name?.split(' ').map(n=>n[0]).join('').toUpperCase().slice(0,2)}
                      </div>
                      <span className="text-white font-medium">{u.name}</span>
                    </div>
                  </td>
                  <td className="table-cell text-gray-400">{u.email}</td>
                  <td className="table-cell"><Badge variant={u.role==='admin'?'purple':'info'}>{u.role}</Badge></td>
                  <td className="table-cell hidden md:table-cell text-gray-400">{u.phone||'—'}</td>
                  <td className="table-cell"><Badge variant={u.isActive?'success':'danger'}>{u.isActive?'Active':'Inactive'}</Badge></td>
                  <td className="table-cell hidden lg:table-cell text-gray-500 text-xs">{u.lastLogin ? new Date(u.lastLogin).toLocaleDateString('en-IN') : 'Never'}</td>
                  <td className="table-cell">
                    <div className="flex gap-1">
                      <button onClick={()=>openEdit(u)} className="p-1.5 rounded-lg text-gray-400 hover:text-white hover:bg-white/10 transition-colors"><HiOutlinePencil className="w-4 h-4"/></button>
                      <button onClick={()=>handleDelete(u._id)} className="p-1.5 rounded-lg text-gray-400 hover:text-red-400 hover:bg-red-500/10 transition-colors"><HiOutlineTrash className="w-4 h-4"/></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {modal !== null && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
          <div className="glass-card p-6 w-full max-w-md">
            <h2 className="section-title mb-5">{modal==='add'?'Add New User':'Edit User'}</h2>
            <div className="space-y-4">
              <div><label className="label">Full Name *</label><input className="input-field" value={form.name} onChange={e=>setForm({...form,name:e.target.value})} placeholder="Name"/></div>
              <div><label className="label">Email *</label><input className="input-field" type="email" value={form.email} onChange={e=>setForm({...form,email:e.target.value})} disabled={modal!=='add'} placeholder="email@company.com"/></div>
              {modal==='add' && <div><label className="label">Password *</label><input className="input-field" type="password" value={form.password} onChange={e=>setForm({...form,password:e.target.value})} placeholder="Min. 6 characters"/></div>}
              <div><label className="label">Phone</label><input className="input-field" value={form.phone||''} onChange={e=>setForm({...form,phone:e.target.value})} placeholder="+91..."/></div>
              <div>
                <label className="label">Role</label>
                <select className="input-field" value={form.role} onChange={e=>setForm({...form,role:e.target.value})}>
                  <option value="staff">Staff</option>
                  <option value="admin">Admin</option>
                </select>
              </div>
              {modal!=='add' && (
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" checked={form.isActive!==false} onChange={e=>setForm({...form,isActive:e.target.checked})} className="accent-primary-500"/>
                  <span className="text-sm text-gray-300">Active account</span>
                </label>
              )}
            </div>
            <div className="flex gap-3 mt-5">
              <button onClick={handleSave} disabled={saving} className="btn-primary flex-1 justify-center">{saving?'Saving...':'Save'}</button>
              <button onClick={()=>setModal(null)} className="btn-secondary flex-1 justify-center">Cancel</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
