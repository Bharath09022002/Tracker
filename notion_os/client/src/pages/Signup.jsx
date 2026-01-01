import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { motion } from 'framer-motion';
import { UserPlus, Mail, Lock, Phone, ArrowRight, ShieldCheck } from 'lucide-react';
import '../css/pages/Signup.css';

const Signup = () => {
    const { register } = useAuth();
    const [formData, setFormData] = useState({ email: '', password: '', phone: '' });
    const [localError, setLocalError] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const { email, password, phone } = formData;

    const onChange = e => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
        if (localError) setLocalError('');
    };

    const onSubmit = async e => {
        e.preventDefault();

        // Basic Validation
        if (!email || !password) {
            setLocalError('Email and Password are required');
            return;
        }

        setIsLoading(true);
        try {
            await register({ email, password, phone });
        } catch (err) {
            setLocalError(err.response?.data?.msg || 'Registration Failed');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="signup-container">
            {/* Animated Background Orbs */}
            <div className="signup-background-orb-1" />
            <div className="signup-background-orb-2" />
            <div className="signup-background-orb-3" />
            
            {/* Decorative Grid Pattern */}
            <div className="signup-grid-pattern" />

            <motion.div
                initial={{ opacity: 0, y: 20, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ duration: 0.5, ease: "easeOut" }}
                className="signup-card"
            >
                <div className="signup-header">
                    <motion.div 
                        initial={{ scale: 0, rotate: -180 }}
                        animate={{ scale: 1, rotate: 0 }}
                        transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
                        className="signup-icon-container"
                    >
                        <div className="signup-icon-glow" />
                        <UserPlus className="signup-icon" size={36} />
                    </motion.div>
                    <motion.h1 
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.3 }}
                        className="signup-title"
                    >
                        Get Started
                    </motion.h1>
                    <motion.p 
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.4 }}
                        className="signup-subtitle"
                    >
                        Create your secure account today
                    </motion.p>
                </div>

                {localError && (
                    <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        className="signup-error"
                    >
                        <div className="signup-error-dot" />
                        {localError}
                    </motion.div>
                )}

                <form onSubmit={onSubmit} className="signup-form">
                    <div className="signup-form-group">
                        <label className="signup-label">Email Address</label>
                        <div className="signup-input-wrapper">
                            <div className="signup-input-icon">
                                <Mail size={20} />
                            </div>
                            <input
                                type="email"
                                name="email"
                                value={email}
                                onChange={onChange}
                                required
                                className="signup-input"
                                placeholder="name@example.com"
                            />
                        </div>
                    </div>

                    <div className="signup-form-group">
                        <label className="signup-label">Phone Number <span style={{ opacity: 0.5, textTransform: 'lowercase', fontWeight: 'normal' }}>(optional)</span></label>
                        <div className="signup-input-wrapper">
                            <div className="signup-input-icon">
                                <Phone size={20} />
                            </div>
                            <input
                                type="text"
                                name="phone"
                                value={phone}
                                onChange={onChange}
                                className="signup-input"
                                placeholder="+91 98765 43210"
                            />
                        </div>
                    </div>

                    <div className="signup-form-group">
                        <label className="signup-label">Password</label>
                        <div className="signup-input-wrapper">
                            <div className="signup-input-icon">
                                <Lock size={20} />
                            </div>
                            <input
                                type="password"
                                name="password"
                                value={password}
                                onChange={onChange}
                                required
                                className="signup-input"
                                placeholder="Strong password"
                            />
                        </div>
                    </div>

                    <motion.button
                        type="submit"
                        disabled={isLoading}
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        className="signup-submit-button"
                    >
                        {isLoading ? (
                            <div className="signup-spinner" />
                        ) : (
                            <span className="signup-submit-content">
                                Create Account <ArrowRight size={18} className="signup-submit-arrow" />
                            </span>
                        )}
                    </motion.button>

                    <div className="signup-security-note">
                        <ShieldCheck size={14} className="signup-security-icon" />
                        <span>Secure Encryption</span>
                    </div>
                </form>
            </motion.div>
        </div>
    );
};

export default Signup;
