import { useState } from 'react';
import { useAuth } from '../../store/AuthContext';
import { useTheme } from '../../store/ThemeContext';
import { motion } from 'framer-motion';
import { User, Mail, Phone, MapPin, Briefcase, Save, Shield, Sun, Moon } from 'lucide-react';

const Settings = () => {
  const { user, updateProfile } = useAuth();
  const { darkMode, toggleTheme } = useTheme();
  const [form, setForm] = useState({
    name: user?.name||'', phone: user?.phone||'', occupation: user?.occupation||'',
    income: user?.income||'', dateOfBirth: user?.dateOfBirth ? new Date(user.dateOfBirth).toISOString().split('T')[0] : '',
    address: { city: user?.address?.city||'', state: user?.address?.state||'', country: user?.address?.country||'India' }
  });
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const handleSave = async (e) => {
    e.preventDefault(); setSaving(true);
    try { await updateProfile(form); setSaved(true); setTimeout(()=> setSaved(false), 3000); } catch(e) { alert('Failed to update'); }
    finally { setSaving(false); }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div><h1 className="text-2xl font-bold dark:text-white">Settings</h1><p className="text-surface-500 text-sm mt-1">Manage your profile and preferences</p></div>

      {/* Profile Card */}
      <motion.div className="glass-card p-8" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <div className="flex items-center gap-4 mb-8">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary-400 to-accent-500 flex items-center justify-center text-white text-2xl font-bold">{user?.name?.charAt(0)}</div>
          <div><p className="text-lg font-bold dark:text-white">{user?.name}</p><p className="text-sm text-surface-500">{user?.email}</p><span className="badge-info capitalize mt-1">{user?.role}</span></div>
        </div>

        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div><label className="block text-sm font-medium mb-1.5">Name</label><div className="relative"><User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-surface-400" /><input value={form.name} onChange={e=>setForm({...form, name:e.target.value})} className="input-field pl-10" /></div></div>
            <div><label className="block text-sm font-medium mb-1.5">Phone</label><div className="relative"><Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-surface-400" /><input value={form.phone} onChange={e=>setForm({...form, phone:e.target.value})} className="input-field pl-10" /></div></div>
            <div><label className="block text-sm font-medium mb-1.5">Occupation</label><div className="relative"><Briefcase className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-surface-400" /><input value={form.occupation} onChange={e=>setForm({...form, occupation:e.target.value})} className="input-field pl-10" /></div></div>
            <div><label className="block text-sm font-medium mb-1.5">Annual Income (₹)</label><input type="number" value={form.income} onChange={e=>setForm({...form, income:e.target.value})} className="input-field" /></div>
            <div><label className="block text-sm font-medium mb-1.5">Date of Birth</label><input type="date" value={form.dateOfBirth} onChange={e=>setForm({...form, dateOfBirth:e.target.value})} className="input-field" /></div>
            <div><label className="block text-sm font-medium mb-1.5">City</label><input value={form.address.city} onChange={e=>setForm({...form, address:{...form.address, city:e.target.value}})} className="input-field" /></div>
          </div>
          <button type="submit" disabled={saving} className="btn-primary">
            {saving ? <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <><Save className="w-4 h-4" /> Save Changes</>}
          </button>
          {saved && <p className="text-sm text-emerald-500 font-medium">✓ Profile updated successfully!</p>}
        </form>
      </motion.div>

      {/* Theme */}
      <motion.div className="glass-card p-6" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
        <h3 className="text-base font-semibold dark:text-white mb-4">Appearance</h3>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3"><div className="w-10 h-10 rounded-xl bg-surface-100 dark:bg-surface-800 flex items-center justify-center">{darkMode ? <Moon className="w-5 h-5 text-primary-400" /> : <Sun className="w-5 h-5 text-amber-500" />}</div><div><p className="text-sm font-medium dark:text-white">{darkMode ? 'Dark Mode' : 'Light Mode'}</p><p className="text-xs text-surface-500">Toggle application theme</p></div></div>
          <button onClick={toggleTheme} className={`w-12 h-6 rounded-full transition-all duration-300 ${darkMode ? 'bg-primary-500' : 'bg-surface-300'}`}><span className={`block w-5 h-5 rounded-full bg-white shadow-md transform transition-transform ${darkMode ? 'translate-x-6' : 'translate-x-0.5'}`} /></button>
        </div>
      </motion.div>
    </div>
  );
};

export default Settings;
