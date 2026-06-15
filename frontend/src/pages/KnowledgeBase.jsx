import { useState, useEffect } from 'react'
import { apiKnowledgeBase } from '../api/index'
import Badge from '../components/ui/Badge'
import toast from 'react-hot-toast'
import { HiOutlinePlus, HiOutlinePencil, HiOutlineTrash, HiOutlineSearch, HiOutlineBookOpen, HiOutlineLightningBolt } from 'react-icons/hi'

const CATEGORIES = ['all','product','service','pricing','faq','company','policy','other']
const CAT_COLORS = { product:'info', service:'success', pricing:'warning', faq:'purple', company:'neutral', policy:'danger', other:'neutral' }
const CAT_EMOJIS = { product:'📦', service:'🛠️', pricing:'💰', faq:'❓', company:'🏢', policy:'📋', other:'📄' }

const emptyForm = { title:'', content:'', category:'faq', keywords:'', isActive:true }

export default function KnowledgeBase() {
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('all')
  const [modal, setModal] = useState(null)
  const [form, setForm] = useState(emptyForm)
  const [saving, setSaving] = useState(false)
  const [aiInput, setAiInput] = useState('')

  const load = async () => {
    setLoading(true)
    try {
      const params = {}
      if (search) params.search = search
      if (category !== 'all') params.category = category
      const res = await apiKnowledgeBase.getItems(params)
      setItems(res.data.data || [])
    } catch { toast.error('Failed to load knowledge base') }
    finally { setLoading(false) }
  }

  useEffect(() => { load() }, [search, category])

  const openAdd = () => { setForm(emptyForm); setModal('add') }
  const openEdit = (item) => {
    setForm({ ...item, keywords: item.keywords?.join(', ') || '' })
    setModal(item)
  }

  const handleSave = async () => {
    if (!form.title || !form.content) return toast.error('Title and content required')
    setSaving(true)
    try {
      const payload = { ...form, keywords: form.keywords ? form.keywords.split(',').map(k=>k.trim()).filter(Boolean) : [] }
      if (modal === 'add') { await apiKnowledgeBase.createItem(payload); toast.success('Entry added!') }
      else { await apiKnowledgeBase.updateItem(modal._id, payload); toast.success('Entry updated!') }
      setModal(null); load()
    } catch (e) { toast.error(e.response?.data?.message || 'Failed to save') }
    finally { setSaving(false) }
  }

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this knowledge base entry?')) return
    try { await apiKnowledgeBase.deleteItem(id); toast.success('Entry deleted'); load() }
    catch { toast.error('Failed to delete') }
  }

  const handleAiGenerate = () => {
    if (!aiInput.trim()) return toast.error('Enter a topic')
    const generated = {
      title: `About ${aiInput}`,
      content: `Here is comprehensive information about ${aiInput}:\n\nThis is AI-generated placeholder content. To activate AI content generation, add your OpenAI API key in the backend .env file and implement the generateKBContent function in src/services/aiService.js.\n\nKey points about ${aiInput}:\n• Point 1: Detailed information here\n• Point 2: More relevant details\n• Point 3: Important considerations\n\nFor customer inquiries about ${aiInput}, always refer to the latest pricing and availability.`,
      category: 'faq',
      keywords: aiInput.split(' ').filter(w => w.length > 3),
    }
    setForm({ ...generated, keywords: generated.keywords.join(', '), isActive: true })
    setModal('add')
    setAiInput('')
    toast.success('AI content generated! Review and save.')
  }

  const countByCategory = (cat) => cat === 'all' ? items.length : items.filter(i => i.category === cat).length

  return (
    <div className="space-y-5 animate-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="page-title">AI Knowledge Base</h1>
          <p className="text-gray-400 text-sm mt-1">Train your AI with business information — {items.length} entries</p>
        </div>
        <button onClick={openAdd} className="btn-primary">
          <HiOutlinePlus className="w-4 h-4" /> Add Entry
        </button>
      </div>

      {/* AI Quick Add */}
      <div className="glass-card p-4">
        <div className="flex items-center gap-2 mb-3">
          <HiOutlineLightningBolt className="w-4 h-4 text-yellow-400" />
          <span className="text-white text-sm font-medium">AI Content Generator</span>
          <span className="text-xs text-gray-500">(Requires OpenAI API key)</span>
        </div>
        <div className="flex gap-3">
          <input
            className="input-field flex-1"
            placeholder='e.g. "return policy", "product features", "payment methods"'
            value={aiInput}
            onChange={e => setAiInput(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleAiGenerate()}
          />
          <button onClick={handleAiGenerate} className="btn-primary whitespace-nowrap">
            ✨ Generate
          </button>
        </div>
      </div>

      {/* Category Tabs */}
      <div className="flex flex-wrap gap-2">
        {CATEGORIES.map(cat => (
          <button
            key={cat}
            onClick={() => setCategory(cat)}
            className={`px-3 py-1.5 rounded-lg text-sm border transition-all flex items-center gap-1.5 ${category===cat ? 'bg-primary-600 text-white border-primary-600' : 'text-gray-400 border-white/10 hover:border-white/20 hover:text-white'}`}
          >
            {cat !== 'all' && <span>{CAT_EMOJIS[cat]}</span>}
            <span className="capitalize">{cat}</span>
            <span className="text-xs opacity-60">({countByCategory(cat)})</span>
          </button>
        ))}
      </div>

      {/* Search */}
      <div className="relative">
        <HiOutlineSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 w-4 h-4" />
        <input className="input-field pl-9" placeholder="Search knowledge base..." value={search} onChange={e => setSearch(e.target.value)} />
      </div>

      {/* Grid */}
      {loading ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array(6).fill(0).map((_,i) => <div key={i} className="glass-card h-48 animate-pulse"/>)}
        </div>
      ) : items.length === 0 ? (
        <div className="glass-card p-16 text-center text-gray-500">
          <HiOutlineBookOpen className="w-12 h-12 mx-auto mb-3 opacity-30" />
          <p>No entries found</p>
          <button onClick={openAdd} className="text-primary-400 hover:text-primary-300 text-sm mt-1">Add your first entry →</button>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {items.map(item => (
            <div key={item._id} className={`glass-card p-5 hover:border-white/20 transition-all ${!item.isActive ? 'opacity-50' : ''}`}>
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-2">
                  <span className="text-xl">{CAT_EMOJIS[item.category] || '📄'}</span>
                  <Badge variant={CAT_COLORS[item.category] || 'neutral'}>{item.category}</Badge>
                </div>
                {!item.isActive && <Badge variant="neutral">Inactive</Badge>}
              </div>
              <h3 className="text-white font-semibold mb-2 line-clamp-2">{item.title}</h3>
              <p className="text-gray-400 text-sm line-clamp-3 mb-3">{item.content}</p>
              {item.keywords?.length > 0 && (
                <div className="flex flex-wrap gap-1 mb-3">
                  {item.keywords.slice(0,4).map(k => (
                    <span key={k} className="text-xs bg-white/5 border border-white/10 px-2 py-0.5 rounded-full text-gray-400">{k}</span>
                  ))}
                </div>
              )}
              <div className="flex items-center justify-between pt-3 border-t border-white/10">
                <span className="text-gray-600 text-xs">Used {item.usageCount || 0} times</span>
                <div className="flex gap-1">
                  <button onClick={() => openEdit(item)} className="p-1.5 rounded-lg text-gray-400 hover:text-white hover:bg-white/10 transition-colors"><HiOutlinePencil className="w-4 h-4"/></button>
                  <button onClick={() => handleDelete(item._id)} className="p-1.5 rounded-lg text-gray-400 hover:text-red-400 hover:bg-red-500/10 transition-colors"><HiOutlineTrash className="w-4 h-4"/></button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal */}
      {modal !== null && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
          <div className="glass-card p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <h2 className="section-title mb-5">{modal === 'add' ? 'Add Knowledge Base Entry' : 'Edit Entry'}</h2>
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="label">Category</label>
                  <select className="input-field" value={form.category} onChange={e=>setForm({...form,category:e.target.value})}>
                    {CATEGORIES.filter(c=>c!=='all').map(c=><option key={c} value={c}>{CAT_EMOJIS[c]} {c}</option>)}
                  </select>
                </div>
                <div className="flex items-end gap-2 pb-0.5">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input type="checkbox" checked={form.isActive} onChange={e=>setForm({...form,isActive:e.target.checked})} className="accent-primary-500 w-4 h-4"/>
                    <span className="text-sm text-gray-300">Active (AI uses this entry)</span>
                  </label>
                </div>
              </div>
              <div><label className="label">Title *</label><input className="input-field" value={form.title} onChange={e=>setForm({...form,title:e.target.value})} placeholder="Entry title"/></div>
              <div><label className="label">Content *</label><textarea className="input-field" rows={8} value={form.content} onChange={e=>setForm({...form,content:e.target.value})} placeholder="Detailed information that AI will use to answer customer questions..."/></div>
              <div><label className="label">Keywords (comma separated)</label><input className="input-field" value={form.keywords} onChange={e=>setForm({...form,keywords:e.target.value})} placeholder="pricing, plans, cost, monthly"/></div>
            </div>
            <div className="flex gap-3 mt-5">
              <button onClick={handleSave} disabled={saving} className="btn-primary flex-1 justify-center">{saving ? 'Saving...' : 'Save Entry'}</button>
              <button onClick={() => setModal(null)} className="btn-secondary flex-1 justify-center">Cancel</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
