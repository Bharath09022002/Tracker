import React, { useState, useEffect, useMemo } from 'react';
import { Search, Plus, Calendar as CalendarIcon, CheckSquare, Activity, Smile, BookOpen, FileText, X, Trash2, Home, BarChart2, Settings, Zap, Target, Menu, ChevronLeft, ChevronRight, Bell, MessageCircle, Clock, Volume2, Shield, Phone, Key, Save } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import api from './services/api';
import { AuthProvider, useAuth } from './context/AuthContext';
import AdminDashboard from './pages/AdminDashboard';
import Login from './pages/Login';
import Signup from './pages/Signup';

import './index.css';
import './css/pages/Dashboard.css';

// --- Reminder Notification Component ---
const ReminderNotification = ({ notifications, onDismiss, onDismissAll }) => {
    if (notifications.length === 0) return null;

    return (
        <div className="fixed top-4 right-4 z-[2000] flex flex-col gap-3 max-w-sm">
            {notifications.map((notif, idx) => (
                <motion.div
                    key={notif.id}
                    initial={{ opacity: 0, x: 100, scale: 0.8 }}
                    animate={{ opacity: 1, x: 0, scale: 1 }}
                    exit={{ opacity: 0, x: 100, scale: 0.8 }}
                    className="bg-gradient-to-r from-orange-500 to-pink-500 text-white p-4 rounded-2xl shadow-2xl"
                >
                    <div className="flex items-start gap-3">
                        <div className="p-2 bg-white/20 rounded-xl">
                            <Bell size={20} className="animate-bounce" />
                        </div>
                        <div className="flex-1">
                            <h4 className="font-bold text-lg">{notif.title}</h4>
                            <p className="text-sm opacity-90">{notif.time} - {notif.date}</p>
                            {notif.description && (
                                <p className="text-xs opacity-75 mt-1">{notif.description}</p>
                            )}
                        </div>
                        <button
                            onClick={() => onDismiss(notif.id)}
                            className="p-1 hover:bg-white/20 rounded-lg transition-all"
                        >
                            <X size={18} />
                        </button>
                    </div>
                </motion.div>
            ))}
            {notifications.length > 1 && (
                <button
                    onClick={onDismissAll}
                    className="text-center text-sm font-bold text-slate-500 hover:text-slate-700 py-2"
                >
                    Dismiss All
                </button>
            )}
        </div>
    );
};

// --- WhatsApp Settings Component ---
const WhatsAppSettings = ({ isOpen, onClose }) => {
    const { user } = useAuth();
    const [testStatus, setTestStatus] = useState('');
    const [whatsappPhone, setWhatsappPhone] = useState('');
    const [briefingEnabled, setBriefingEnabled] = useState(true);
    const [briefingTime, setBriefingTime] = useState('08:00');
    const [reviewEnabled, setReviewEnabled] = useState(true);
    const [reviewTime, setReviewTime] = useState('20:00');
    const [isSaving, setIsSaving] = useState(false);
    const [saveStatus, setSaveStatus] = useState('');

    // Load user settings when modal opens
    useEffect(() => {
        if (isOpen && user?.settings) {
            setWhatsappPhone(user.settings.whatsappPhone || '');
            setBriefingEnabled(user.settings.whatsappBriefing?.enabled ?? true);
            setBriefingTime(user.settings.whatsappBriefing?.time || '08:00');
            setReviewEnabled(user.settings.whatsappReview?.enabled ?? true);
            setReviewTime(user.settings.whatsappReview?.time || '20:00');
        }
    }, [isOpen, user]);

    const handleSave = async () => {
        setIsSaving(true);
        setSaveStatus('');
        try {
            await api.auth.updateSettings({
                whatsappPhone,
                whatsappBriefing: { enabled: briefingEnabled, time: briefingTime },
                whatsappReview: { enabled: reviewEnabled, time: reviewTime }
            });
            setSaveStatus('Settings saved successfully!');
            // Reload user settings
            const userRes = await api.auth.getUser();
            // Update user in context by reloading the page or refreshing user data
            setTimeout(() => setSaveStatus(''), 3000);
        } catch (error) {
            setSaveStatus('Failed to save settings. Please try again.');
            console.error(error);
        } finally {
            setIsSaving(false);
        }
    };

    const handleTest = async () => {
        setTestStatus('Sending test message...');
        try {
            await api.whatsapp.send('✅ Notion OS Reminder Test - WhatsApp notifications are connected via Server!');
            setTestStatus('Test message sent! Check your WhatsApp.');
        } catch (error) {
            setTestStatus('Error: Failed to communicate with server.');
            console.error(error);
        }
    };

    const handleBriefing = async () => {
        setTestStatus('Sending Morning Briefing...');
        try {
            await api.whatsapp.sendBriefing();
            setTestStatus('Briefing sent!');
        } catch (error) {
            setTestStatus('Error sending briefing.');
        }
    };

    const handleReview = async () => {
        setTestStatus('Sending Evening Review...');
        try {
            await api.whatsapp.sendReview();
            setTestStatus('Review reminder sent!');
        } catch (error) {
            setTestStatus('Error sending review.');
        }
    };

    if (!isOpen) return null;

    return (
        <motion.div
            className="modal-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
        >
            <motion.div
                className="modal-content max-w-lg"
                initial={{ scale: 0.9, y: 20 }}
                animate={{ scale: 1, y: 0 }}
                exit={{ scale: 0.9, y: 20 }}
                onClick={e => e.stopPropagation()}
            >
                <div className="flex justify-between items-center mb-6">
                    <div className="flex items-center gap-3">
                        <div className="p-3 bg-green-100 rounded-xl">
                            <MessageCircle size={24} className="text-green-600" />
                        </div>
                        <div>
                            <h3 className="text-xl font-black">WhatsApp Integration</h3>
                            <p className="text-xs text-slate-500">Powered by Notion OS Server</p>
                        </div>
                    </div>
                    <button onClick={onClose} className="text-slate-400 hover:text-slate-600">
                        <X size={24} />
                    </button>
                </div>

                {/* Phone Number Configuration */}
                <div className="space-y-4 mb-6">
                    <div>
                        <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2 flex items-center gap-2">
                            <Phone size={14} /> WhatsApp Phone Number
                        </label>
                        <input
                            type="text"
                            value={whatsappPhone}
                            onChange={(e) => setWhatsappPhone(e.target.value)}
                            placeholder="+91 98765 43210"
                            className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl font-medium text-slate-700 focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all outline-none placeholder:text-slate-400"
                        />
                        <p className="text-xs text-slate-400 mt-1">Include country code (e.g., +91 for India). Messages will be sent using the system's API key.</p>
                    </div>

                    {/* Briefing Settings */}
                    <div className="border-t border-slate-200 pt-4">
                        <h5 className="text-sm font-bold text-slate-600 mb-3">🌞 Morning Briefing</h5>
                        <div className="space-y-3">
                            <label className="flex items-center gap-2">
                                <input
                                    type="checkbox"
                                    checked={briefingEnabled}
                                    onChange={(e) => setBriefingEnabled(e.target.checked)}
                                    className="rounded"
                                />
                                <span className="text-sm">Enable daily morning briefing</span>
                            </label>
                            <div>
                                <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Time</label>
                                <input
                                    type="time"
                                    value={briefingTime}
                                    onChange={(e) => setBriefingTime(e.target.value)}
                                    className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg font-medium text-slate-700 focus:ring-2 focus:ring-blue-500/10 focus:border-blue-500 outline-none"
                                />
                            </div>
                        </div>
                    </div>

                    {/* Review Settings */}
                    <div className="border-t border-slate-200 pt-4">
                        <h5 className="text-sm font-bold text-slate-600 mb-3">🌙 Evening Review</h5>
                        <div className="space-y-3">
                            <label className="flex items-center gap-2">
                                <input
                                    type="checkbox"
                                    checked={reviewEnabled}
                                    onChange={(e) => setReviewEnabled(e.target.checked)}
                                    className="rounded"
                                />
                                <span className="text-sm">Enable daily evening review</span>
                            </label>
                            <div>
                                <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Time</label>
                                <input
                                    type="time"
                                    value={reviewTime}
                                    onChange={(e) => setReviewTime(e.target.value)}
                                    className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg font-medium text-slate-700 focus:ring-2 focus:ring-blue-500/10 focus:border-blue-500 outline-none"
                                />
                            </div>
                        </div>
                    </div>

                    <button
                        onClick={handleSave}
                        disabled={isSaving}
                        className="w-full py-3 bg-blue-600 text-white rounded-xl font-bold hover:bg-blue-700 transition-all flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed"
                    >
                        <Save size={18} />
                        {isSaving ? 'Saving...' : 'Save Settings'}
                    </button>

                    {saveStatus && (
                        <div className={`p-3 rounded-xl text-center font-bold text-sm ${saveStatus.includes('Failed') ? 'bg-red-100 text-red-600' : 'bg-green-100 text-green-600'}`}>
                            {saveStatus}
                        </div>
                    )}
                </div>

                <div className="border-t border-slate-200 pt-6 mb-6">
                    <h4 className="text-sm font-bold text-slate-600 mb-4">Test & Actions</h4>
                    <div className="space-y-4">
                        <button onClick={handleTest} className="w-full py-4 bg-slate-100 text-slate-700 rounded-xl font-bold hover:bg-slate-200 transition-all flex items-center justify-center gap-2">
                            <MessageCircle size={18} /> Send Test Message
                        </button>

                        <div className="grid grid-cols-2 gap-4">
                            <button onClick={handleBriefing} className="py-4 bg-orange-50 text-orange-600 border border-orange-100 rounded-xl font-bold hover:bg-orange-100 transition-all">
                                🌞 Morning Briefing
                            </button>
                            <button onClick={handleReview} className="py-4 bg-indigo-50 text-indigo-600 border border-indigo-100 rounded-xl font-bold hover:bg-indigo-100 transition-all">
                                🌙 Evening Review
                            </button>
                        </div>
                    </div>
                </div>

                {testStatus && (
                    <div className={`mt-4 p-3 rounded-xl text-center font-bold text-sm ${testStatus.includes('Error') ? 'bg-red-100 text-red-600' : 'bg-green-100 text-green-600'}`}>
                        {testStatus}
                    </div>
                )}
            </motion.div>
        </motion.div>
    );
};

// --- Send WhatsApp Reminder Function ---
const sendWhatsAppReminder = async (event) => {
    try {
        const message = `🔔 Reminder: ${event.title}\n📅 ${event.date}\n⏰ ${event.time || 'All day'}${event.description ? '\n📝 ' + event.description : ''}`;
        await api.whatsapp.send(message);
    } catch (e) {
        console.error('Failed to send WhatsApp notification', e);
    }
};

const LogoutButton = () => {
    const { logout } = useAuth();
    return (
        <button
            onClick={logout}
            className="w-full flex items-center gap-3 p-3 rounded-xl hover:bg-red-50 text-slate-500 hover:text-red-600 transition-all font-bold"
        >
            <div className="p-1 rounded-lg bg-slate-100 group-hover:bg-red-100">
                <Settings size={16} className="rotate-90" />
            </div>
            Sign Out
        </button>
    );
};


const EvaluationGraph = ({ activities }) => {
    const data = useMemo(() => {
        const last30Days = Array(30).fill(0).map((_, i) => 0);

        activities.forEach(act => {
            act.progress.forEach((done, i) => {
                if (done && i < 30) last30Days[29 - i] += 1;
            });
        });

        const max = Math.max(...last30Days, 1);
        return last30Days.map(val => (val / max) * 100);
    }, [activities]);

    const points = data.map((val, i) => `${(i / 29) * 100},${100 - val}`).join(' ');

    return (
        <div className="graph-container">
            <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="w-full h-full" style={{ overflow: 'visible' }}>
                <defs>
                    <linearGradient id="gradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="var(--accent-blue)" stopOpacity="0.4" />
                        <stop offset="100%" stopColor="var(--accent-blue)" stopOpacity="0" />
                    </linearGradient>
                </defs>
                <motion.path
                    d={`M 0,100 L ${points} L 100,100 Z`}
                    fill="url(#gradient)"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 1 }}
                />
                <motion.polyline
                    fill="none"
                    stroke="var(--accent-blue)"
                    strokeWidth="3"
                    strokeLinecap="round"
                    points={points}
                    initial={{ pathLength: 0 }}
                    animate={{ pathLength: 1 }}
                    transition={{ duration: 1.5, ease: "easeOut" }}
                />
            </svg>
        </div>
    );
};

const AnalyticsView = ({ activities, calculateStats }) => {
    return (
        <div className="flex flex-col gap-10">
            <motion.div
                className="notion-card bg-white/80"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
            >
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-10 gap-6">
                    <div>
                        <h3 className="text-3xl font-black flex items-center gap-4">
                            <Activity size={32} className="text-accent-blue" />
                            Performance Valuation
                        </h3>
                        <p className="text-sm text-secondary mt-2 font-medium">Deep analysis of your consistency and momentum</p>
                    </div>
                    <div className="flex gap-6">
                        <div className="p-6 bg-blue-50 rounded-[32px] border border-blue-100 flex flex-col items-center justify-center min-w-[140px]">
                            <div className="text-4xl font-black text-accent-blue">{calculateStats.efficiency}%</div>
                            <div className="text-[10px] font-bold text-blue-400 uppercase tracking-[0.2em] mt-1">Efficiency</div>
                        </div>
                        <div className="p-6 bg-slate-50 rounded-[32px] border border-slate-100 flex flex-col items-center justify-center min-w-[140px]">
                            <div className="text-4xl font-black text-slate-700">{calculateStats.totalDone}</div>
                            <div className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em] mt-1">Completed</div>
                        </div>
                    </div>
                </div>
                <EvaluationGraph activities={activities} />
            </motion.div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                <div className="notion-card bg-indigo-50/50 border-indigo-100">
                    <div className="w-12 h-12 rounded-2xl bg-indigo-100 flex items-center justify-center text-indigo-600 mb-4">
                        <Target size={24} />
                    </div>
                    <h4 className="text-lg font-bold text-indigo-900">Active Streaks</h4>
                    <p className="text-3xl font-black text-indigo-600 mt-2">{calculateStats.activeCount}</p>
                    <p className="text-xs text-indigo-400 font-bold uppercase mt-1">Currently Tracking</p>
                </div>
                <div className="notion-card bg-emerald-50/50 border-emerald-100">
                    <div className="w-12 h-12 rounded-2xl bg-emerald-100 flex items-center justify-center text-emerald-600 mb-4">
                        <Zap size={24} />
                    </div>
                    <h4 className="text-lg font-bold text-emerald-900">Top Velocity</h4>
                    <p className="text-3xl font-black text-emerald-600 mt-2">{activities[0]?.name || '---'}</p>
                    <p className="text-xs text-emerald-400 font-bold uppercase mt-1">Highest Consistency</p>
                </div>
                <div className="notion-card bg-pink-50/50 border-pink-100">
                    <div className="w-12 h-12 rounded-2xl bg-pink-100 flex items-center justify-center text-pink-600 mb-4">
                        <Smile size={24} />
                    </div>
                    <h4 className="text-lg font-bold text-pink-900">Moral Index</h4>
                    <p className="text-3xl font-black text-pink-600 mt-2">Elevated</p>
                    <p className="text-xs text-pink-400 font-bold uppercase mt-1">Based on performance</p>
                </div>
            </div>
        </div>
    );
};

const NotesView = () => {
    const [notes, setNotes] = useState(() => JSON.parse(localStorage.getItem('local_notes') || '[]'));
    const [activeNote, setActiveNote] = useState(null);

    useEffect(() => {
        localStorage.setItem('local_notes', JSON.stringify(notes));
    }, [notes]);

    const addNote = () => {
        const newNote = { id: Date.now(), title: '', content: '', date: new Date().toLocaleDateString() };
        setNotes([newNote, ...notes]);
        setActiveNote(newNote);
    };

    return (
        <div className="flex h-[calc(100vh-280px)] gap-10">
            <div className="w-80 flex flex-col gap-6">
                <button
                    onClick={addNote}
                    className="w-full py-4 bg-slate-900 text-white rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-slate-800 transition-all shadow-lg shadow-slate-200"
                >
                    <Plus size={20} /> Create New Registry
                </button>
                <div className="flex flex-col gap-3 overflow-y-auto px-1 pb-10">
                    {notes.map(note => (
                        <motion.div
                            key={note.id}
                            onClick={() => setActiveNote(note)}
                            whileHover={{ x: 4 }}
                            className={`p-5 rounded-2xl cursor-pointer transition-all border-2 ${activeNote?.id === note.id ? 'bg-white border-blue-500 shadow-xl shadow-blue-50' : 'bg-white/50 border-transparent hover:bg-white hover:border-slate-200'}`}
                        >
                            <h4 className={`font-bold truncate text-lg ${activeNote?.id === note.id ? 'text-blue-600' : 'text-slate-700'}`}>
                                {note.title || 'Draft Registry'}
                            </h4>
                            <div className="flex items-center gap-2 mt-2 opacity-50">
                                <CalendarIcon size={12} />
                                <p className="text-[10px] font-bold uppercase tracking-wider">{note.date}</p>
                            </div>
                        </motion.div>
                    ))}
                    {notes.length === 0 && (
                        <div className="text-center py-10 opacity-20 font-bold italic">No registries yet.</div>
                    )}
                </div>
            </div>
            <div className="flex-1 min-w-0">
                <AnimatePresence mode="wait">
                    {activeNote ? (
                        <motion.div
                            key={activeNote.id}
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -20 }}
                            className="notion-card h-full flex flex-col gap-6 bg-white/80 p-10"
                        >
                            <div className="flex justify-between items-center">
                                <input
                                    className="text-4xl font-black bg-transparent border-none outline-none w-full placeholder:text-slate-200"
                                    placeholder="Registry Title"
                                    autoFocus
                                    value={activeNote.title}
                                    onChange={(e) => {
                                        const updated = notes.map(n => n.id === activeNote.id ? { ...n, title: e.target.value } : n);
                                        setNotes(updated);
                                        setActiveNote({ ...activeNote, title: e.target.value });
                                    }}
                                />
                                <button
                                    onClick={() => { setNotes(notes.filter(n => n.id !== activeNote.id)); setActiveNote(null); }}
                                    className="p-3 text-slate-300 hover:text-red-500 hover:bg-red-50 rounded-2xl transition-all"
                                    title="Delete Registry"
                                >
                                    <Trash2 size={24} />
                                </button>
                            </div>
                            <div className="h-px bg-slate-100" />
                            <textarea
                                className="flex-1 bg-transparent border-none outline-none resize-none text-xl leading-relaxed text-slate-600 placeholder:text-slate-200"
                                placeholder="Start documenting your thoughts..."
                                value={activeNote.content}
                                onChange={(e) => {
                                    const updated = notes.map(n => n.id === activeNote.id ? { ...n, content: e.target.value } : n);
                                    setNotes(updated);
                                    setActiveNote({ ...activeNote, content: e.target.value });
                                }}
                            />
                        </motion.div>
                    ) : (
                        <div className="h-full flex flex-col items-center justify-center text-slate-300 gap-4 opacity-50">
                            <BookOpen size={64} strokeWidth={1} />
                            <p className="font-bold text-xl italic text-center">Select a registry to view contents<br />or initialize a new one.</p>
                        </div>
                    )}
                </AnimatePresence>
            </div>
        </div>
    );
};

const CalendarView = () => {
    const [currDate, setCurrDate] = useState(new Date());
    const [events, setEvents] = useState(() => JSON.parse(localStorage.getItem('calendar_events') || '{}'));
    const [selectedDate, setSelectedDate] = useState(null);
    const [showModal, setShowModal] = useState(false);
    const [newEvent, setNewEvent] = useState({ title: '', time: '', description: '', reminder: '15' });

    const daysInMonth = new Date(currDate.getFullYear(), currDate.getMonth() + 1, 0).getDate();
    const firstDay = new Date(currDate.getFullYear(), currDate.getMonth(), 1).getDay();
    const today = new Date();

    const monthName = currDate.toLocaleString('default', { month: 'long' });
    const days = Array.from({ length: daysInMonth }, (_, i) => i + 1);

    useEffect(() => {
        localStorage.setItem('calendar_events', JSON.stringify(events));
    }, [events]);

    const handleDateClick = (day) => {
        const dateKey = `${currDate.getFullYear()}-${currDate.getMonth() + 1}-${day}`;
        setSelectedDate({ day, dateKey });
        setShowModal(true);
    };

    const handleAddEvent = async (e) => {
        e.preventDefault();
        if (!newEvent.title.trim()) return;

        const eventId = Date.now();
        const eventData = {
            id: eventId,
            ...newEvent,
            date: selectedDate.dateKey
        };

        const updatedEvents = { ...events };
        if (!updatedEvents[selectedDate.dateKey]) {
            updatedEvents[selectedDate.dateKey] = [];
        }
        updatedEvents[selectedDate.dateKey].push(eventData);

        setEvents(updatedEvents);
        setNewEvent({ title: '', time: '', description: '', reminder: '15' });
        setShowModal(false);

        // Send WhatsApp notification
        try {
            // Format date from dateKey (e.g., "2024-1-15" to "January 15, 2024")
            const [year, month, day] = selectedDate.dateKey.split('-');
            const eventDate = new Date(parseInt(year), parseInt(month) - 1, parseInt(day));
            const formattedDate = eventDate.toLocaleDateString('en-US', { 
                weekday: 'long', 
                year: 'numeric', 
                month: 'long', 
                day: 'numeric' 
            });

            let message = `📅 *New Timeline Event Added*\n\n`;
            message += `📌 *${eventData.title}*\n`;
            message += `📆 ${formattedDate}\n`;
            
            if (eventData.time) {
                message += `⏰ ${eventData.time}\n`;
            }
            
            if (eventData.description) {
                message += `📝 ${eventData.description}\n`;
            }
            
            if (eventData.reminder && eventData.reminder !== '0') {
                const reminderMinutes = parseInt(eventData.reminder);
                let reminderText = '';
                if (reminderMinutes === 1440) reminderText = '1 day before';
                else if (reminderMinutes >= 60) reminderText = `${reminderMinutes / 60} hour(s) before`;
                else reminderText = `${reminderMinutes} minute(s) before`;
                message += `🔔 Reminder: ${reminderText}\n`;
            }

            await api.whatsapp.send(message);
        } catch (error) {
            console.error('Failed to send WhatsApp notification for new event:', error);
            // Don't show error to user, just log it
        }
    };

    const handleDeleteEvent = (dateKey, eventId) => {
        const updatedEvents = { ...events };
        updatedEvents[dateKey] = updatedEvents[dateKey].filter(e => e.id !== eventId);
        if (updatedEvents[dateKey].length === 0) {
            delete updatedEvents[dateKey];
        }
        setEvents(updatedEvents);
    };

    const getEventsForDay = (day) => {
        const dateKey = `${currDate.getFullYear()}-${currDate.getMonth() + 1}-${day}`;
        return events[dateKey] || [];
    };


    return (
        <>
            <div className="flex flex-col gap-8 max-w-6xl mx-auto">
                {/* Header */}
                <div className="notion-card p-8 bg-gradient-to-r from-blue-50 to-indigo-50 border-blue-100">
                    <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
                        <div>
                            <div className="text-sm font-bold text-orange-600 uppercase tracking-wider mb-1">
                                {today.toLocaleDateString('en-US', { weekday: 'short' })}.
                            </div>
                            <div className="flex items-baseline gap-4">
                                <div className="text-6xl font-black text-slate-800">{today.getDate()}</div>
                                <div>
                                    <div className="text-3xl font-black text-orange-600">
                                        {today.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
                                    </div>
                                    <div className="text-sm font-medium text-slate-600 mt-1">Your Personal Timeline</div>
                                </div>
                            </div>
                        </div>

                        <div className="flex-1 w-full md:w-auto md:max-w-md bg-white/60 p-4 rounded-2xl border border-blue-200">
                            <h4 className="text-xs font-bold text-blue-500 uppercase tracking-widest mb-3 flex items-center gap-2">
                                <Clock size={12} /> Today's Schedule
                            </h4>
                            <div className="space-y-2 max-h-32 overflow-y-auto pr-1">
                                {(() => {
                                    const dateKey = `${today.getFullYear()}-${today.getMonth() + 1}-${today.getDate()}`;
                                    const todaysEvents = events[dateKey] || [];

                                    if (todaysEvents.length === 0) {
                                        return <p className="text-sm text-slate-400 italic">No events scheduled today</p>;
                                    }

                                    return todaysEvents.map(evt => (
                                        <div key={evt.id} className="flex gap-3 items-center p-2 bg-white rounded-xl border border-slate-100">
                                            <div className="w-1.5 h-8 bg-blue-500 rounded-full" />
                                            <div className="flex-1 min-w-0">
                                                <div className="font-bold text-slate-700 text-sm truncate">{evt.title}</div>
                                                <div className="text-xs text-slate-500 font-medium">{evt.time || 'All Day'}</div>
                                            </div>
                                        </div>
                                    ));
                                })()}
                            </div>
                        </div>
                    </div>
                </div>

                {/* Calendar Grid */}
                <div className="notion-card p-10 bg-white">
                    {/* Navigation */}
                    <div className="flex justify-between items-center mb-10">
                        <button
                            onClick={() => setCurrDate(new Date(currDate.setMonth(currDate.getMonth() - 1)))}
                            className="p-2 hover:bg-slate-100 rounded-xl transition-colors text-slate-600"
                        >
                            <ChevronLeft size={28} />
                        </button>
                        <div className="flex gap-6 items-center">
                            <h3 className="text-3xl font-black text-slate-800">{monthName}</h3>
                            <span className="text-2xl font-bold text-slate-400">{currDate.getFullYear()}</span>
                        </div>
                        <button
                            onClick={() => setCurrDate(new Date(currDate.setMonth(currDate.getMonth() + 1)))}
                            className="p-2 hover:bg-slate-100 rounded-xl transition-colors text-slate-600"
                        >
                            <ChevronRight size={28} />
                        </button>
                    </div>

                    {/* Calendar Grid */}
                    <div className="grid grid-cols-7 gap-2">
                        {/* Day Headers */}
                        {['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'].map((d, idx) => (
                            <div key={d} className={`text-center font-bold uppercase text-xs tracking-widest py-4 ${idx === 0 || idx === 6 ? 'text-blue-500' : 'text-slate-400'}`}>
                                {d}
                            </div>
                        ))}

                        {/* Empty cells for days before month starts */}
                        {Array(firstDay).fill(null).map((_, i) => <div key={`empty-${i}`} />)}

                        {/* Calendar Days */}
                        {days.map(d => {
                            const dayOfWeek = (firstDay + d - 1) % 7;
                            const isToday = d === today.getDate() && currDate.getMonth() === today.getMonth() && currDate.getFullYear() === today.getFullYear();
                            const dayEvents = getEventsForDay(d);
                            const hasEvents = dayEvents.length > 0;
                            const isSundayOrSaturday = dayOfWeek === 0 || dayOfWeek === 6;

                            return (
                                <motion.div
                                    key={d}
                                    whileHover={{ scale: 1.05 }}
                                    onClick={() => handleDateClick(d)}
                                    className={`aspect-square flex flex-col items-center justify-center text-3xl font-bold cursor-pointer transition-all relative rounded-2xl
                                        ${isToday
                                            ? 'bg-white border-3 border-orange-500 text-orange-600 shadow-lg'
                                            : hasEvents
                                                ? 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                                                : isSundayOrSaturday
                                                    ? 'text-blue-600 hover:bg-blue-50'
                                                    : 'text-slate-700 hover:bg-slate-50'}`}
                                >
                                    <span>{d}</span>
                                    {hasEvents && !isToday && (
                                        <div className="absolute bottom-2 w-2 h-2 rounded-full bg-emerald-500" />
                                    )}
                                </motion.div>
                            );
                        })}
                    </div>

                    {/* Legend */}
                    <div className="mt-10 pt-8 border-t border-slate-100 flex gap-8 items-center justify-center">
                        <div className="flex items-center gap-2">
                            <div className="w-4 h-4 rounded border-2 border-orange-500 bg-white" />
                            <span className="text-sm font-bold text-slate-600">Today</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <div className="w-4 h-4 rounded bg-emerald-50" />
                            <span className="text-sm font-bold text-slate-600">Has Events</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <div className="text-lg font-bold text-blue-600">S</div>
                            <span className="text-sm font-bold text-slate-600">Weekend</span>
                        </div>
                    </div>
                </div>
            </div>

            <AnimatePresence>
                {showModal && (
                    <motion.div
                        className="modal-overlay"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={() => setShowModal(false)}
                    >
                        <motion.div
                            className="modal-content max-w-2xl"
                            initial={{ scale: 0.9, y: 20 }}
                            animate={{ scale: 1, y: 0 }}
                            exit={{ scale: 0.9, y: 20 }}
                            onClick={e => e.stopPropagation()}
                        >
                            <div className="flex justify-between items-center mb-8">
                                <div>
                                    <h3 className="text-2xl font-black">Schedule Entry</h3>
                                    <p className="text-sm text-secondary mt-1">{monthName} {selectedDate?.day}, {currDate.getFullYear()}</p>
                                </div>
                                <button onClick={() => setShowModal(false)} className="text-slate-400 hover:text-slate-600">
                                    <X size={24} />
                                </button>
                            </div>

                            <form onSubmit={handleAddEvent} className="mb-6">
                                <div className="mb-6">
                                    <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">Event Title</label>
                                    <input
                                        type="text"
                                        className="styled-input"
                                        placeholder="e.g. Team Meeting"
                                        required
                                        value={newEvent.title}
                                        onChange={e => setNewEvent({ ...newEvent, title: e.target.value })}
                                    />
                                </div>
                                <div className="mb-6">
                                    <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">Time</label>
                                    <input
                                        type="time"
                                        className="styled-input"
                                        value={newEvent.time}
                                        onChange={e => setNewEvent({ ...newEvent, time: e.target.value })}
                                    />
                                </div>
                                <div className="mb-6">
                                    <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">Description (Optional)</label>
                                    <textarea
                                        className="styled-input resize-none"
                                        rows="2"
                                        placeholder="Add details..."
                                        value={newEvent.description}
                                        onChange={e => setNewEvent({ ...newEvent, description: e.target.value })}
                                    />
                                </div>
                                <div className="mb-8">
                                    <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2 flex items-center gap-2">
                                        <Bell size={14} /> Reminder
                                    </label>
                                    <select
                                        className="styled-input"
                                        value={newEvent.reminder}
                                        onChange={e => setNewEvent({ ...newEvent, reminder: e.target.value })}
                                    >
                                        <option value="0">No reminder</option>
                                        <option value="5">5 minutes before</option>
                                        <option value="15">15 minutes before</option>
                                        <option value="30">30 minutes before</option>
                                        <option value="60">1 hour before</option>
                                        <option value="1440">1 day before</option>
                                    </select>
                                </div>
                                <button type="submit" className="btn-primary flex items-center justify-center gap-2">
                                    <CalendarIcon size={18} /> Add to Schedule
                                </button>
                            </form>

                            {selectedDate && getEventsForDay(selectedDate.day).length > 0 && (
                                <div>
                                    <h4 className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-4">Scheduled Events</h4>
                                    <div className="flex flex-col gap-3 max-h-60 overflow-y-auto">
                                        {getEventsForDay(selectedDate.day).map(event => (
                                            <motion.div
                                                key={event.id}
                                                initial={{ opacity: 0, x: -10 }}
                                                animate={{ opacity: 1, x: 0 }}
                                                className="p-4 bg-slate-50 rounded-2xl flex justify-between items-start group"
                                            >
                                                <div className="flex-1">
                                                    <div className="flex items-center gap-3 mb-2">
                                                        {event.time && (
                                                            <span className="text-xs font-bold text-blue-500 bg-blue-50 px-3 py-1 rounded-full">
                                                                {event.time}
                                                            </span>
                                                        )}
                                                        <h5 className="font-bold text-slate-700">{event.title}</h5>
                                                    </div>
                                                    {event.description && (
                                                        <p className="text-sm text-slate-500">{event.description}</p>
                                                    )}
                                                </div>
                                                <button
                                                    onClick={() => handleDeleteEvent(selectedDate.dateKey, event.id)}
                                                    className="p-2 text-slate-300 hover:text-red-500 hover:bg-red-50 rounded-xl opacity-0 group-hover:opacity-100 transition-all"
                                                >
                                                    <Trash2 size={18} />
                                                </button>
                                            </motion.div>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </>
    );
};

const TasksView = () => {
    const [tasks, setTasks] = useState(() => JSON.parse(localStorage.getItem('local_tasks') || '[]'));
    const [newTask, setNewTask] = useState('');

    useEffect(() => {
        localStorage.setItem('local_tasks', JSON.stringify(tasks));
    }, [tasks]);

    const addTask = (e) => {
        e.preventDefault();
        if (!newTask.trim()) return;
        setTasks([{ id: Date.now(), text: newTask, completed: false }, ...tasks]);
        setNewTask('');
    };

    return (
        <div className="max-w-4xl mx-auto flex flex-col gap-10">
            <motion.form
                onSubmit={addTask}
                className="notion-card p-6 flex gap-4 items-center bg-white/40 ring-1 ring-slate-200/50"
                whileFocus={{ scale: 1.01 }}
            >
                <div className="p-3 bg-blue-50 rounded-xl text-blue-600">
                    <Plus size={20} />
                </div>
                <input
                    className="flex-1 bg-transparent border-none outline-none text-xl font-semibold placeholder:text-slate-300"
                    placeholder="Capture a new objective..."
                    value={newTask}
                    onChange={(e) => setNewTask(e.target.value)}
                />
                <button type="submit" className="px-6 py-2.5 bg-slate-900 text-white rounded-xl font-bold text-sm hover:bg-slate-800 transition-colors">
                    Add Task
                </button>
            </motion.form>

            <div className="flex flex-col gap-4">
                <AnimatePresence mode="popLayout">
                    {tasks.map((task, idx) => (
                        <motion.div
                            key={task.id}
                            layout
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.95 }}
                            transition={{ delay: idx * 0.05 }}
                            className="notion-card p-6 flex items-center justify-between group hover:border-blue-200/50 bg-white/60"
                        >
                            <div className="flex items-center gap-5">
                                <button
                                    onClick={() => setTasks(tasks.map(t => t.id === task.id ? { ...t, completed: !t.completed } : t))}
                                    className={`w-7 h-7 rounded-full border-2 flex items-center justify-center transition-all ${task.completed ? 'bg-emerald-500 border-emerald-500 text-white' : 'border-slate-200 hover:border-blue-400'}`}
                                >
                                    {task.completed && <CheckSquare size={16} />}
                                </button>
                                <span className={`text-xl font-medium tracking-tight ${task.completed ? 'text-slate-300 line-through' : 'text-slate-700'}`}>
                                    {task.text}
                                </span>
                            </div>
                            <button
                                onClick={() => setTasks(tasks.filter(t => t.id !== task.id))}
                                className="p-2 text-slate-300 hover:text-red-500 hover:bg-red-50 rounded-xl opacity-0 group-hover:opacity-100 transition-all"
                            >
                                <Trash2 size={20} />
                            </button>
                        </motion.div>
                    ))}
                    {tasks.length === 0 && (
                        <div className="text-center py-20 opacity-30 font-bold text-2xl italic">
                            No objectives found. Start fresh.
                        </div>
                    )}
                </AnimatePresence>
            </div>
        </div>
    );
};

// --- Main App ---

const Sidebar = ({ activeTab, setActiveTab, isOpen, setIsOpen, user }) => (
    <div className={`sidebar ${isOpen ? 'open' : ''} flex-col`}>
        <div className="flex items-center justify-between mb-10 px-2">
            <div className="flex items-center gap-3">
                <div className="p-2.5 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-xl text-white shadow-lg shadow-blue-200">
                    <Zap size={22} fill="currentColor" />
                </div>
                <h1 className="text-xl font-bold tracking-tight">Notion OS</h1>
            </div>
            <button onClick={() => setIsOpen(false)} className="lg:hidden p-2 text-gray-400">
                <X size={20} />
            </button>
        </div>

        <nav className="flex flex-col gap-1">
            {[
                { name: 'Dashboard', icon: Home },
                { name: 'Analytics', icon: BarChart2 },
                { name: 'Tasks', icon: CheckSquare },
                { name: 'Notes', icon: FileText },
                { name: 'Schedule', icon: CalendarIcon }
            ].map((item) => {
                let displayName = item.name;
                if (item.name === 'Tasks') displayName = 'Objectives';
                if (item.name === 'Notes') displayName = 'Registries';
                if (item.name === 'Schedule') displayName = 'Timeline';
                if (item.name === 'Analytics') displayName = 'Insights';

                return (
                    <div
                        key={item.name}
                        className={`nav-item ${activeTab === item.name ? 'active' : ''}`}
                        onClick={() => {
                            setActiveTab(item.name);
                            setIsOpen(false);
                        }}
                    >
                        <item.icon size={20} /> {displayName}
                    </div>
                );
            })}

            {user?.isAdmin && (
                <div
                    className={`nav-item ${activeTab === 'Admin' ? 'active' : ''}`}
                    onClick={() => {
                        setActiveTab('Admin');
                        setIsOpen(false);
                    }}
                >
                    <Shield size={20} /> Admin
                </div>
            )}

        </nav>

        <div className="mt-auto pt-6 border-t border-slate-100 space-y-2">
            <LogoutButton />
            <div
                className="nav-item text-slate-500 hover:text-green-600 hover:bg-green-50 transition-colors"
                onClick={() => {
                    setIsOpen(false);
                    // Open settings modal
                    if (window.openWhatsAppSettings) window.openWhatsAppSettings();
                }}
            >
                <Settings size={20} /> Settings
            </div>
        </div>
    </div>
);

const Dashboard = () => {
    const { user } = useAuth();
    const [activeTab, setActiveTab] = useState('Dashboard');
    const [message, setMessage] = useState(null);
    const [showAddModal, setShowAddModal] = useState(false);
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);
    const [newActivity, setNewActivity] = useState({ name: '', days: '' });
    const [liveTime, setLiveTime] = useState(new Date());

    const [isMobile, setIsMobile] = useState(window.innerWidth < 1024);

    useEffect(() => {
        const handleResize = () => setIsMobile(window.innerWidth < 1024);
        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
    }, []);

    const [activities, setActivities] = useState([
        { id: 1, name: 'Deep Work', days: 21, progress: Array(21).fill(false).map(() => Math.random() > 0.5) },
        { id: 2, name: 'Morning Routine', days: 30, progress: Array(30).fill(false).map(() => Math.random() > 0.3) },
        { id: 3, name: 'Gym Session', days: 12, progress: Array(12).fill(false).map(() => Math.random() > 0.6) }
    ]);

    // Reminder State
    const [notifications, setNotifications] = useState([]);
    const [showWhatsAppSettings, setShowWhatsAppSettings] = useState(false);

    // Expose settings opener
    useEffect(() => {
        window.openWhatsAppSettings = () => setShowWhatsAppSettings(true);
    }, []);

    const barColors = ['var(--accent-blue)', 'var(--accent-purple)', 'var(--accent-pink)', 'var(--accent-teal)', 'var(--accent-orange)'];

    // Check for reminders every 30 seconds
    useEffect(() => {
        const checkReminders = () => {
            const events = JSON.parse(localStorage.getItem('calendar_events') || '{}');
            const now = new Date();
            const showedReminders = JSON.parse(localStorage.getItem('shown_reminders') || '[]');

            Object.values(events).flat().forEach(event => {
                if (!event.time || !event.reminder || event.reminder === '0') return;

                const [hours, minutes] = event.time.split(':');
                const eventDate = new Date(event.date);
                eventDate.setHours(parseInt(hours), parseInt(minutes), 0);

                const reminderTime = new Date(eventDate.getTime() - parseInt(event.reminder) * 60000);
                const reminderId = `${event.id}_${event.reminder}`;

                // If it's time for reminder (within last minute) and hasn't been shown
                if (now >= reminderTime && now < eventDate && !showedReminders.includes(reminderId)) {
                    // Add in-app notification
                    setNotifications(prev => [...prev, {
                        id: Date.now(),
                        title: `Upcoming: ${event.title}`,
                        time: event.time,
                        date: event.date,
                        description: event.description || ''
                    }]);

                    // Send WhatsApp
                    sendWhatsAppReminder(event);

                    // Mark as shown
                    showedReminders.push(reminderId);
                    localStorage.setItem('shown_reminders', JSON.stringify(showedReminders));

                    // Play sound
                    try {
                        const audio = new Audio('https://assets.mixkit.co/active_storage/sfx/2869/2869-preview.mp3');
                        audio.play();
                    } catch (e) { }
                }
            });
        };

        const timer = setInterval(() => {
            setLiveTime(new Date());
            checkReminders();
        }, 30000); // Check every 30s

        checkReminders(); // Initial check

        return () => clearInterval(timer);
    }, []);

    const handleAddActivity = (e) => {
        e.preventDefault();
        const activity = {
            id: Date.now(),
            name: newActivity.name,
            days: Math.min(parseInt(newActivity.days) || 7, 30),
            progress: Array(Math.min(parseInt(newActivity.days) || 7, 30)).fill(false)
        };
        const updated = [...activities, activity];
        setActivities(updated);
        localStorage.setItem('local_activities', JSON.stringify(updated));
        setShowAddModal(false);
        setNewActivity({ name: '', days: '' });
        showNotification('Activity initialized');
    };

    const toggleActivityDay = (activityId, dayIndex) => {
        const updated = activities.map(act => {
            if (act.id === activityId) {
                const newProgress = [...act.progress];
                newProgress[dayIndex] = !newProgress[dayIndex];
                return { ...act, progress: newProgress };
            }
            return act;
        });
        setActivities(updated);
        localStorage.setItem('local_activities', JSON.stringify(updated));
    };

    const handleDeleteActivity = (id) => {
        const updated = activities.filter(act => act.id !== id);
        setActivities(updated);
        localStorage.setItem('local_activities', JSON.stringify(updated));
        showNotification('Activity removed');
    };

    const showNotification = (text) => {
        setMessage({ text, type: 'success' });
        setTimeout(() => setMessage(null), 3000);
    };

    const calculateStats = useMemo(() => {
        const totalPossible = activities.reduce((acc, curr) => acc + curr.days, 0);
        const totalDone = activities.reduce((acc, curr) => acc + curr.progress.filter(v => v).length, 0);
        const efficiency = totalPossible ? Math.round((totalDone / totalPossible) * 100) : 0;

        return { efficiency, totalDone, activeCount: activities.length };
    }, [activities]);

    const renderContent = () => {
        switch (activeTab) {
            case 'Notes': return <NotesView />;
            case 'Schedule': return <CalendarView />;
            case 'Tasks': return <TasksView />;
            case 'Analytics': return <AnalyticsView activities={activities} calculateStats={calculateStats} />;
            case 'Admin': return <AdminDashboard />;
            default: return (
                <div className="dashboard-grid">
                    <div className="span-8 flex flex-col gap-8">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                            {activities.map((act, idx) => (
                                <motion.div
                                    key={act.id}
                                    className="notion-card"
                                    initial={{ opacity: 0, scale: 0.95 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    transition={{ delay: idx * 0.1 }}
                                >
                                    <div className="flex justify-between items-start mb-6">
                                        <div>
                                            <h4 className="text-lg font-bold text-primary">{act.name}</h4>
                                            <p className="text-xs text-secondary font-medium">{act.progress.filter(d => d).length}/{act.days} Days Complete</p>
                                        </div>
                                        <button onClick={() => handleDeleteActivity(act.id)} className="p-2 hover:bg-red-50 text-red-200 hover:text-red-500 rounded-xl transition-all">
                                            <Trash2 size={18} />
                                        </button>
                                    </div>
                                    <div className="progress-grid" style={{ '--days': act.days }}>
                                        {act.progress.map((done, dayIdx) => (
                                            <div
                                                key={dayIdx}
                                                className={`day-box ${done ? 'done' : ''}`}
                                                style={{
                                                    '--active-color': barColors[idx % barColors.length],
                                                    '--active-blend': `${barColors[idx % barColors.length]}33`
                                                }}
                                                onClick={() => toggleActivityDay(act.id, dayIdx)}
                                            />
                                        ))}
                                    </div>
                                </motion.div>
                            ))}
                        </div>
                    </div>

                    <div className="span-4 flex flex-col gap-8">
                        <motion.div
                            className="notion-card bg-indigo-600 text-white overflow-hidden relative"
                            style={{ background: 'linear-gradient(145deg, var(--accent-indigo), var(--accent-purple))' }}
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                        >
                            <div className="relative z-10">
                                <h3 className="text-xl font-bold mb-6 flex items-center gap-3">
                                    <Target size={24} /> Today's Focus
                                </h3>
                                <div className="space-y-6">
                                    <div className="p-5 bg-white/10 rounded-2xl backdrop-blur-xl border border-white/20">
                                        <div className="text-xs opacity-70 uppercase font-bold tracking-widest mb-1">Current Streak</div>
                                        <div className="text-4xl font-black">12 Days</div>
                                    </div>
                                    <button
                                        onClick={() => setShowAddModal(true)}
                                        className="w-full py-4 bg-white text-indigo-600 font-bold rounded-2xl shadow-xl hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center gap-2"
                                    >
                                        <Plus size={20} /> New Activity
                                    </button>
                                </div>
                            </div>
                            <div className="absolute -bottom-10 -right-10 w-40 h-40 bg-white/10 rounded-full blur-3xl" />
                        </motion.div>

                        <div className="notion-card">
                            <h3 className="text-lg font-bold mb-6 flex items-center gap-2">
                                <CalendarIcon size={18} className="text-orange-500" />
                                Today's Schedule
                            </h3>
                            <div className="space-y-3">
                                {(() => {
                                    const today = new Date();
                                    const dateKey = `${today.getFullYear()}-${today.getMonth() + 1}-${today.getDate()}`;
                                    const events = JSON.parse(localStorage.getItem('calendar_events') || '{}');
                                    const todayEvents = events[dateKey] || [];
                                    if (todayEvents.length === 0) {
                                        return <p className="text-sm text-slate-400 italic">No events scheduled for today</p>;
                                    }
                                    return todayEvents.slice(0, 3).map(event => (
                                        <div key={event.id} className="p-3 bg-orange-50 rounded-xl border border-orange-100">
                                            <div className="flex items-center gap-2">
                                                {event.time && <span className="text-xs font-bold text-orange-600">{event.time}</span>}
                                                <span className="font-bold text-slate-700 text-sm">{event.title}</span>
                                            </div>
                                        </div>
                                    ));
                                })()}
                            </div>
                        </div>

                        <div className="notion-card">
                            <h3 className="text-lg font-bold mb-6 flex items-center gap-2">
                                <CheckSquare size={18} className="text-emerald-500" />
                                Today's Tasks
                            </h3>
                            <div className="space-y-3">
                                {(() => {
                                    const tasks = JSON.parse(localStorage.getItem('local_tasks') || '[]');
                                    const pendingTasks = tasks.filter(t => !t.completed).slice(0, 4);
                                    if (pendingTasks.length === 0) {
                                        return <p className="text-sm text-slate-400 italic">All tasks completed!</p>;
                                    }
                                    return pendingTasks.map(task => (
                                        <div key={task.id} className="p-3 bg-emerald-50 rounded-xl border border-emerald-100 flex items-center gap-3">
                                            <div className="w-4 h-4 rounded-full border-2 border-emerald-400" />
                                            <span className="font-medium text-slate-700 text-sm">{task.text}</span>
                                        </div>
                                    ));
                                })()}
                            </div>
                        </div>

                        <div className="notion-card">
                            <h3 className="text-lg font-bold mb-6 flex items-center gap-2">
                                <FileText size={18} className="text-blue-500" />
                                Recent Notes
                            </h3>
                            <div className="space-y-3">
                                {(() => {
                                    const notes = JSON.parse(localStorage.getItem('local_notes') || '[]');
                                    if (notes.length === 0) {
                                        return <p className="text-sm text-slate-400 italic">No notes yet</p>;
                                    }
                                    return notes.slice(0, 3).map(note => (
                                        <div key={note.id} className="p-3 bg-blue-50 rounded-xl border border-blue-100">
                                            <div className="font-bold text-slate-700 text-sm">{note.title || 'Untitled'}</div>
                                            <div className="text-xs text-slate-500 mt-1 line-clamp-2">{note.content?.slice(0, 60) || 'Empty note'}...</div>
                                        </div>
                                    ));
                                })()}
                            </div>
                        </div>
                    </div>
                </div>
            );
        }
    };

    return (
        <div className="app-container">
            <ReminderNotification
                notifications={notifications}
                onDismiss={id => setNotifications(prev => prev.filter(n => n.id !== id))}
                onDismissAll={() => setNotifications([])}
            />

            <WhatsAppSettings
                isOpen={showWhatsAppSettings}
                onClose={() => setShowWhatsAppSettings(false)}
            />

            {isMobile ? (
                <>
                    <main className="main-content">
                        <header className="mb-10 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                            <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}>
                                <h2 className="h-xl mb-4">{activeTab}</h2>
                                <p className="text-secondary font-bold uppercase tracking-[0.2em] text-[10px]">
                                    {liveTime.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })} • {liveTime.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
                                </p>
                            </motion.div>
                        </header>

                        <div className="flex-1 overflow-visible">
                            {renderContent()}
                        </div>
                    </main>

                    <BottomNav activeTab={activeTab} setActiveTab={setActiveTab} />
                </>
            ) : (
                <>
                    <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} isOpen={isSidebarOpen} setIsOpen={setIsSidebarOpen} user={user} />

                    {isSidebarOpen && <div className="sidebar-overlay" onClick={() => setIsSidebarOpen(false)} />}

                    <header className="mobile-header">
                        <div className="flex items-center gap-2"><Zap size={20} className="text-blue-600" /><span className="font-bold">Notion OS</span></div>
                        <button onClick={() => setIsSidebarOpen(true)} className="p-2 bg-slate-100 rounded-lg"><Menu size={20} /></button>
                    </header>

                    <main className="main-content">
                        <header className="mb-10 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                            <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}>
                                <h2 className="h-xl mb-4">{activeTab}</h2>
                                <p className="text-secondary font-bold uppercase tracking-[0.2em] text-[10px]">
                                    {liveTime.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })} • {liveTime.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
                                </p>
                            </motion.div>
                        </header>

                        <div className="flex-1 overflow-visible">
                            {renderContent()}
                        </div>
                    </main>
                </>
            )}

            <AnimatePresence>
                {showAddModal && (
                    <motion.div className="modal-overlay" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setShowAddModal(false)}>
                        <motion.div className="modal-content" initial={{ scale: 0.9, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.9, y: 20 }} onClick={e => e.stopPropagation()}>
                            <div className="flex justify-between items-center mb-8">
                                <h3 className="text-2xl font-black">New Momentum</h3>
                                <button onClick={() => setShowAddModal(false)} className="text-slate-400 hover:text-slate-600"><X size={24} /></button>
                            </div>
                            <form onSubmit={handleAddActivity}>
                                <div className="mb-6">
                                    <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">Activity Name</label>
                                    <input type="text" className="styled-input" placeholder="e.g. Morning Meditation" required value={newActivity.name} onChange={e => setNewActivity({ ...newActivity, name: e.target.value })} />
                                </div>
                                <div className="mb-8">
                                    <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">Duration (1-30 Days)</label>
                                    <input type="number" min="1" max="30" className="styled-input" required value={newActivity.days} onChange={e => setNewActivity({ ...newActivity, days: e.target.value })} />
                                </div>
                                <button type="submit" className="btn-primary">Initialize Streak</button>
                            </form>
                        </motion.div>
                    </motion.div>
                )}
                {message && (
                    <motion.div initial={{ opacity: 0, y: 50 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="fixed bottom-10 right-10 p-5 px-8 rounded-2xl shadow-2xl font-bold text-white bg-slate-900 border border-slate-800 z-[2000] flex items-center gap-3">
                        <Zap size={18} className="text-blue-400" />{message.text}
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

// --- App Wrapper with Routing ---
// --- App Wrapper with Routing ---
const AppContent = () => {
    const { isAuthenticated, loading } = useAuth();
    const [isSignup, setIsSignup] = useState(false);
    const [view, setView] = useState('dashboard'); // To switch between dashboard and admin

    console.log('AppContent Render:', { isAuthenticated, loading, isSignup });

    if (loading) {
        return (
            <div className="flex h-screen items-center justify-center bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 relative overflow-hidden">
                {/* Animated Background */}
                <div className="absolute top-[-20%] left-[-10%] w-[500px] h-[500px] bg-blue-400/20 rounded-full blur-[120px] animate-pulse" />
                <div className="absolute bottom-[-10%] right-[-10%] w-[400px] h-[400px] bg-purple-400/20 rounded-full blur-[100px] animate-pulse" style={{ animationDelay: '1s' }} />
                
                <div className="relative z-10 flex flex-col items-center gap-6">
                    <div className="relative">
                        <div className="w-16 h-16 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin"></div>
                        <div className="absolute inset-0 w-16 h-16 border-4 border-purple-200 border-t-purple-600 rounded-full animate-spin" style={{ animationDirection: 'reverse', animationDuration: '1.5s' }}></div>
                    </div>
                    <p className="text-slate-600 font-semibold text-lg animate-pulse">Loading...</p>
                </div>
            </div>
        );
    }

    if (isAuthenticated) {
        return <Dashboard />;
    }

    if (isSignup) {
        return (
            <div className="relative">
                <button
                    onClick={() => setIsSignup(false)}
                    className="absolute top-8 left-8 p-2 bg-white rounded-xl shadow-md z-10 font-bold text-xs text-slate-500 uppercase tracking-widest hover:bg-slate-50"
                >
                    &larr; Back to Login
                </button>
                <Signup />
                <div className="absolute bottom-8 w-full text-center">
                    <button onClick={() => setIsSignup(false)} className="text-indigo-600 font-bold hover:underline">
                        Sign In instead
                    </button>
                </div>
            </div>
        );
    }

    // Default to Login
    return (
        <div className="relative">
            <Login />
            <div className="absolute bottom-16 w-full text-center">
                <button onClick={() => setIsSignup(true)} className="text-blue-600 font-bold hover:underline">
                    Create new account
                </button>
            </div>
        </div>
    );
};

const BottomNav = ({ activeTab, setActiveTab }) => (
    <nav className="bottom-nav">
        {[
            { name: 'Dashboard', icon: Home },
            { name: 'Analytics', icon: BarChart2 },
            { name: 'Tasks', icon: CheckSquare },
            { name: 'Notes', icon: FileText },
            { name: 'Schedule', icon: CalendarIcon }
        ].map((item) => {
            let displayName = item.name;
            if (item.name === 'Tasks') displayName = 'Objectives';
            if (item.name === 'Notes') displayName = 'Registries';
            if (item.name === 'Schedule') displayName = 'Timeline';

            return (
                <button
                    key={item.name}
                    className={`bottom-nav-item ${activeTab === item.name ? 'active' : ''}`}
                    onClick={() => setActiveTab(item.name)}
                >
                    <item.icon size={20} />
                    <span>{displayName}</span>
                </button>
            );
        })}
    </nav>
);

const App = () => {
    return (
        <AuthProvider>
            <AppContent />
        </AuthProvider>
    );
};

export default App;
