import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../store/AuthContext';
import api from '../../services/api';
import { motion } from 'framer-motion';
import { AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell, ResponsiveContainer, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import {
  Shield, FileText, CreditCard, TrendingUp, AlertCircle, Users,
  CheckCircle, Clock, ArrowUpRight, ArrowRight, Heart, Car, Home,
  BarChart3, UserPlus, DollarSign, Activity, Star
} from 'lucide-react';

const COLORS = ['#6366F1', '#8B5CF6', '#EC4899', '#F59E0B', '#10B981', '#3B82F6'];

const StatCard = ({ icon: Icon, title, value, subtitle, color, trend }) => (
  <motion.div
    className="glass-card p-6 space-y-3"
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.4 }}
  >
    <div className="flex items-center justify-between">
      <div className={`w-11 h-11 rounded-xl bg-gradient-to-br ${color} flex items-center justify-center`}>
        <Icon className="w-5 h-5 text-white" />
      </div>
      {trend && (
        <span className="flex items-center gap-1 text-xs font-medium text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/30 px-2 py-1 rounded-lg">
          <ArrowUpRight className="w-3 h-3" /> {trend}
        </span>
      )}
    </div>
    <div>
      <p className="text-2xl font-bold dark:text-white">{value}</p>
      <p className="text-sm text-surface-500 mt-0.5">{title}</p>
    </div>
    {subtitle && <p className="text-xs text-surface-400">{subtitle}</p>}
  </motion.div>
);

const Dashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboard();
  }, []);

  const fetchDashboard = async () => {
    try {
      const { data } = await api.get('/analytics/dashboard');
      setStats(data);
    } catch (err) {
      console.error('Dashboard error:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-3 border-primary-200 border-t-primary-500 rounded-full animate-spin" />
      </div>
    );
  }

  if (user?.role === 'admin') return <AdminDashboard stats={stats} />;
  if (user?.role === 'agent') return <AgentDashboard stats={stats} />;
  return <CustomerDashboard stats={stats} />;
};

// ============ CUSTOMER DASHBOARD ============
const CustomerDashboard = ({ stats }) => {
  const categoryIcons = { Health: Heart, Life: Shield, Vehicle: Car, Property: Home };

  const mockChartData = [
    { month: 'Oct', amount: 2300 }, { month: 'Nov', amount: 2300 },
    { month: 'Dec', amount: 2300 }, { month: 'Jan', amount: 2300 },
    { month: 'Feb', amount: 2300 }, { month: 'Mar', amount: 2300 },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold dark:text-white">My Dashboard</h1>
        <p className="text-surface-500 text-sm mt-1">Overview of your insurance portfolio</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={Shield} title="Active Policies" value={stats?.activePoliciesCount || 0} color="from-primary-500 to-indigo-600" trend="+2" />
        <StatCard icon={CreditCard} title="Monthly Premium" value={`₹${(stats?.totalPremiumDue || 0).toLocaleString()}`} color="from-emerald-500 to-green-600" />
        <StatCard icon={FileText} title="Claims Filed" value={stats?.recentClaims?.length || 0} color="from-amber-500 to-orange-600" />
        <StatCard icon={TrendingUp} title="Total Coverage" value={`₹${((stats?.totalCoverage || 0) / 100000).toFixed(1)}L`} color="from-purple-500 to-violet-600" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Premium Chart */}
        <motion.div className="lg:col-span-2 glass-card p-6" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }}>
          <h3 className="text-base font-semibold dark:text-white mb-4">Premium History</h3>
          <ResponsiveContainer width="100%" height={250}>
            <AreaChart data={mockChartData}>
              <defs>
                <linearGradient id="colorAmt" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#6366F1" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#6366F1" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
              <XAxis dataKey="month" tick={{ fontSize: 12 }} stroke="#94A3B8" />
              <YAxis tick={{ fontSize: 12 }} stroke="#94A3B8" />
              <Tooltip contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }} />
              <Area type="monotone" dataKey="amount" stroke="#6366F1" strokeWidth={2} fill="url(#colorAmt)" />
            </AreaChart>
          </ResponsiveContainer>
        </motion.div>

        {/* Active Policies List */}
        <motion.div className="glass-card p-6" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }}>
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-base font-semibold dark:text-white">My Policies</h3>
            <Link to="/dashboard/policies" className="text-xs text-primary-500 font-medium hover:text-primary-600">View all</Link>
          </div>
          <div className="space-y-3">
            {(stats?.activePolicies || []).slice(0, 4).map((up) => {
              const Icon = categoryIcons[up.policyId?.category] || Shield;
              return (
                <div key={up._id} className="flex items-center gap-3 p-3 rounded-xl bg-surface-50 dark:bg-surface-800/50">
                  <div className="w-10 h-10 rounded-xl bg-primary-50 dark:bg-primary-950/50 flex items-center justify-center">
                    <Icon className="w-5 h-5 text-primary-500" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium dark:text-white truncate">{up.policyId?.name}</p>
                    <p className="text-xs text-surface-500">₹{up.premiumAmount?.toLocaleString()}/{up.premiumFrequency === 'monthly' ? 'mo' : 'yr'}</p>
                  </div>
                  <span className="badge-success">Active</span>
                </div>
              );
            })}
            {(!stats?.activePolicies || stats.activePolicies.length === 0) && (
              <div className="text-center py-6 text-sm text-surface-500">
                <Shield className="w-8 h-8 mx-auto mb-2 opacity-30" />
                No active policies
                <Link to="/dashboard/explore" className="block text-primary-500 font-medium mt-2">Explore Plans →</Link>
              </div>
            )}
          </div>
        </motion.div>
      </div>

      {/* Premium Due & Claims */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Premiums Due */}
        <motion.div className="glass-card p-6" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.4 }}>
          <h3 className="text-base font-semibold dark:text-white mb-4 flex items-center gap-2">
            <AlertCircle className="w-5 h-5 text-amber-500" /> Upcoming Premiums
          </h3>
          {(stats?.premiumsDue || []).length > 0 ? (
            <div className="space-y-3">
              {stats.premiumsDue.map((p) => (
                <div key={p._id} className="flex items-center justify-between p-3 rounded-xl bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-900/50">
                  <div>
                    <p className="text-sm font-medium dark:text-white">{p.policyId?.name}</p>
                    <p className="text-xs text-surface-500">Due: {new Date(p.nextPremiumDate).toLocaleDateString()}</p>
                  </div>
                  <span className="text-sm font-bold text-amber-600">₹{p.premiumAmount?.toLocaleString()}</span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-surface-500 text-center py-4">No premiums due soon ✨</p>
          )}
        </motion.div>

        {/* Recent Claims */}
        <motion.div className="glass-card p-6" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 }}>
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-base font-semibold dark:text-white">Recent Claims</h3>
            <Link to="/dashboard/claims" className="text-xs text-primary-500 font-medium hover:text-primary-600">View all</Link>
          </div>
          {(stats?.recentClaims || []).length > 0 ? (
            <div className="space-y-3">
              {stats.recentClaims.map((c) => {
                const statusColors = {
                  submitted: 'badge-info', under_review: 'badge-warning',
                  approved: 'badge-success', rejected: 'badge-danger', settled: 'badge-purple'
                };
                return (
                  <div key={c._id} className="flex items-center justify-between p-3 rounded-xl bg-surface-50 dark:bg-surface-800/50">
                    <div>
                      <p className="text-sm font-medium dark:text-white">{c.claimNumber}</p>
                      <p className="text-xs text-surface-500">₹{c.amount?.toLocaleString()}</p>
                    </div>
                    <span className={statusColors[c.status] || 'badge-info'}>
                      {c.status?.replace('_', ' ')}
                    </span>
                  </div>
                );
              })}
            </div>
          ) : (
            <p className="text-sm text-surface-500 text-center py-4">No claims filed yet</p>
          )}
        </motion.div>
      </div>
    </div>
  );
};

// ============ AGENT DASHBOARD ============
const AgentDashboard = ({ stats }) => {
  const leadStatusData = stats?.leadsByStatus
    ? Object.entries(stats.leadsByStatus).map(([name, value]) => ({ name: name.replace('_', ' '), value }))
    : [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold dark:text-white">Agent Dashboard</h1>
        <p className="text-surface-500 text-sm mt-1">Track your sales, leads, and performance</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={Users} title="Total Clients" value={stats?.totalClients || 0} color="from-primary-500 to-indigo-600" trend="+5" />
        <StatCard icon={UserPlus} title="Active Leads" value={stats?.totalLeads || 0} color="from-emerald-500 to-green-600" />
        <StatCard icon={Activity} title="Conversion Rate" value={`${stats?.conversionRate || 0}%`} color="from-amber-500 to-orange-600" />
        <StatCard icon={DollarSign} title="Est. Commission" value={`₹${(stats?.estimatedCommission || 0).toLocaleString()}`} color="from-purple-500 to-violet-600" trend="+12%" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Lead Pipeline */}
        <motion.div className="glass-card p-6" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }}>
          <h3 className="text-base font-semibold dark:text-white mb-4">Lead Pipeline</h3>
          {leadStatusData.length > 0 ? (
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={leadStatusData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis dataKey="name" tick={{ fontSize: 11 }} stroke="#94A3B8" />
                <YAxis tick={{ fontSize: 12 }} stroke="#94A3B8" />
                <Tooltip contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }} />
                <Bar dataKey="value" radius={[8, 8, 0, 0]}>
                  {leadStatusData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <p className="text-sm text-center text-surface-500 py-10">No leads yet. Start adding leads!</p>
          )}
        </motion.div>

        {/* Upcoming Follow-ups */}
        <motion.div className="glass-card p-6" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }}>
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-base font-semibold dark:text-white">Upcoming Follow-ups</h3>
            <Link to="/dashboard/leads" className="text-xs text-primary-500 font-medium">View all</Link>
          </div>
          {(stats?.upcomingFollowUps || []).length > 0 ? (
            <div className="space-y-3">
              {stats.upcomingFollowUps.map((lead) => (
                <div key={lead._id} className="flex items-center gap-3 p-3 rounded-xl bg-surface-50 dark:bg-surface-800/50">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary-400 to-accent-500 flex items-center justify-center text-white text-sm font-bold">
                    {lead.name?.charAt(0)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium dark:text-white">{lead.name}</p>
                    <p className="text-xs text-surface-500">{lead.policyInterest}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs font-medium text-amber-600 dark:text-amber-400">{new Date(lead.followUpDate).toLocaleDateString()}</p>
                    <span className={`text-[10px] font-semibold px-1.5 py-0.5 rounded ${
                      lead.priority === 'high' ? 'bg-red-100 text-red-600 dark:bg-red-950/30 dark:text-red-400' :
                      lead.priority === 'medium' ? 'bg-amber-100 text-amber-600 dark:bg-amber-950/30 dark:text-amber-400' :
                      'bg-surface-100 text-surface-500 dark:bg-surface-800 dark:text-surface-400'
                    }`}>{lead.priority}</span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-center text-surface-500 py-6">No upcoming follow-ups</p>
          )}
        </motion.div>
      </div>
    </div>
  );
};

// ============ ADMIN DASHBOARD ============
const AdminDashboard = ({ stats }) => {
  const claimsData = stats?.claimsByStatus
    ? Object.entries(stats.claimsByStatus).map(([name, value]) => ({ name: name.replace('_', ' '), value }))
    : [];

  const userRoleData = stats?.usersByRole
    ? Object.entries(stats.usersByRole).map(([name, value]) => ({ name, value }))
    : [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold dark:text-white">Admin Dashboard</h1>
        <p className="text-surface-500 text-sm mt-1">System overview and analytics</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={Users} title="Total Users" value={stats?.totalUsers || 0} color="from-primary-500 to-indigo-600" trend="+18%" />
        <StatCard icon={Shield} title="Active Policies" value={stats?.activePolicies || 0} color="from-emerald-500 to-green-600" trend="+12" />
        <StatCard icon={DollarSign} title="Total Revenue" value={`₹${((stats?.totalRevenue || 0) / 1000).toFixed(0)}K`} color="from-amber-500 to-orange-600" trend="+23%" />
        <StatCard icon={FileText} title="Pending Claims" value={stats?.pendingClaims || 0} color="from-red-500 to-rose-600" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Revenue Chart */}
        <motion.div className="lg:col-span-2 glass-card p-6" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }}>
          <h3 className="text-base font-semibold dark:text-white mb-4">Monthly Revenue</h3>
          <ResponsiveContainer width="100%" height={280}>
            <AreaChart data={stats?.monthlyRevenue || []}>
              <defs>
                <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#6366F1" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#6366F1" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
              <XAxis dataKey="_id" tick={{ fontSize: 11 }} stroke="#94A3B8" />
              <YAxis tick={{ fontSize: 12 }} stroke="#94A3B8" />
              <Tooltip contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }} />
              <Area type="monotone" dataKey="total" stroke="#6366F1" strokeWidth={2.5} fill="url(#colorRev)" />
            </AreaChart>
          </ResponsiveContainer>
        </motion.div>

        {/* Claims Distribution */}
        <motion.div className="glass-card p-6" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }}>
          <h3 className="text-base font-semibold dark:text-white mb-4">Claims Status</h3>
          {claimsData.length > 0 ? (
            <>
              <ResponsiveContainer width="100%" height={180}>
                <PieChart>
                  <Pie data={claimsData} cx="50%" cy="50%" innerRadius={45} outerRadius={70} paddingAngle={3} dataKey="value">
                    {claimsData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                  </Pie>
                  <Tooltip contentStyle={{ borderRadius: '12px', border: 'none' }} />
                </PieChart>
              </ResponsiveContainer>
              <div className="space-y-2 mt-2">
                {claimsData.map((item, i) => (
                  <div key={item.name} className="flex items-center justify-between text-xs">
                    <span className="flex items-center gap-2 capitalize">
                      <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: COLORS[i % COLORS.length] }} />
                      {item.name}
                    </span>
                    <span className="font-semibold dark:text-white">{item.value}</span>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <p className="text-sm text-center text-surface-500 py-10">No claims data</p>
          )}
        </motion.div>
      </div>

      {/* Recent Payments */}
      <motion.div className="glass-card p-6" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.4 }}>
        <h3 className="text-base font-semibold dark:text-white mb-4">Recent Payments</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs text-surface-500 border-b border-surface-200 dark:border-surface-700">
                <th className="pb-3 font-medium">Customer</th>
                <th className="pb-3 font-medium">Amount</th>
                <th className="pb-3 font-medium">Status</th>
                <th className="pb-3 font-medium">Date</th>
              </tr>
            </thead>
            <tbody>
              {(stats?.recentPayments || []).map((p) => (
                <tr key={p._id} className="border-b border-surface-100 dark:border-surface-800 last:border-0">
                  <td className="py-3 font-medium dark:text-white">{p.userId?.name || 'N/A'}</td>
                  <td className="py-3">₹{p.amount?.toLocaleString()}</td>
                  <td className="py-3"><span className="badge-success">Completed</span></td>
                  <td className="py-3 text-surface-500">{new Date(p.createdAt).toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </motion.div>
    </div>
  );
};

export default Dashboard;
