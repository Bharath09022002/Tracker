import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { motion } from 'framer-motion';
import { LogIn, Mail, Lock, ArrowRight } from 'lucide-react';
import '../css/pages/Login.css';

const Login = () => {
    const { login } = useAuth();
    const [formData, setFormData] = useState({ email: '', password: '' });
    const [localError, setLocalError] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const { email, password } = formData;

    const onChange = e => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
        if (localError) setLocalError('');
    };

    const onSubmit = async e => {
        e.preventDefault();
        setIsLoading(true);
        try {
            await login({ email, password });
        } catch (err) {
            setLocalError(err.response?.data?.msg || 'Login Failed');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="login-container">
            {/* Animated Background Orbs */}
            <div className="login-background-orb-1" />
            <div className="login-background-orb-2" />
            <div className="login-background-orb-3" />
            
            {/* Decorative Grid Pattern */}
            <div className="login-grid-pattern" />

            <motion.div
                initial={{ opacity: 0, y: 20, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ duration: 0.5, ease: "easeOut" }}
                className="login-card"
            >
                <div className="login-header">
                    <motion.div 
                        initial={{ scale: 0, rotate: -180 }}
                        animate={{ scale: 1, rotate: 0 }}
                        transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
                        className="login-icon-container"
                    >
                        <div className="login-icon-glow" />
                        <LogIn className="login-icon" size={36} />
                    </motion.div>
                    <motion.h1 
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.3 }}
                        className="login-title"
                    >
                        Welcome Back
                    </motion.h1>
                    <motion.p 
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.4 }}
                        className="login-subtitle"
                    >
                        Enter your credentials to continue
                    </motion.p>
                </div>

                {localError && (
                    <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        className="login-error"
                    >
                        <div className="login-error-dot" />
                        {localError}
                    </motion.div>
                )}

                <form onSubmit={onSubmit} className="login-form">
                    <div className="login-form-group">
                        <label className="login-label">Email or Phone</label>
                        <div className="login-input-wrapper">
                            <div className="login-input-icon">
                                <Mail size={20} />
                            </div>
                            <input
                                type="text"
                                name="email"
                                value={email}
                                onChange={onChange}
                                className="login-input"
                                placeholder="name@example.com"
                            />
                        </div>
                    </div>

                    <div className="login-form-group">
                        <label className="login-label">Password</label>
                        <div className="login-input-wrapper">
                            <div className="login-input-icon">
                                <Lock size={20} />
                            </div>
                            <input
                                type="password"
                                name="password"
                                value={password}
                                onChange={onChange}
                                required
                                className="login-input"
                                placeholder="••••••••"
                            />
                        </div>
                    </div>

                    <motion.button
                        type="submit"
                        disabled={isLoading}
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        className="login-submit-button"
                    >
                        {isLoading ? (
                            <div className="login-spinner" />
                        ) : (
                            <span className="login-submit-content">
                                Sign In <ArrowRight size={18} className="login-submit-arrow" />
                            </span>
                        )}
                    </motion.button>
                </form>
            </motion.div>
        </div>
    );
};

export default Login;
