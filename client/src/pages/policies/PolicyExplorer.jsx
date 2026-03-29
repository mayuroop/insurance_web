import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../store/AuthContext';
import api from '../../services/api';
import { motion } from 'framer-motion';
import {
  Shield, Heart, Car, Home, Plane, Search, Filter, Star, ArrowRight,
  ChevronDown, SlidersHorizontal, Zap, X
} from 'lucide-react';

const categoryIcons = { Health: Heart, Life: Shield, Vehicle: Car, Property: Home, Travel: Plane };
const categoryColors = {
  Health: 'from-red-400 to-rose-600', Life: 'from-purple-400 to-violet-600',
  Vehicle: 'from-blue-400 to-indigo-600', Property: 'from-emerald-400 to-green-600',
  Travel: 'from-amber-400 to-orange-600'
};

const PolicyExplorer = () => {
  const { user } = useAuth();
  const [policies, setPolicies] = useState([]);
  const [recommended, setRecommended] = useState([]);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState('All');
  const [sort, setSort] = useState('popularity');
  const [search, setSearch] = useState('');
  const [showCompare, setShowCompare] = useState(false);
  const [compareList, setCompareList] = useState([]);

  useEffect(() => {
    fetchPolicies();
    if (user) fetchRecommended();
  }, [category, sort]);

  const fetchPolicies = async () => {
    try {
      const params = new URLSearchParams();
      if (category !== 'All') params.set('category', category);
      if (sort) params.set('sort', sort);
      const { data } = await api.get(`/policies?${params}`);
      setPolicies(data.policies || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchRecommended = async () => {
    try {
      const { data } = await api.get('/policies/recommend');
      setRecommended(data);
    } catch (err) { /* ignore */ }
  };

  const toggleCompare = (policy) => {
    setCompareList(prev => {
      const exists = prev.find(p => p._id === policy._id);
      if (exists) return prev.filter(p => p._id !== policy._id);
      if (prev.length >= 3) return prev;
      return [...prev, policy];
    });
  };

  const filteredPolicies = policies.filter(p =>
    !search || p.name.toLowerCase().includes(search.toLowerCase()) || p.description.toLowerCase().includes(search.toLowerCase())
  );

  const categories = ['All', 'Health', 'Life', 'Vehicle', 'Property', 'Travel'];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold dark:text-white">Explore Policies</h1>
          <p className="text-surface-500 text-sm mt-1">Find the perfect insurance plan for you</p>
        </div>
        {compareList.length > 0 && (
          <button
            onClick={() => setShowCompare(true)}
            className="btn-primary text-sm py-2.5"
          >
            Compare ({compareList.length}) <ArrowRight className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* AI Recommendations */}
      {recommended.length > 0 && (
        <motion.div className="glass-card p-6" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <div className="flex items-center gap-2 mb-4">
            <Zap className="w-5 h-5 text-amber-500" />
            <h3 className="text-base font-semibold dark:text-white">AI Recommended for You</h3>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {recommended.slice(0, 3).map((p) => {
              const Icon = categoryIcons[p.category] || Shield;
              return (
                <div key={p._id} className="flex items-center gap-3 p-3 rounded-xl bg-gradient-to-r from-primary-50 to-accent-50 dark:from-primary-950/30 dark:to-accent-950/30 border border-primary-100 dark:border-primary-900/50">
                  <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${categoryColors[p.category]} flex items-center justify-center`}>
                    <Icon className="w-5 h-5 text-white" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium dark:text-white truncate">{p.name}</p>
                    <p className="text-xs text-surface-500">{p.matchScore}% match • ₹{p.premium?.baseAmount}/{p.premium?.frequency === 'monthly' ? 'mo' : 'yr'}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </motion.div>
      )}

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-surface-400" />
          <input
            type="text"
            placeholder="Search policies..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="input-field pl-10"
          />
        </div>
        <div className="flex flex-wrap gap-2">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setCategory(cat)}
              className={`px-4 py-2 text-sm font-medium rounded-xl transition-all ${
                category === cat
                  ? 'gradient-bg text-white shadow-lg shadow-primary-500/25'
                  : 'bg-white dark:bg-surface-800 border border-surface-200 dark:border-surface-700 hover:border-primary-300'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Sort */}
      <div className="flex items-center gap-3">
        <SlidersHorizontal className="w-4 h-4 text-surface-400" />
        <select
          value={sort}
          onChange={(e) => setSort(e.target.value)}
          className="text-sm bg-transparent border-none focus:outline-none text-surface-600 dark:text-surface-300 cursor-pointer"
        >
          <option value="popularity">Most Popular</option>
          <option value="price_low">Price: Low to High</option>
          <option value="price_high">Price: High to Low</option>
          <option value="rating">Highest Rated</option>
          <option value="newest">Newest</option>
        </select>
      </div>

      {/* Policy Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1,2,3].map(i => (
            <div key={i} className="glass-card p-6 animate-pulse">
              <div className="w-12 h-12 bg-surface-200 dark:bg-surface-700 rounded-xl mb-4" />
              <div className="h-5 bg-surface-200 dark:bg-surface-700 rounded w-3/4 mb-2" />
              <div className="h-3 bg-surface-200 dark:bg-surface-700 rounded w-full mb-4" />
              <div className="h-8 bg-surface-200 dark:bg-surface-700 rounded w-1/3" />
            </div>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredPolicies.map((policy, i) => {
            const Icon = categoryIcons[policy.category] || Shield;
            const isComparing = compareList.find(p => p._id === policy._id);

            return (
              <motion.div
                key={policy._id}
                className={`glass-card-hover p-6 relative ${isComparing ? 'ring-2 ring-primary-500' : ''}`}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
              >
                <div className="flex items-start justify-between mb-4">
                  <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${categoryColors[policy.category]} flex items-center justify-center`}>
                    <Icon className="w-6 h-6 text-white" />
                  </div>
                  <div className="flex items-center gap-1">
                    <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                    <span className="text-xs font-semibold">{policy.rating}</span>
                  </div>
                </div>

                <h3 className="text-base font-bold dark:text-white mb-1">{policy.name}</h3>
                <p className="text-xs text-surface-500 mb-3 line-clamp-2">{policy.shortDescription || policy.description}</p>

                <div className="flex flex-wrap gap-1.5 mb-4">
                  {(policy.features || []).slice(0, 3).map((f, j) => (
                    <span key={j} className="text-[10px] px-2 py-0.5 bg-surface-100 dark:bg-surface-800 text-surface-600 dark:text-surface-400 rounded-md">{f}</span>
                  ))}
                </div>

                <div className="flex items-end justify-between pt-3 border-t border-surface-100 dark:border-surface-800">
                  <div>
                    <p className="text-sm text-surface-500">Starting from</p>
                    <p className="text-xl font-bold gradient-text">₹{policy.premium?.baseAmount?.toLocaleString()}<span className="text-xs text-surface-400 font-normal">/{policy.premium?.frequency === 'monthly' ? 'mo' : 'yr'}</span></p>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => toggleCompare(policy)}
                      className={`p-2 rounded-lg border text-xs transition-all ${
                        isComparing ? 'border-primary-500 bg-primary-50 dark:bg-primary-950/50 text-primary-500' : 'border-surface-200 dark:border-surface-700 hover:border-primary-300'
                      }`}
                      title="Compare"
                    >
                      {isComparing ? '✓' : '⇄'}
                    </button>
                    <Link
                      to={`/dashboard/explore/${policy._id}`}
                      className="btn-primary text-xs py-2 px-4"
                    >
                      View
                    </Link>
                  </div>
                </div>

                <p className="text-[10px] text-surface-400 mt-2">Coverage: ₹{(policy.coverage / 100000).toFixed(0)}L • {policy.category}</p>
              </motion.div>
            );
          })}
        </div>
      )}

      {filteredPolicies.length === 0 && !loading && (
        <div className="text-center py-16">
          <Shield className="w-12 h-12 mx-auto text-surface-300 mb-4" />
          <p className="text-lg font-semibold dark:text-white">No policies found</p>
          <p className="text-sm text-surface-500 mt-1">Try adjusting your filters</p>
        </div>
      )}

      {/* Compare Modal */}
      {showCompare && compareList.length >= 2 && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <motion.div
            className="bg-white dark:bg-surface-900 rounded-2xl p-6 max-w-4xl w-full max-h-[80vh] overflow-y-auto shadow-2xl"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
          >
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold dark:text-white">Compare Policies</h2>
              <button onClick={() => setShowCompare(false)} className="p-2 rounded-xl hover:bg-surface-100 dark:hover:bg-surface-800">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-surface-200 dark:border-surface-700">
                    <th className="text-left py-3 pr-4 text-surface-500 font-medium">Feature</th>
                    {compareList.map(p => (
                      <th key={p._id} className="text-left py-3 px-4 font-semibold dark:text-white">{p.name}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {['category', 'premium', 'coverage', 'duration', 'rating', 'provider'].map(field => (
                    <tr key={field} className="border-b border-surface-100 dark:border-surface-800">
                      <td className="py-3 pr-4 capitalize text-surface-500 font-medium">{field}</td>
                      {compareList.map(p => (
                        <td key={p._id} className="py-3 px-4 dark:text-surface-300">
                          {field === 'premium' ? `₹${p.premium?.baseAmount}/${p.premium?.frequency}` :
                           field === 'coverage' ? `₹${(p.coverage / 100000).toFixed(0)}L` :
                           field === 'duration' ? `${p.duration} months` :
                           field === 'rating' ? `${p.rating} ⭐` :
                           p[field]}
                        </td>
                      ))}
                    </tr>
                  ))}
                  <tr>
                    <td className="py-3 pr-4 text-surface-500 font-medium">Key Features</td>
                    {compareList.map(p => (
                      <td key={p._id} className="py-3 px-4">
                        <ul className="space-y-1">
                          {p.features?.slice(0, 5).map((f, i) => (
                            <li key={i} className="text-xs text-surface-600 dark:text-surface-400 flex items-center gap-1">
                              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" /> {f}
                            </li>
                          ))}
                        </ul>
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
};

export default PolicyExplorer;
