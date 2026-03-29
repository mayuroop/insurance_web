import { useState, useEffect } from 'react';
import api from '../../services/api';
import { motion } from 'framer-motion';
import { Bell, Check, Trash2 } from 'lucide-react';

const Notifications = () => {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => { fetchAll(); }, []);
  const fetchAll = async () => { try { const { data } = await api.get('/notifications?limit=50'); setNotifications(data.notifications||[]); } catch(e){} finally { setLoading(false); } };
  const markRead = async (id) => { try { await api.put(`/notifications/${id}/read`); setNotifications(p => p.map(n => n._id===id?{...n,isRead:true}:n)); } catch(e){} };
  const markAllRead = async () => { try { await api.put('/notifications/read-all'); setNotifications(p => p.map(n => ({...n, isRead:true}))); } catch(e){} };
  const del = async (id) => { try { await api.delete(`/notifications/${id}`); setNotifications(p => p.filter(n => n._id!==id)); } catch(e){} };

  const timeAgo = (d) => { const m = Math.floor((Date.now()-new Date(d).getTime())/60000); if(m<1) return 'Just now'; if(m<60) return `${m}m ago`; const h=Math.floor(m/60); if(h<24) return `${h}h ago`; return `${Math.floor(h/24)}d ago`; };

  if (loading) return <div className="flex justify-center py-16"><div className="w-8 h-8 border-3 border-primary-200 border-t-primary-500 rounded-full animate-spin" /></div>;

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div><h1 className="text-2xl font-bold dark:text-white">Notifications</h1><p className="text-surface-500 text-sm mt-1">Stay updated on your insurance activities</p></div>
        {notifications.some(n => !n.isRead) && <button onClick={markAllRead} className="btn-secondary text-sm"><Check className="w-4 h-4" /> Mark all read</button>}
      </div>
      {notifications.length === 0 ? (
        <div className="text-center py-16 glass-card"><Bell className="w-12 h-12 mx-auto text-surface-300 mb-4" /><p className="font-semibold dark:text-white">All caught up!</p></div>
      ) : (
        <div className="space-y-3">
          {notifications.map((n, i) => (
            <motion.div key={n._id} className={`glass-card p-5 flex items-start gap-4 ${!n.isRead ? 'border-l-4 border-l-primary-500' : ''}`} initial={{ opacity:0, y:10 }} animate={{ opacity:1, y:0 }} transition={{ delay: i*0.03 }}>
              <div className={`w-2 h-2 rounded-full mt-2 flex-shrink-0 ${!n.isRead ? 'bg-primary-500' : 'bg-transparent'}`} />
              <div className="flex-1 min-w-0">
                <p className="font-semibold dark:text-white text-sm">{n.title}</p>
                <p className="text-xs text-surface-500 mt-1">{n.message}</p>
                <p className="text-[10px] text-surface-400 mt-2">{timeAgo(n.createdAt)}</p>
              </div>
              <div className="flex gap-1.5">
                {!n.isRead && <button onClick={() => markRead(n._id)} className="p-1.5 rounded-lg hover:bg-surface-100 dark:hover:bg-surface-800" title="Mark read"><Check className="w-3.5 h-3.5 text-emerald-500" /></button>}
                <button onClick={() => del(n._id)} className="p-1.5 rounded-lg hover:bg-red-50 dark:hover:bg-red-950/30" title="Delete"><Trash2 className="w-3.5 h-3.5 text-red-400" /></button>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Notifications;
