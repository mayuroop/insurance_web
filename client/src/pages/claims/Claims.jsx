import { useState, useEffect } from 'react';
import api from '../../services/api';
import { useAuth } from '../../store/AuthContext';
import { motion } from 'framer-motion';
import { FileText, Plus, Clock, CheckCircle, XCircle, AlertCircle, X, ChevronDown } from 'lucide-react';

const statusConfig = {
  submitted: { color: 'badge-info', icon: Clock }, under_review: { color: 'badge-warning', icon: AlertCircle },
  approved: { color: 'badge-success', icon: CheckCircle }, rejected: { color: 'badge-danger', icon: XCircle },
  settled: { color: 'badge-purple', icon: CheckCircle }
};

const Claims = () => {
  const { user } = useAuth();
  const [claims, setClaims] = useState([]);
  const [userPolicies, setUserPolicies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ userPolicyId: '', claimType: 'hospitalization', description: '', amount: '' });
  const [submitting, setSubmitting] = useState(false);
  const [reviewModal, setReviewModal] = useState(null);
  const [reviewForm, setReviewForm] = useState({ status: '', reviewNotes: '', approvedAmount: '' });

  useEffect(() => { fetchClaims(); if (user?.role === 'customer') fetchPolicies(); }, []);
  const fetchClaims = async () => { try { const { data } = await api.get('/claims'); setClaims(data.claims || []); } catch(e){} finally { setLoading(false); } };
  const fetchPolicies = async () => { try { const { data } = await api.get('/user-policies'); setUserPolicies(data.filter(p => p.status === 'active')); } catch(e){} };

  const submitClaim = async (e) => {
    e.preventDefault(); setSubmitting(true);
    try { await api.post('/claims', { ...form, amount: Number(form.amount) }); setShowForm(false); setForm({ userPolicyId: '', claimType: 'hospitalization', description: '', amount: '' }); fetchClaims(); } catch(e) { alert(e.response?.data?.message || 'Error'); }
    finally { setSubmitting(false); }
  };

  const updateStatus = async () => {
    try { await api.put(`/claims/${reviewModal._id}/status`, { ...reviewForm, approvedAmount: Number(reviewForm.approvedAmount) || undefined }); setReviewModal(null); fetchClaims(); } catch(e) { alert(e.response?.data?.message || 'Error'); }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div><h1 className="text-2xl font-bold dark:text-white">{user?.role === 'admin' ? 'All Claims' : 'My Claims'}</h1><p className="text-surface-500 text-sm mt-1">Track and manage insurance claims</p></div>
        {user?.role === 'customer' && <button onClick={() => setShowForm(true)} className="btn-primary text-sm"><Plus className="w-4 h-4" /> File Claim</button>}
      </div>

      {loading ? <div className="flex justify-center py-16"><div className="w-8 h-8 border-3 border-primary-200 border-t-primary-500 rounded-full animate-spin" /></div> : (
        <div className="space-y-4">
          {claims.length === 0 ? (
            <div className="text-center py-16 glass-card"><FileText className="w-12 h-12 mx-auto text-surface-300 mb-4" /><p className="text-lg font-semibold dark:text-white">No claims yet</p></div>
          ) : claims.map((claim, i) => {
            const cfg = statusConfig[claim.status] || statusConfig.submitted;
            return (
              <motion.div key={claim._id} className="glass-card p-6" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
                <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-3 mb-2"><p className="font-bold dark:text-white">{claim.claimNumber}</p><span className={cfg.color}>{claim.status?.replace('_',' ')}</span></div>
                    <p className="text-sm text-surface-500 line-clamp-2 mb-1">{claim.description}</p>
                    <p className="text-xs text-surface-400">Policy: {claim.userPolicyId?.policyId?.name || 'N/A'} • Filed: {new Date(claim.submittedAt).toLocaleDateString()}</p>
                    {user?.role === 'admin' && <p className="text-xs text-surface-400 mt-1">Customer: {claim.userId?.name} ({claim.userId?.email})</p>}
                  </div>
                  <div className="text-right flex-shrink-0">
                    <p className="text-xl font-bold gradient-text">₹{claim.amount?.toLocaleString()}</p>
                    {claim.approvedAmount && <p className="text-xs text-emerald-500">Approved: ₹{claim.approvedAmount.toLocaleString()}</p>}
                    {user?.role === 'admin' && ['submitted','under_review'].includes(claim.status) && (
                      <button onClick={() => { setReviewModal(claim); setReviewForm({ status: 'under_review', reviewNotes: '', approvedAmount: claim.amount }); }} className="btn-secondary text-xs mt-2 py-1.5 px-3">Review</button>
                    )}
                  </div>
                </div>
                {claim.timeline?.length > 0 && (
                  <div className="mt-4 pt-4 border-t border-surface-100 dark:border-surface-800">
                    <p className="text-xs font-semibold text-surface-500 mb-2">Timeline</p>
                    <div className="space-y-2">{claim.timeline.map((t, j) => <div key={j} className="flex items-center gap-2 text-xs"><span className="w-1.5 h-1.5 rounded-full bg-primary-500" /><span className="text-surface-500">{new Date(t.date).toLocaleDateString()}</span><span className="capitalize font-medium dark:text-surface-300">{t.status?.replace('_',' ')}</span><span className="text-surface-400">- {t.note}</span></div>)}</div>
                  </div>
                )}
              </motion.div>
            );
          })}
        </div>
      )}

      {/* File Claim Modal */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <motion.div className="bg-white dark:bg-surface-900 rounded-2xl p-8 max-w-md w-full shadow-2xl" initial={{ opacity:0, scale:0.95 }} animate={{ opacity:1, scale:1 }}>
            <div className="flex justify-between mb-6"><h2 className="text-xl font-bold dark:text-white">File a Claim</h2><button onClick={() => setShowForm(false)}><X className="w-5 h-5" /></button></div>
            <form onSubmit={submitClaim} className="space-y-4">
              <div><label className="block text-sm font-medium mb-1.5">Policy</label><select value={form.userPolicyId} onChange={e => setForm({...form, userPolicyId: e.target.value})} required className="input-field"><option value="">Select policy</option>{userPolicies.map(p => <option key={p._id} value={p._id}>{p.policyId?.name} ({p.policyNumber})</option>)}</select></div>
              <div><label className="block text-sm font-medium mb-1.5">Type</label><select value={form.claimType} onChange={e => setForm({...form, claimType: e.target.value})} className="input-field"><option value="hospitalization">Hospitalization</option><option value="accident">Accident</option><option value="theft">Theft</option><option value="damage">Damage</option><option value="other">Other</option></select></div>
              <div><label className="block text-sm font-medium mb-1.5">Amount (₹)</label><input type="number" required value={form.amount} onChange={e => setForm({...form, amount: e.target.value})} className="input-field" placeholder="50000" /></div>
              <div><label className="block text-sm font-medium mb-1.5">Description</label><textarea required value={form.description} onChange={e => setForm({...form, description: e.target.value})} className="input-field min-h-[80px]" placeholder="Describe your claim..." /></div>
              <button type="submit" disabled={submitting} className="btn-primary w-full">{submitting ? <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : 'Submit Claim'}</button>
            </form>
          </motion.div>
        </div>
      )}

      {/* Admin Review Modal */}
      {reviewModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <motion.div className="bg-white dark:bg-surface-900 rounded-2xl p-8 max-w-md w-full shadow-2xl" initial={{ opacity:0 }} animate={{ opacity:1 }}>
            <h2 className="text-xl font-bold dark:text-white mb-4">Review Claim {reviewModal.claimNumber}</h2>
            <div className="space-y-4 mb-6">
              <div><label className="block text-sm font-medium mb-1.5">Status</label><select value={reviewForm.status} onChange={e => setReviewForm({...reviewForm, status: e.target.value})} className="input-field"><option value="under_review">Under Review</option><option value="approved">Approve</option><option value="rejected">Reject</option><option value="settled">Settle</option></select></div>
              <div><label className="block text-sm font-medium mb-1.5">Approved Amount</label><input type="number" value={reviewForm.approvedAmount} onChange={e => setReviewForm({...reviewForm, approvedAmount: e.target.value})} className="input-field" /></div>
              <div><label className="block text-sm font-medium mb-1.5">Notes</label><textarea value={reviewForm.reviewNotes} onChange={e => setReviewForm({...reviewForm, reviewNotes: e.target.value})} className="input-field min-h-[60px]" /></div>
            </div>
            <div className="flex gap-3"><button onClick={() => setReviewModal(null)} className="btn-secondary flex-1">Cancel</button><button onClick={updateStatus} className="btn-primary flex-1">Update</button></div>
          </motion.div>
        </div>
      )}
    </div>
  );
};

export default Claims;
