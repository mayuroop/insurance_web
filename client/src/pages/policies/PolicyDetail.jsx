import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../../services/api';
import { motion } from 'framer-motion';
import { Shield, Heart, Car, Home, Plane, ArrowLeft, Star, CheckCircle, CreditCard, Calendar, Users, FileText, Zap } from 'lucide-react';

const icons = { Health: Heart, Life: Shield, Vehicle: Car, Property: Home, Travel: Plane };

const PolicyDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [policy, setPolicy] = useState(null);
  const [loading, setLoading] = useState(true);
  const [purchasing, setPurchasing] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [freq, setFreq] = useState('monthly');
  const [method, setMethod] = useState('card');

  useEffect(() => { api.get(`/policies/${id}`).then(r => setPolicy(r.data)).catch(console.error).finally(() => setLoading(false)); }, [id]);

  const buy = async () => {
    setPurchasing(true);
    try {
      await api.post('/user-policies/purchase', { policyId: policy._id, premiumAmount: policy.premium.baseAmount, premiumFrequency: freq, paymentMethod: method });
      navigate('/dashboard/policies');
    } catch (e) { alert(e.response?.data?.message || 'Failed'); }
    finally { setPurchasing(false); }
  };

  if (loading) return <div className="flex justify-center py-16"><div className="w-8 h-8 border-3 border-primary-200 border-t-primary-500 rounded-full animate-spin" /></div>;
  if (!policy) return <p className="text-center py-16 text-surface-500">Policy not found</p>;
  const Icon = icons[policy.category] || Shield;

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <button onClick={() => navigate(-1)} className="btn-ghost"><ArrowLeft className="w-4 h-4" /> Back</button>
      <motion.div className="glass-card p-8" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <div className="flex flex-col sm:flex-row gap-6 mb-8">
          <div className="w-16 h-16 rounded-2xl gradient-bg flex items-center justify-center"><Icon className="w-8 h-8 text-white" /></div>
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-1"><span className="badge-info">{policy.category}</span><Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" /><span className="text-sm">{policy.rating}</span></div>
            <h1 className="text-2xl font-bold dark:text-white mb-2">{policy.name}</h1>
            <p className="text-surface-500">{policy.description}</p>
          </div>
          <div className="text-right">
            <p className="text-sm text-surface-500">From</p>
            <p className="text-3xl font-bold gradient-text">₹{policy.premium?.baseAmount?.toLocaleString()}</p>
            <p className="text-xs text-surface-500">/{policy.premium?.frequency}</p>
          </div>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
          {[{ i: CreditCard, v: `₹${(policy.coverage/100000).toFixed(0)}L`, l: 'Coverage', c: 'text-primary-500' },
            { i: Calendar, v: `${policy.duration}mo`, l: 'Duration', c: 'text-emerald-500' },
            { i: Users, v: `${policy.minAge}-${policy.maxAge}yr`, l: 'Age', c: 'text-amber-500' },
            { i: FileText, v: policy.provider, l: 'Provider', c: 'text-purple-500' }
          ].map((d,j) => <div key={j} className="p-4 rounded-xl bg-surface-50 dark:bg-surface-800/50 text-center"><d.i className={`w-5 h-5 mx-auto mb-1 ${d.c}`} /><p className="text-sm font-semibold dark:text-white">{d.v}</p><p className="text-xs text-surface-500">{d.l}</p></div>)}
        </div>
        <h3 className="text-lg font-bold dark:text-white mb-4">What's Covered</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-8">
          {(policy.features||[]).map((f,i) => <div key={i} className="flex items-center gap-3 p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/20"><CheckCircle className="w-5 h-5 text-emerald-500" /><span className="text-sm">{f}</span></div>)}
        </div>
        <button onClick={() => setShowModal(true)} className="btn-primary text-base py-4 px-10"><Zap className="w-5 h-5" /> Buy This Policy</button>
      </motion.div>
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <motion.div className="bg-white dark:bg-surface-900 rounded-2xl p-8 max-w-md w-full shadow-2xl" initial={{ opacity:0,scale:0.95 }} animate={{ opacity:1,scale:1 }}>
            <h2 className="text-xl font-bold dark:text-white mb-6">Complete Purchase</h2>
            <div className="space-y-4 mb-6">
              <div><label className="block text-sm font-medium mb-2">Frequency</label><div className="grid grid-cols-3 gap-2">{['monthly','quarterly','yearly'].map(f=><button key={f} onClick={()=>setFreq(f)} className={`py-2 text-xs capitalize rounded-xl border ${freq===f?'border-primary-500 bg-primary-50 text-primary-600':'border-surface-200 dark:border-surface-700'}`}>{f}</button>)}</div></div>
              <div><label className="block text-sm font-medium mb-2">Payment</label><div className="grid grid-cols-2 gap-2">{[{id:'card',l:'💳 Card'},{id:'upi',l:'📱 UPI'}].map(m=><button key={m.id} onClick={()=>setMethod(m.id)} className={`py-2.5 text-sm rounded-xl border ${method===m.id?'border-primary-500 bg-primary-50 text-primary-600':'border-surface-200 dark:border-surface-700'}`}>{m.l}</button>)}</div></div>
            </div>
            <div className="p-4 rounded-xl bg-surface-50 dark:bg-surface-800 mb-6">
              <div className="flex justify-between text-sm"><span className="text-surface-500">Total</span><span className="font-bold gradient-text text-lg">₹{Math.round(policy.premium?.baseAmount*1.18).toLocaleString()}</span></div>
            </div>
            <div className="flex gap-3">
              <button onClick={()=>setShowModal(false)} className="btn-secondary flex-1">Cancel</button>
              <button onClick={buy} disabled={purchasing} className="btn-primary flex-1">{purchasing?<div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"/>:'Pay Now'}</button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
};

export default PolicyDetail;
