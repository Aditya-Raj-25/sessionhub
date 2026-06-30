import React, { useContext, useState, useEffect, useRef } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, Link, useLocation } from 'react-router-dom';
import { AuthProvider, AuthContext } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Login from './pages/Login';
import Profile from './pages/Profile';
import Dashboard from './pages/Dashboard';
import Catalog from './pages/Catalog';
import SessionDetail from './pages/SessionDetail';
import CreatorDashboard from './pages/CreatorDashboard';
import SessionForm from './pages/SessionForm';
import GitHubCallback from './pages/GitHubCallback';
import api from './api';
import './index.css';

// ── Notifications Bell ───────────────────────────────────────────────────────
const NotificationBell = () => {
    const [notifs, setNotifs] = useState([]);
    const [open, setOpen] = useState(false);
    const ref = useRef(null);

    const fetchNotifs = () =>
        api.get('/notifications/').then(res => setNotifs(res.data)).catch(() => {});

    useEffect(() => {
        fetchNotifs();
        const interval = setInterval(fetchNotifs, 30000); // poll every 30s
        return () => clearInterval(interval);
    }, []);

    // Close on outside click
    useEffect(() => {
        const handler = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
        document.addEventListener('mousedown', handler);
        return () => document.removeEventListener('mousedown', handler);
    }, []);

    const unread = notifs.filter(n => !n.is_read).length;

    const markAllRead = () => {
        api.post('/notifications/read-all/').then(() => {
            setNotifs(prev => prev.map(n => ({ ...n, is_read: true })));
        });
    };

    return (
        <div ref={ref} style={{ position: 'relative' }}>
            <button
                onClick={() => setOpen(o => !o)}
                style={{ position: 'relative', background: 'none', border: 'none', cursor: 'pointer', fontSize: '1.1rem', padding: '0.35rem', borderRadius: '50%', lineHeight: 1 }}
                title="Notifications"
            >
                🔔
                {unread > 0 && (
                    <span style={{ position: 'absolute', top: 0, right: 0, width: 16, height: 16, background: '#EF4444', borderRadius: '50%', fontSize: '0.6rem', fontWeight: '700', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', border: '2px solid white' }}>
                        {unread > 9 ? '9+' : unread}
                    </span>
                )}
            </button>

            {open && (
                <div style={{ position: 'absolute', right: 0, top: 'calc(100% + 0.5rem)', width: 320, background: 'var(--card-bg)', border: '1.5px solid var(--border)', borderRadius: 'var(--radius)', boxShadow: 'var(--shadow-lg)', zIndex: 100, overflow: 'hidden' }}>
                    <div style={{ padding: '0.875rem 1rem', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span style={{ fontWeight: '700', fontSize: '0.9rem' }}>Notifications</span>
                        {unread > 0 && (
                            <button onClick={markAllRead} style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '0.75rem', color: 'var(--primary)', fontWeight: '600' }}>
                                Mark all read
                            </button>
                        )}
                    </div>
                    <div style={{ maxHeight: 320, overflowY: 'auto' }}>
                        {notifs.length === 0 ? (
                            <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.85rem' }}>No notifications yet</div>
                        ) : notifs.map(n => (
                            <div key={n.id} style={{ padding: '0.875rem 1rem', borderBottom: '1px solid var(--border-light)', background: n.is_read ? 'transparent' : 'var(--primary-light)', display: 'flex', gap: '0.75rem', alignItems: 'flex-start' }}>
                                <div style={{ fontSize: '1rem', flexShrink: 0, marginTop: '0.1rem' }}>💜</div>
                                <div>
                                    <div style={{ fontSize: '0.825rem', color: 'var(--text-primary)', lineHeight: '1.5' }}>{n.message}</div>
                                    <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>
                                        {new Date(n.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })}
                                    </div>
                                </div>
                                {!n.is_read && <div style={{ width: 8, height: 8, background: 'var(--primary)', borderRadius: '50%', flexShrink: 0, marginTop: '0.3rem' }}></div>}
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
};

// ── NavBar ───────────────────────────────────────────────────────────────────
const NavBar = () => {
    const { isAuthenticated, user, logout } = useContext(AuthContext);
    const location = useLocation();
    const isLoginPage = location.pathname === '/login' || location.pathname === '/auth/github/callback';

    if (isLoginPage) return null;

    return (
        <header className="navbar">
            <Link to="/" className="navbar-brand">SessionHub</Link>

            <nav className="navbar-links">
                <Link to="/" className={location.pathname === '/' ? 'active' : ''}>Home</Link>
                <Link to="/browse" className={location.pathname === '/browse' ? 'active' : ''}>Browse</Link>
            </nav>

            <div className="navbar-actions">
                {isAuthenticated ? (
                    <>
                        {user?.role === 'creator'
                            ? <Link to="/creator-dashboard" className="btn btn-ghost" style={{ padding: '0.5rem 1rem' }}>Dashboard</Link>
                            : <Link to="/dashboard" className="btn btn-ghost" style={{ padding: '0.5rem 1rem' }}>Dashboard</Link>
                        }
                        <NotificationBell />
                        <Link to="/profile">
                            <div style={{ width: 34, height: 34, borderRadius: '50%', background: 'var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontSize: '0.875rem', fontWeight: '700', cursor: 'pointer', overflow: 'hidden', border: '2px solid var(--primary)' }}>
                                {user?.avatar ? <img src={user.avatar} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : (user?.role === 'creator' ? '✦' : '🔍')}
                            </div>
                        </Link>
                        <button onClick={logout} className="btn btn-ghost" style={{ padding: '0.5rem 0.75rem', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                            Sign Out
                        </button>
                    </>
                ) : (
                    <Link to="/login" className="btn btn-primary" style={{ padding: '0.5rem 1.25rem' }}>Sign In</Link>
                )}
            </div>
        </header>
    );
};

// ── App ──────────────────────────────────────────────────────────────────────
function App() {
    return (
        <AuthProvider>
            <Router>
                <NavBar />
                <Routes>
                    <Route path="/login" element={<Login />} />
                    <Route path="/auth/github/callback" element={<GitHubCallback />} />
                    <Route path="/" element={<Catalog />} />
                    <Route path="/browse" element={<Catalog />} />
                    <Route path="/sessions/:id" element={<SessionDetail />} />
                    <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
                    <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
                    <Route path="/creator-dashboard" element={<ProtectedRoute allowedRoles={['creator']}><CreatorDashboard /></ProtectedRoute>} />
                    <Route path="/creator/sessions/new" element={<ProtectedRoute allowedRoles={['creator']}><SessionForm /></ProtectedRoute>} />
                    <Route path="/creator/sessions/:id/edit" element={<ProtectedRoute allowedRoles={['creator']}><SessionForm /></ProtectedRoute>} />
                    <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
            </Router>
        </AuthProvider>
    );
}

export default App;
