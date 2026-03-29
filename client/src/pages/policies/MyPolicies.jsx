import { useState, useEffect } from 'react';
import api from '../../services/api';
import { useAuth } from '../../store/AuthContext';
import { motion } from 'framer-motion';
import { Shield } from 'lucide-react';

const MyPolicies = () => {
  const { user } = useAuth();
  const [policies, setPolicies] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => { fetchPolicies(); }, []);
  const fetchPolicies = async () => {
    try { const { data } = await api.get('/user-policies'); setPolicies(data); } catch(e){} finally { setLoading(false); }
  };

  const statusColors = { active: 'badge-success', expired: 'badge-danger', cancelled: 'badge-warning', pending: 'badge-info' };

  if (loading) return <div className="flex justify-center py-16"><div className="w-8 h-8 border-3 border-primary-200 border-t-primary-500 rounded-full animate-spin" /></div>;

  return (
    <div className="space-y-6">
      <div><h1 className="text-2xl font-bold dark:text-white">{user?.role === 'agent' ? 'Client Policies' : 'My Policies'}</h1><p className="text-surface-500 text-sm mt-1">Your active insurance policies</p></div>
      {policies.length === 0 ? (
        <div className="text-center py-16 glass-card"><Shield className="w-12 h-12 mx-auto text-surface-300 mb-4" /><p className="font-semibold dark:text-white">No policies yet</p></div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {policies.map((up, i) => (
            <motion.div key={up._id} className="glass-card-hover p-6" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
              <div className="flex items-start justify-between mb-3">
                <div><p className="font-bold dark:text-white">{up.policyId?.name || 'Policy'}</p><p className="text-xs text-surface-500">{up.policyNumber}</p></div>
                <span className={statusColors[up.status]}>{up.status}</span>
              </div>
              {user?.role === 'agent' && up.userId && (
                <div className="flex items-center gap-3 mb-3 p-2.5 rounded-xl bg-primary-50 dark:bg-primary-950/30 border border-primary-100 dark:border-primary-900/50">
                  <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary-400 to-accent-500 flex items-center justify-center text-white text-xs font-bold flex-shrink-0">{up.userId.name?.charAt(0)}</div>
                  <div className="min-w-0"><p className="text-sm font-semibold dark:text-white truncate">{up.userId.name}</p><p className="text-xs text-surface-500 truncate">{up.userId.email}{up.userId.phone ? ` • ${up.userId.phone}` : ''}</p></div>
                </div>
              )}
              {user?.role === 'customer' && up.agentId && (
                <div className="flex items-center gap-2 mb-3 text-xs text-surface-500">
                  <span className="w-5 h-5 rounded-full bg-accent-100 dark:bg-accent-950/50 flex items-center justify-center text-accent-600 dark:text-accent-400 text-[10px] font-bold">{up.agentId.name?.charAt(0)}</span>
                  Agent: <span className="font-medium text-surface-700 dark:text-surface-300">{up.agentId.name}</span> ({up.agentId.email})
                </div>
              )}
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div><p className="text-surface-400 text-xs">Premium</p><p className="font-semibold dark:text-white">₹{up.premiumAmount?.toLocaleString()}/{up.premiumFrequency === 'monthly' ? 'mo' : 'yr'}</p></div>
                <div><p className="text-surface-400 text-xs">Coverage</p><p className="font-semibold dark:text-white">₹{((up.coverageAmount||0)/100000).toFixed(0)}L</p></div>
                <div><p className="text-surface-400 text-xs">Start Date</p><p className="font-medium text-xs">{new Date(up.startDate).toLocaleDateString()}</p></div>
                <div><p className="text-surface-400 text-xs">Next Premium</p><p className="font-medium text-xs">{up.nextPremiumDate ? new Date(up.nextPremiumDate).toLocaleDateString() : 'N/A'}</p></div>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
};

export default MyPolicies;
