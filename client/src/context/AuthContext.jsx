import { createContext, useContext, useState, useEffect, useRef, useCallback } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';

const AuthContext = createContext(null);

// Configure axios defaults - uses Vite proxy in dev
axios.defaults.baseURL = '/api';

const HEALTH_CHECK_INTERVAL = 10000; // poll every 10 seconds

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('token'));
  const [loading, setLoading] = useState(true);
  const intervalRef = useRef(null);

  // ── Internal helper — wipes all auth state ─────────────────────────────────
  const _clearAuth = useCallback(() => {
    localStorage.removeItem('token');
    delete axios.defaults.headers.common['Authorization'];
    setUser(null);
    setToken(null);
  }, []);

  // ── Server health polling (only while logged in) ───────────────────────────
  const startHealthCheck = useCallback(() => {
    // Clear any existing interval first
    if (intervalRef.current) clearInterval(intervalRef.current);

    intervalRef.current = setInterval(async () => {
      try {
        await axios.get('/health', { timeout: 5000 });
      } catch {
        // Server is unreachable — force logout
        clearInterval(intervalRef.current);
        intervalRef.current = null;
        _clearAuth();
        toast.error('🔌 Server disconnected. You have been logged out.', {
          duration: 5000,
        });
        // Redirect to login page
        window.location.href = '/login';
      }
    }, HEALTH_CHECK_INTERVAL);
  }, [_clearAuth]);

  const stopHealthCheck = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  }, []);

  // Set auth header whenever token changes
  useEffect(() => {
    if (token) {
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
      try {
        const payload = JSON.parse(atob(token.split('.')[1]));
        setUser({ id: payload.id, name: payload.name, email: payload.email, role: payload.role });
        // Start health check when user is logged in
        startHealthCheck();
      } catch {
        _clearAuth();
        stopHealthCheck();
      }
    } else {
      _clearAuth();
      stopHealthCheck();
    }
    setLoading(false);
  }, [token]); // eslint-disable-line react-hooks/exhaustive-deps

  // Cleanup on unmount
  useEffect(() => {
    return () => stopHealthCheck();
  }, [stopHealthCheck]);

  // ── Login ──────────────────────────────────────────────────────────────────
  const login = async (email, password) => {
    const res = await axios.post('/login', { email, password });
    const { token: newToken, user: userData } = res.data;
    localStorage.setItem('token', newToken);
    axios.defaults.headers.common['Authorization'] = `Bearer ${newToken}`;
    setToken(newToken);
    setUser(userData);
    return userData;
  };

  // ── Register (students only — role is always forced to 'student') ──────────
  const register = async (name, email, password) => {
    const res = await axios.post('/register', { name, email, password, role: 'student' });
    const { token: newToken, user: userData } = res.data;
    localStorage.setItem('token', newToken);
    axios.defaults.headers.common['Authorization'] = `Bearer ${newToken}`;
    setToken(newToken);
    setUser(userData);
    return userData;
  };

  // ── Logout — clears all credentials and cached state ──────────────────────
  const logout = () => {
    stopHealthCheck();
    _clearAuth();
    // Force a clean slate for axios
    delete axios.defaults.headers.common['Authorization'];
  };

  return (
    <AuthContext.Provider value={{ user, token, loading, login, register, logout, isAuthenticated: !!token }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
};

export default AuthContext;
