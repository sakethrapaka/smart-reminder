import { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import api from '../api/client';
import toast from 'react-hot-toast';
import Sidebar from '../components/reminders/Sidebar';
import ReminderItem from '../components/reminders/ReminderItem';
import { Plus, LogOut, Loader2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import ThemeToggle from '../components/ThemeToggle';
import { useNavigate } from 'react-router-dom';

const Reminders = () => {
    const { user, logout, loading: authLoading } = useAuth();
    const [reminders, setReminders] = useState([]);
    const [filter, setFilter] = useState('all');
    const [loading, setLoading] = useState(true);
    const [syncing, setSyncing] = useState(false);
    const navigate = useNavigate();

    // For debouncing updates
    const syncTimeouts = useRef({});

    const handleLogout = async () => {
        await logout();
        navigate('/login');
    };

    const fetchReminders = useCallback(async (quiet = false) => {
        if (!quiet) setLoading(true);
        try {
            const { data } = await api.get('/reminders');
            setReminders(data);
        } catch (error) {
            console.error('Fetch Error:', error);
            const msg = error.response?.data?.message || 'Connection lost. Retrying...';
            toast.error(msg, { id: 'fetch-error' });
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        if (!authLoading && user) {
            fetchReminders();
        }
    }, [authLoading, user, fetchReminders]);

    // DERIVED STATE: Counts
    const counts = useMemo(() => {
        const today = new Date().toDateString();
        return {
            all: reminders.filter(r => !r.isCompleted).length,
            today: reminders.filter(r => !r.isCompleted && r.date && new Date(r.date).toDateString() === today).length,
            scheduled: reminders.filter(r => !r.isCompleted && r.date).length,
            flagged: reminders.filter(r => !r.isCompleted && r.priority === 'high').length,
        };
    }, [reminders]);

    const lists = useMemo(() => {
        const uniqueLists = Array.from(new Set(reminders.map(r => r.list || 'Reminders')));
        return uniqueLists.map(name => ({
            id: name,
            name,
            count: reminders.filter(r => r.list === name && !r.isCompleted).length
        }));
    }, [reminders]);

    const addReminder = async () => {
        const tempId = 'temp-' + Date.now();
        const newReminder = {
            id: tempId,
            title: 'New Reminder',
            notes: '',
            date: null,
            time: null,
            notify: false,
            list: filter === 'all' || ['today', 'scheduled', 'flagged'].includes(filter) ? 'Reminders' : filter,
            priority: filter === 'flagged' ? 'high' : 'none',
            isCompleted: false,
            userId: user.id
        };

        // Optimistic UI
        setReminders(prev => [...prev, newReminder]);

        try {
            const { data } = await api.post('/reminders', {
                ...newReminder,
                id: undefined // Let server generate ID
            });
            // Replace temp with real data
            setReminders(prev => prev.map(r => r.id === tempId ? data : r));
        } catch (error) {
            toast.error('Failed to save. Check connection.');
            setReminders(prev => prev.filter(r => r.id !== tempId));
        }
    };

    const updateReminder = useCallback(async (id, updates) => {
        // Optimistic update
        setReminders(prev => prev.map(r => r.id === id ? { ...r, ...updates } : r));

        // Clear existing timeout for this specific reminder if it exists
        if (syncTimeouts.current[id]) {
            clearTimeout(syncTimeouts.current[id]);
        }

        // Set a new timeout to sync with server after 1 second of inactivity for notes/title
        // But for toggle (checkbox/priority), sync immediately
        const immediateKeys = ['isCompleted', 'priority', 'date', 'time', 'notify'];
        const isImmediate = Object.keys(updates).some(key => immediateKeys.includes(key));

        if (isImmediate) {
            performSync(id, updates);
        } else {
            setSyncing(id);
            syncTimeouts.current[id] = setTimeout(() => {
                performSync(id, updates);
            }, 1000);
        }
    }, [reminders]); // Dependency on reminders might cause issues with closures, let's keep it minimal

    const performSync = async (id, updates) => {
        try {
            await api.put(`/reminders/${id}`, updates);
            setSyncing(false);
        } catch (error) {
            const errorMsg = error.response?.data?.message || 'Network error. Changes may not be saved.';
            toast.error(errorMsg, { id: 'sync-error' });
            setSyncing(false);
            // Re-fetch to normalize state if sync fails
            fetchReminders(true);
        }
    };

    const deleteReminder = async (id) => {
        const deletedItem = reminders.find(r => r.id === id);
        setReminders(prev => prev.filter(r => r.id !== id));

        try {
            await api.delete(`/reminders/${id}`);
        } catch (error) {
            toast.error('Failed to delete. Reverting.');
            setReminders(prev => [...prev, deletedItem]);
        }
    };

    const filteredReminders = reminders.filter(r => {
        if (filter === 'all') return true;
        if (filter === 'today') {
            return r.date && new Date(r.date).toDateString() === new Date().toDateString();
        }
        if (filter === 'flagged') return r.priority === 'high';
        if (filter === 'scheduled') return !!r.date;
        return r.list === filter;
    }).sort((a, b) => {
        // Sort: Incomplete first, then by date, then by latest created
        if (a.isCompleted !== b.isCompleted) return a.isCompleted ? 1 : -1;
        if (a.date && b.date) return new Date(a.date) - new Date(b.date);
        return new Date(b.createdAt) - new Date(a.createdAt);
    });

    if (loading && !reminders.length) {
        return (
            <div className="h-screen flex items-center justify-center bg-white dark:bg-black">
                <Loader2 className="w-8 h-8 text-blue-500 animate-spin" />
            </div>
        );
    }

    return (
        <div className="flex h-screen bg-white dark:bg-black overflow-hidden font-sans">
            <Sidebar
                activeFilter={filter}
                onFilterChange={setFilter}
                lists={lists}
                counts={counts}
                onAddList={() => toast('Lists are coming soon!', { icon: '🚧' })}
            />

            <div className="flex-1 flex flex-col h-full relative bg-white dark:bg-black">
                {/* Header */}
                <div className="pt-8 px-8 pb-4 flex justify-between items-center z-10">
                    <div>
                        <h1 className="text-[34px] font-bold text-[#007AFF] capitalize tracking-tight">{filter}</h1>
                        <div className="flex items-center space-x-2">
                            <p className="text-gray-500 font-medium text-[15px]">{filteredReminders.filter(r => !r.isCompleted).length} pending</p>
                            {syncing && <Loader2 size={12} className="text-gray-400 animate-spin" />}
                        </div>
                    </div>

                    <div className="flex items-center space-x-3">
                        <ThemeToggle />
                        <button
                            onClick={addReminder}
                            className="text-[#007AFF] hover:bg-blue-50 dark:hover:bg-white/10 p-2 rounded-full transition-all active:scale-90"
                            title="Add Reminder"
                        >
                            <Plus size={28} strokeWidth={2.5} />
                        </button>
                        <button
                            onClick={handleLogout}
                            className="text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 p-2 rounded-full transition-all active:scale-90"
                            title="Log Out"
                        >
                            <LogOut size={24} />
                        </button>
                    </div>
                </div>

                {/* List Container */}
                <div className="flex-1 overflow-y-auto px-6 pb-20 scrollbar-hide">
                    {filteredReminders.length === 0 ? (
                        <div className="h-full flex flex-col items-center justify-center text-gray-400 opacity-60">
                            <Plus size={48} className="mb-4 text-gray-200 dark:text-gray-800" />
                            <p className="text-lg">No reminders found.</p>
                            <button onClick={addReminder} className="text-[#007AFF] font-semibold mt-2 hover:underline">Create a new one</button>
                        </div>
                    ) : (
                        <div className="space-y-0.5 mt-2">
                            {filteredReminders.map(reminder => (
                                <ReminderItem
                                    key={reminder.id}
                                    reminder={reminder}
                                    onToggle={(id, val) => updateReminder(id, { isCompleted: val })}
                                    onDelete={deleteReminder}
                                    onUpdate={updateReminder}
                                />
                            ))}
                        </div>
                    )}
                </div>

                {/* Bottom Add Bar - Subtle Apple Style */}
                <button
                    onClick={addReminder}
                    className="absolute bottom-6 right-8 bg-[#007AFF] text-white p-4 rounded-full shadow-xl hover:bg-[#0062CC] transition-all transform active:scale-95 flex items-center justify-center"
                >
                    <Plus size={24} strokeWidth={3} />
                </button>
            </div>
        </div>
    );
};

export default Reminders;
