import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';
import { Trash2, UserPlus, Shield, User, Search, RefreshCw, X, Check } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import '../css/pages/AdminDashboard.css';

const AdminDashboard = () => {
    const { token, user } = useAuth();
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [showAddModal, setShowAddModal] = useState(false);

    // Add User Form State
    const [newUser, setNewUser] = useState({ email: '', password: '', phone: '', isAdmin: false });
    const [addError, setAddError] = useState('');
    const [addLoading, setAddLoading] = useState(false);

    useEffect(() => {
        fetchUsers();
    }, []);

    const fetchUsers = async () => {
        setLoading(true);
        try {
            const res = await axios.get('http://localhost:5001/api/auth/users', {
                headers: { 'x-auth-token': token }
            });
            setUsers(res.data);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const deleteUser = async (id) => {
        if (!window.confirm('Are you sure you want to delete this user?')) return;
        try {
            await axios.delete(`http://localhost:5001/api/auth/users/${id}`, {
                headers: { 'x-auth-token': token }
            });
            setUsers(users.filter(u => u._id !== id));
        } catch (err) {
            alert('Failed to delete user');
        }
    };

    const handleAddUser = async (e) => {
        e.preventDefault();
        setAddLoading(true);
        setAddError('');
        try {
            // Using the regular register route, but we might need a specific admin-create route if we want to set isAdmin directly
            // For now, let's use the register route and maybe update the user after if needed, 
            // OR we can create a new route /api/auth/create-user that is admin protected.
            // Let's stick to the register route for simplicity, but wait... register logs you in! 
            // We need a specific route for admins to add users without logging in as them.
            // I'll assume we can use the same register logic but I'll add a specific route in backend quickly or just use axios cleanly
            // Actually, the best way for now without changing backend too much:
            // Use the register endpoint but we need to handle the token response (ignore it).
            // BUT register route checks if user exists.

            await axios.post('http://localhost:5001/api/auth/register', newUser);
            setShowAddModal(false);
            setNewUser({ email: '', password: '', phone: '', isAdmin: false });
            fetchUsers();
        } catch (err) {
            setAddError(err.response?.data?.msg || 'Failed to add user');
        } finally {
            setAddLoading(false);
        }
    };

    const filteredUsers = users.filter(u =>
        u.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (u.phone && u.phone.includes(searchTerm))
    );

    return (
        <div className="admin-dashboard">
            <motion.div 
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                className="admin-header"
            >
                <div className="admin-header-content">
                    <h1>Admin Dashboard</h1>
                    <p>Manage users and system access</p>
                </div>
                <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => setShowAddModal(true)}
                    className="admin-add-button"
                >
                    <UserPlus size={20} /> Add User
                </motion.button>
            </motion.div>

            {/* Search and Stats Bar */}
            <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="search-stats-bar"
            >
                <div className="search-container">
                    <Search className="search-icon" size={20} />
                    <input
                        type="text"
                        placeholder="Search users..."
                        className="search-input"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
                <div className="stats-section">
                    <div className="stats-info">
                        <div className="stats-label">Total Users</div>
                        <div className="stats-value">{users.length}</div>
                    </div>
                </div>
                <button onClick={fetchUsers} className="refresh-button">
                    <RefreshCw size={20} className={`refresh-icon ${loading ? 'spinning' : ''}`} />
                </button>
            </motion.div>

            {/* Users Table */}
            <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="users-table-container"
            >
                <table className="users-table">
                    <thead className="table-header">
                        <tr>
                            <th>User</th>
                            <th>Role</th>
                            <th>Joined</th>
                            <th className="text-right">Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        <AnimatePresence>
                            {filteredUsers.map(u => (
                                <motion.tr
                                    key={u._id}
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    exit={{ opacity: 0 }}
                                    className="table-row"
                                >
                                    <td className="table-cell">
                                        <div className="user-info">
                                            <div className={`user-avatar ${u.isAdmin ? 'admin' : 'regular'}`}>
                                                {u.email[0].toUpperCase()}
                                            </div>
                                            <div className="user-details">
                                                <div className="user-email">{u.email}</div>
                                                <div className="user-phone">{u.phone || 'No phone'}</div>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="table-cell">
                                        {u.isAdmin ? (
                                            <span className="role-badge admin">
                                                <Shield size={12} /> Admin
                                            </span>
                                        ) : (
                                            <span className="role-badge user">
                                                <User size={12} /> User
                                            </span>
                                        )}
                                    </td>
                                    <td className="table-cell">
                                        <div className="date-text">
                                            {new Date(u.createdAt).toLocaleDateString()}
                                        </div>
                                    </td>
                                    <td className="table-cell" style={{ textAlign: 'right' }}>
                                        <button
                                            onClick={() => deleteUser(u._id)}
                                            disabled={u._id === user?._id}
                                            className="action-button"
                                        >
                                            <Trash2 size={18} />
                                        </button>
                                    </td>
                                </motion.tr>
                            ))}
                        </AnimatePresence>
                    </tbody>
                </table>
                {!loading && filteredUsers.length === 0 && (
                    <div className="empty-state">
                        No users found matching your search.
                    </div>
                )}
            </motion.div>

            {/* Add User Modal */}
            <AnimatePresence>
                {showAddModal && (
                    <div className="modal-overlay">
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            className="modal-backdrop"
                            onClick={() => setShowAddModal(false)}
                        />
                        <motion.div
                            initial={{ opacity: 0, scale: 0.9, y: 20 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.9, y: 20 }}
                            className="modal-content"
                        >
                            <div className="modal-header">
                                <h2 className="modal-title">Add New User</h2>
                                <button onClick={() => setShowAddModal(false)} className="modal-close-button">
                                    <X size={20} style={{ color: '#94a3b8' }} />
                                </button>
                            </div>

                            {addError && (
                                <div className="modal-error">
                                    {addError}
                                </div>
                            )}

                            <form onSubmit={handleAddUser} className="modal-form">
                                <div className="form-group">
                                    <label className="form-label">Email</label>
                                    <input
                                        type="email"
                                        required
                                        className="modal-input"
                                        value={newUser.email}
                                        onChange={e => setNewUser({ ...newUser, email: e.target.value })}
                                        placeholder="user@example.com"
                                    />
                                </div>
                                <div className="form-group">
                                    <label className="form-label">Password</label>
                                    <input
                                        type="password"
                                        required
                                        className="modal-input"
                                        value={newUser.password}
                                        onChange={e => setNewUser({ ...newUser, password: e.target.value })}
                                        placeholder="••••••••"
                                    />
                                </div>
                                <div className="form-group">
                                    <label className="form-label">Phone (Optional)</label>
                                    <input
                                        type="text"
                                        className="modal-input"
                                        value={newUser.phone}
                                        onChange={e => setNewUser({ ...newUser, phone: e.target.value })}
                                        placeholder="+91..."
                                    />
                                </div>

                                <button
                                    type="submit"
                                    disabled={addLoading}
                                    className="modal-submit-button"
                                >
                                    {addLoading ? (
                                        <div className="spinner" />
                                    ) : (
                                        <>
                                            <UserPlus size={18} /> Create User
                                        </>
                                    )}
                                </button>
                            </form>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default AdminDashboard;
