import { useState, useEffect } from 'react';
import api from '../../services/api';
import { motion } from 'framer-motion';
import { UserPlus, Search, Phone, Mail, Calendar, Plus, X, Edit2, Trash2 } from 'lucide-react';

const statusColors = { new: 'badge-info', contacted: 'badge-warning', interested: 'badge-success', negotiation: 'badge-purple', converted: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-400', lost: 'badge-danger' };

const Leads = () => {
  const [leads, setLeads] = useState([]);
  const [stats, setStats] = useState({});
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editLead, setEditLead] = useState(null);
  const [filter, setFilter] = useState('');
  const [search, setSearch] = useState('');
  const [form, setForm] = useState({ name: '', email: '', phone: '', source: 'other', status: 'new', priority: 'medium', policyInterest: '', estimatedValue: '', followUpDate: '' });

  useEffect(() => { fetchLeads(); }, [filter]);
  const fetchLeads = async () => { try { const params = new URLSearchParams(); if (filter) params.set('status', filter); if (search) params.set('search', search); const { data } = await api.get(`/leads?${params}`); setLeads(data.leads||[]); setStats(data.stats||{}); } catch(e){} finally { setLoading(false); } };

  const saveLead = async (e) => {
    e.preventDefault();
    try {
      if (editLead) { await api.put(`/leads/${editLead._id}`, form); }
      else { await api.post('/leads', form); }
      setShowForm(false); setEditLead(null); setForm({ name:'', email:'', phone:'', source:'other', status:'new', priority:'medium', policyInterest:'', estimatedValue:'', followUpDate:'' }); fetchLeads();
    } catch(e) { alert(e.response?.data?.message || 'Error'); }
  };

  const deleteLead = async (id) => { if (!confirm('Delete this lead?')) return; try { await api.delete(`/leads/${id}`); fetchLeads(); } catch(e){} };

  const openEdit = (lead) => { setEditLead(lead); setForm({ name: lead.name, email: lead.email||'', phone: lead.phone, source: lead.source, status: lead.status, priority: lead.priority, policyInterest: lead.policyInterest||'', estimatedValue: lead.estimatedValue||'', followUpDate: lead.followUpDate ? new Date(lead.followUpDate).toISOString().split('T')[0] : '' }); setShowForm(true); };

  const statuses = ['', 'new', 'contacted', 'interested', 'negotiation', 'converted', 'lost'];
  const total = Object.values(stats).reduce((a, b) => a + b, 0);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div><h1 className="text-2xl font-bold dark:text-white">Leads & CRM</h1><p className="text-surface-500 text-sm mt-1">Manage your sales pipeline</p></div>
        <button onClick={() => { setEditLead(null); setForm({ name:'', email:'', phone:'', source:'other', status:'new', priority:'medium', policyInterest:'', estimatedValue:'', followUpDate:'' }); setShowForm(true); }} className="btn-primary text-sm"><Plus className="w-4 h-4" /> Add Lead</button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-3">
        {[{ l: 'Total', v: total, c: 'from-primary-500 to-indigo-600' }, { l: 'New', v: stats.new||0, c: 'from-blue-400 to-blue-600' }, { l: 'Interested', v: stats.interested||0, c: 'from-emerald-400 to-emerald-600' }, { l: 'Negotiation', v: stats.negotiation||0, c: 'from-purple-400 to-purple-600' }, { l: 'Converted', v: stats.converted||0, c: 'from-green-400 to-green-600' }, { l: 'Lost', v: stats.lost||0, c: 'from-red-400 to-red-600' }].map(s => (
          <div key={s.l} className="glass-card p-4 text-center">
            <p className="text-2xl font-bold dark:text-white">{s.v}</p>
            <p className="text-xs text-surface-500">{s.l}</p>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1 max-w-sm"><Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-surface-400" /><input type="text" placeholder="Search leads..." value={search} onChange={(e) => { setSearch(e.target.value); }} onKeyDown={(e) => e.key === 'Enter' && fetchLeads()} className="input-field pl-10" /></div>
        <div className="flex flex-wrap gap-2">{statuses.map(s => <button key={s} onClick={() => setFilter(s)} className={`px-3 py-1.5 text-xs font-medium rounded-lg capitalize transition-all ${filter === s ? 'gradient-bg text-white' : 'bg-white dark:bg-surface-800 border border-surface-200 dark:border-surface-700'}`}>{s || 'All'}</button>)}</div>
      </div>

      {/* Leads List */}
      {loading ? <div className="flex justify-center py-16"><div className="w-8 h-8 border-3 border-primary-200 border-t-primary-500 rounded-full animate-spin" /></div> : (
        <div className="space-y-3">
          {leads.length === 0 ? <div className="text-center py-16 glass-card"><UserPlus className="w-12 h-12 mx-auto text-surface-300 mb-4" /><p className="font-semibold dark:text-white">No leads found</p></div> : leads.map((lead, i) => (
            <motion.div key={lead._id} className="glass-card p-5 flex flex-col sm:flex-row sm:items-center gap-4" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.03 }}>
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary-400 to-accent-500 flex items-center justify-center text-white font-bold text-sm flex-shrink-0">{lead.name?.charAt(0)}</div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap"><p className="font-semibold dark:text-white">{lead.name}</p><span className={`badge ${statusColors[lead.status]}`}>{lead.status}</span><span className={`text-[10px] font-semibold px-1.5 py-0.5 rounded ${lead.priority === 'high' ? 'bg-red-100 text-red-600' : lead.priority === 'medium' ? 'bg-amber-100 text-amber-600' : 'bg-surface-100 text-surface-500'}`}>{lead.priority}</span></div>
                <div className="flex flex-wrap gap-4 mt-1 text-xs text-surface-500">
                  {lead.phone && <span className="flex items-center gap-1"><Phone className="w-3 h-3" />{lead.phone}</span>}
                  {lead.email && <span className="flex items-center gap-1"><Mail className="w-3 h-3" />{lead.email}</span>}
                  {lead.followUpDate && <span className="flex items-center gap-1"><Calendar className="w-3 h-3" />{new Date(lead.followUpDate).toLocaleDateString()}</span>}
                </div>
                {lead.policyInterest && <p className="text-xs text-primary-500 mt-1">{lead.policyInterest}</p>}
              </div>
              <div className="flex items-center gap-2">
                {lead.estimatedValue > 0 && <span className="text-sm font-bold gradient-text">₹{lead.estimatedValue.toLocaleString()}</span>}
                <button onClick={() => openEdit(lead)} className="p-2 rounded-lg hover:bg-surface-100 dark:hover:bg-surface-800"><Edit2 className="w-4 h-4 text-surface-500" /></button>
                <button onClick={() => deleteLead(lead._id)} className="p-2 rounded-lg hover:bg-red-50 dark:hover:bg-red-950/30"><Trash2 className="w-4 h-4 text-red-500" /></button>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {/* Form Modal */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <motion.div className="bg-white dark:bg-surface-900 rounded-2xl p-8 max-w-md w-full shadow-2xl max-h-[90vh] overflow-y-auto" initial={{ opacity:0, scale:0.95 }} animate={{ opacity:1, scale:1 }}>
            <div className="flex justify-between mb-6"><h2 className="text-xl font-bold dark:text-white">{editLead ? 'Edit Lead' : 'Add Lead'}</h2><button onClick={() => { setShowForm(false); setEditLead(null); }}><X className="w-5 h-5" /></button></div>
            <form onSubmit={saveLead} className="space-y-4">
              <div><label className="block text-sm font-medium mb-1.5">Name *</label><input required value={form.name} onChange={e => setForm({...form, name: e.target.value})} className="input-field" /></div>
              <div className="grid grid-cols-2 gap-3"><div><label className="block text-sm font-medium mb-1.5">Email</label><input type="email" value={form.email} onChange={e => setForm({...form, email: e.target.value})} className="input-field" /></div><div><label className="block text-sm font-medium mb-1.5">Phone *</label><input required value={form.phone} onChange={e => setForm({...form, phone: e.target.value})} className="input-field" /></div></div>
              <div className="grid grid-cols-2 gap-3"><div><label className="block text-sm font-medium mb-1.5">Source</label><select value={form.source} onChange={e => setForm({...form, source: e.target.value})} className="input-field"><option value="referral">Referral</option><option value="website">Website</option><option value="cold_call">Cold Call</option><option value="social_media">Social Media</option><option value="walk_in">Walk-in</option><option value="other">Other</option></select></div><div><label className="block text-sm font-medium mb-1.5">Priority</label><select value={form.priority} onChange={e => setForm({...form, priority: e.target.value})} className="input-field"><option value="low">Low</option><option value="medium">Medium</option><option value="high">High</option></select></div></div>
              {editLead && <div><label className="block text-sm font-medium mb-1.5">Status</label><select value={form.status} onChange={e => setForm({...form, status: e.target.value})} className="input-field"><option value="new">New</option><option value="contacted">Contacted</option><option value="interested">Interested</option><option value="negotiation">Negotiation</option><option value="converted">Converted</option><option value="lost">Lost</option></select></div>}
              <div><label className="block text-sm font-medium mb-1.5">Policy Interest</label><input value={form.policyInterest} onChange={e => setForm({...form, policyInterest: e.target.value})} className="input-field" placeholder="Health Insurance" /></div>
              <div className="grid grid-cols-2 gap-3"><div><label className="block text-sm font-medium mb-1.5">Est. Value (₹)</label><input type="number" value={form.estimatedValue} onChange={e => setForm({...form, estimatedValue: e.target.value})} className="input-field" /></div><div><label className="block text-sm font-medium mb-1.5">Follow-up</label><input type="date" value={form.followUpDate} onChange={e => setForm({...form, followUpDate: e.target.value})} className="input-field" /></div></div>
              <button type="submit" className="btn-primary w-full">{editLead ? 'Update Lead' : 'Add Lead'}</button>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  );
};

export default Leads;
