import { useState, useEffect } from 'react';
import api from '../../services/api';
import { motion } from 'framer-motion';
import { AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell, ResponsiveContainer, XAxis, YAxis, Tooltip, CartesianGrid, LineChart, Line } from 'recharts';
import { BarChart3, TrendingUp, Users, DollarSign } from 'lucide-react';

const COLORS = ['#6366F1', '#8B5CF6', '#EC4899', '#F59E0B', '#10B981'];

const Analytics = () => {
  const [revenue, setRevenue] = useState(null);
  const [agents, setAgents] = useState([]);
  const [growth, setGrowth] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => { fetchAll(); }, []);
  const fetchAll = async () => {
    try {
      const [rev, ag, gr] = await Promise.all([
        api.get('/analytics/revenue').catch(() => ({ data: { revenue: [], byCategory: [] } })),
        api.get('/analytics/agents').catch(() => ({ data: [] })),
        api.get('/analytics/growth').catch(() => ({ data: { userGrowth: [], policyGrowth: [] } }))
      ]);
      setRevenue(rev.data); setAgents(ag.data); setGrowth(gr.data);
    } catch(e){} finally { setLoading(false); }
  };

  if (loading) return <div className="flex justify-center py-16"><div className="w-8 h-8 border-3 border-primary-200 border-t-primary-500 rounded-full animate-spin" /></div>;

  return (
    <div className="space-y-6">
      <div><h1 className="text-2xl font-bold dark:text-white">Analytics & Reports</h1><p className="text-surface-500 text-sm mt-1">Detailed business intelligence</p></div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Revenue Over Time */}
        <motion.div className="glass-card p-6" initial={{ opacity:0 }} animate={{ opacity:1 }}>
          <h3 className="text-base font-semibold dark:text-white mb-4 flex items-center gap-2"><TrendingUp className="w-5 h-5 text-primary-500" /> Revenue Trend</h3>
          <ResponsiveContainer width="100%" height={260}>
            <AreaChart data={revenue?.revenue||[]}>
              <defs><linearGradient id="cRev" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#6366F1" stopOpacity={0.3}/><stop offset="95%" stopColor="#6366F1" stopOpacity={0}/></linearGradient></defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
              <XAxis dataKey="_id" tick={{ fontSize: 10 }} stroke="#94A3B8" />
              <YAxis tick={{ fontSize: 11 }} stroke="#94A3B8" />
              <Tooltip contentStyle={{ borderRadius: 12, border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }} />
              <Area type="monotone" dataKey="total" stroke="#6366F1" strokeWidth={2} fill="url(#cRev)" />
            </AreaChart>
          </ResponsiveContainer>
        </motion.div>

        {/* Revenue by Category */}
        <motion.div className="glass-card p-6" initial={{ opacity:0 }} animate={{ opacity:1 }} transition={{ delay:0.1 }}>
          <h3 className="text-base font-semibold dark:text-white mb-4 flex items-center gap-2"><DollarSign className="w-5 h-5 text-emerald-500" /> Revenue by Category</h3>
          {(revenue?.byCategory||[]).length > 0 ? (
            <>
              <ResponsiveContainer width="100%" height={180}>
                <PieChart><Pie data={revenue.byCategory} cx="50%" cy="50%" innerRadius={40} outerRadius={65} dataKey="total" nameKey="_id" paddingAngle={3}>{(revenue.byCategory).map((_,i) => <Cell key={i} fill={COLORS[i%COLORS.length]} />)}</Pie><Tooltip /></PieChart>
              </ResponsiveContainer>
              <div className="space-y-2 mt-2">{revenue.byCategory.map((c,i) => <div key={i} className="flex items-center justify-between text-xs"><span className="flex items-center gap-2"><span className="w-2.5 h-2.5 rounded-full" style={{backgroundColor:COLORS[i%COLORS.length]}} />{c._id||'Other'}</span><span className="font-semibold">₹{(c.total||0).toLocaleString()}</span></div>)}</div>
            </>
          ) : <p className="text-sm text-center text-surface-500 py-10">No revenue data yet</p>}
        </motion.div>

        {/* User Growth */}
        <motion.div className="glass-card p-6" initial={{ opacity:0 }} animate={{ opacity:1 }} transition={{ delay:0.2 }}>
          <h3 className="text-base font-semibold dark:text-white mb-4 flex items-center gap-2"><Users className="w-5 h-5 text-amber-500" /> User Growth</h3>
          <ResponsiveContainer width="100%" height={250}>
            <LineChart data={growth?.userGrowth||[]}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
              <XAxis dataKey="_id" tick={{ fontSize: 11 }} stroke="#94A3B8" />
              <YAxis tick={{ fontSize: 11 }} stroke="#94A3B8" />
              <Tooltip />
              <Line type="monotone" dataKey="count" stroke="#F59E0B" strokeWidth={2.5} dot={{ fill: '#F59E0B', r: 4 }} />
            </LineChart>
          </ResponsiveContainer>
        </motion.div>

        {/* Agent Performance */}
        <motion.div className="glass-card p-6" initial={{ opacity:0 }} animate={{ opacity:1 }} transition={{ delay:0.3 }}>
          <h3 className="text-base font-semibold dark:text-white mb-4 flex items-center gap-2"><BarChart3 className="w-5 h-5 text-purple-500" /> Agent Performance</h3>
          {agents.length > 0 ? (
            <div className="space-y-4">
              {agents.map((a, i) => (
                <div key={i} className="flex items-center gap-4 p-3 rounded-xl bg-surface-50 dark:bg-surface-800/50">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary-400 to-accent-500 flex items-center justify-center text-white font-bold text-sm">{a.agent?.name?.charAt(0)}</div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold dark:text-white">{a.agent?.name}</p>
                    <div className="flex gap-4 text-xs text-surface-500 mt-0.5">
                      <span>{a.totalSales} sales</span>
                      <span>{a.conversionRate}% conv.</span>
                      <span>₹{(a.commission||0).toLocaleString()} comm.</span>
                    </div>
                  </div>
                  <span className="text-sm font-bold gradient-text">#{i + 1}</span>
                </div>
              ))}
            </div>
          ) : <p className="text-sm text-center text-surface-500 py-10">No agent data</p>}
        </motion.div>
      </div>
    </div>
  );
};

export default Analytics;
