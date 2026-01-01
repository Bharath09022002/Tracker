import React, { createContext, useReducer, useEffect, useContext } from 'react';
import axios from 'axios';

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

const authReducer = (state, action) => {
    console.log('AuthReducer processing:', action.type, action.payload);
    switch (action.type) {
        case 'LOGIN_SUCCESS':
            localStorage.setItem('token', action.payload.token);
            return {
                ...state,
                token: action.payload.token,
                isAuthenticated: true,
                loading: false,
                user: action.payload.user
            };
        case 'REGISTER_SUCCESS':
            localStorage.setItem('token', action.payload.token);
            return {
                ...state,
                token: action.payload.token,
                isAuthenticated: true,
                loading: false,
                user: action.payload.user
            };
        case 'AUTH_ERROR':
        case 'LOGIN_FAIL':
        case 'LOGOUT':
            localStorage.removeItem('token');
            return {
                ...state,
                token: null,
                isAuthenticated: false,
                loading: false,
                user: null
            };
        case 'USER_LOADED':
            return {
                ...state,
                isAuthenticated: true,
                loading: false,
                user: action.payload
            };
        default:
            return state;
    }
};

export const AuthProvider = ({ children }) => {
    const initialState = {
        token: localStorage.getItem('token'),
        isAuthenticated: null,
        loading: true,
        user: null
    };

    const [state, dispatch] = useReducer(authReducer, initialState);

    // Load User
    const loadUser = async () => {
        if (localStorage.token) {
            setAuthToken(localStorage.token);
        } else {
            dispatch({ type: 'AUTH_ERROR' });
            return;
        }

        try {
            const res = await axios.get('http://localhost:5001/api/auth/user');
            console.log('User loaded successfully:', res.data);
            dispatch({ type: 'USER_LOADED', payload: res.data });
        } catch (err) {
            console.error('loadUser failed:', err.message);
            dispatch({ type: 'AUTH_ERROR' });
        }
    };

    // Register User
    const register = async (formData) => {
        try {
            const res = await axios.post('http://localhost:5001/api/auth/register', formData);
            setAuthToken(res.data.token); // Set token immediately after registration
            dispatch({ type: 'REGISTER_SUCCESS', payload: res.data });
            loadUser();
        } catch (err) {
            dispatch({ type: 'LOGIN_FAIL', payload: err.response.data.msg });
            throw err;
        }
    };

    // Login User
    const login = async (formData) => {
        console.log('Attempting login with:', formData.email);
        try {
            const res = await axios.post('http://localhost:5001/api/auth/login', formData);
            console.log('Login success:', res.data);
            setAuthToken(res.data.token); // Set token immediately after login
            dispatch({ type: 'LOGIN_SUCCESS', payload: res.data });
            // loadUser(); // Removed redundant call since login returns user data
        } catch (err) {
            console.error('Login error:', err.response?.data || err.message);
            dispatch({ type: 'LOGIN_FAIL', payload: err.response?.data?.msg || 'Login failed' });
            throw err;
        }
    };

    // Logout
    const logout = () => dispatch({ type: 'LOGOUT' });

    useEffect(() => {
        loadUser();
    }, []);

    return (
        <AuthContext.Provider value={{
            token: state.token,
            isAuthenticated: state.isAuthenticated,
            loading: state.loading,
            user: state.user,
            register,
            login,
            logout
        }}>
            {children}
        </AuthContext.Provider>
    );
};

const setAuthToken = token => {
    if (token) {
        axios.defaults.headers.common['x-auth-token'] = token;
    } else {
        delete axios.defaults.headers.common['x-auth-token'];
    }
};
