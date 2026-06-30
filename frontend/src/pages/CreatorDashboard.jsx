import React, { useEffect, useState, useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../api';
import { AuthContext } from '../context/AuthContext';

const CreatorDashboard = () => {
    const { user } = useContext(AuthContext);
    const [sessions, setSessions] = useState([]);
    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState('sessions');
    const navigate = useNavigate();

    useEffect(() => { fetchData(); }, []);

    const fetchData = async () => {
        try {
            const res = await api.get('/sessions/');
            const mySessions = res.data.filter(s => s.creator === user.id);
            setSessions(mySessions);

            let allBookings = [];
            for (let s of mySessions) {
                const br = await api.get(`/sessions/${s.id}/bookings/`);
                allBookings = [...allBookings, ...br.data];
            }
            allBookings.sort((a, b) => new Date(b.booked_at) - new Date(a.booked_at));
            setBookings(allBookings);
            setLoading(false);
        } catch { setLoading(false); }
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Delete this session?')) return;
        try {
            await api.delete(`/sessions/${id}/`);
            fetchData();
        } catch { alert('Failed to delete session'); }
    };

    const totalRevenue = sessions.reduce((sum, s) => {
        const sessionBookings = bookings.filter(b => b.session?.id === s.id && b.status === 'active');
        return sum + (sessionBookings.length * parseFloat(s.price));
    }, 0);

    return (
        <div className="dashboard-page">
            {/* Sidebar */}
            <aside className="sidebar">
                <div className="sidebar-logo">SessionHub</div>
                <div className="sidebar-user">
                    <div className="sidebar-avatar">
                        {user?.avatar
                            ? <img src={user.avatar} alt="" style={{ width: '100%', height: '100%', borderRadius: '50%', objectFit: 'cover' }} />
                            : '👤'
                        }
                    </div>
                    <div>
                        <div className="sidebar-user-name">{user?.name || 'Soul Practitioner'}</div>
                        <div className="sidebar-user-role">Zen Master</div>
                    </div>
                </div>

                <nav className="sidebar-nav">
                    <Link to="/profile" className="sidebar-item">
                        <span className="icon">👤</span> Profile
                    </Link>
                    <Link to="/dashboard" className="sidebar-item">
                        <span className="icon">📅</span> My Bookings
                    </Link>
                    <Link to="/" className="sidebar-item">
                        <span className="icon">🔍</span> Browse
                    </Link>
                    <button
                        className={`sidebar-item ${activeTab === 'sessions' ? 'active' : ''}`}
                        onClick={() => setActiveTab('sessions')}
                    >
                        <span className="icon">🗂️</span> My Sessions
                    </button>
                    <button
                        className={`sidebar-item ${activeTab === 'bookings' ? 'active' : ''}`}
                        onClick={() => setActiveTab('bookings')}
                    >
                        <span className="icon">📊</span> Bookings Overview
                    </button>
                    <button className="sidebar-item">
                        <span className="icon">⚙️</span> Settings
                    </button>
                </nav>

                <div className="sidebar-bottom">
                    <Link to="/creator/sessions/new" className="sidebar-add-btn">
                        + Add New Session
                    </Link>
                </div>
            </aside>

            {/* Main */}
            <div className="dashboard-main">
                <div className="dashboard-topbar">
                    <h1 className="dashboard-topbar-title">{activeTab === 'sessions' ? 'My Sessions' : 'Bookings Overview'}</h1>
                    <div className="dashboard-topbar-right">
                        <div className="dashboard-search">🔍 Search sessions...</div>
                        <span style={{ fontSize: '1.25rem', cursor: 'pointer' }}>🔔</span>
                    </div>
                </div>

                <div className="dashboard-body">
                    {/* Stats Cards */}
                    <div className="stats-grid">
                        <div className="stat-card">
                            <div className="stat-card-label">Total Revenue</div>
                            <div className="stat-card-value primary">${totalRevenue.toFixed(2)}</div>
                            <div className="stat-card-trend">+12% 📈</div>
                        </div>
                        <div className="stat-card">
                            <div className="stat-card-label">Active Sessions</div>
                            <div className="stat-card-value">{sessions.length}</div>
                            <div className="stat-card-sublabel">Across {Math.max(1, Math.ceil(sessions.length / 2))} categories</div>
                        </div>
                        <div className="stat-card">
                            <div className="stat-card-label">Upcoming Bookings</div>
                            <div className="stat-card-value">{bookings.filter(b => b.status === 'active').length}</div>
                        </div>
                    </div>

                    {/* Sessions List */}
                    {activeTab === 'sessions' && (
                        loading ? (
                            <div className="loading-wrapper"><div className="spinner"></div></div>
                        ) : sessions.length === 0 ? (
                            <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-muted)' }}>
                                No sessions yet. <Link to="/creator/sessions/new" style={{ color: 'var(--primary)', fontWeight: '600' }}>Create your first session →</Link>
                            </div>
                        ) : (
                            sessions.map(session => (
                                <div key={session.id} className="session-list-item">
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', flex: 1 }}>
                                        {session.thumbnail ? (
                                            <img src={session.thumbnail} alt="" className="session-list-img" />
                                        ) : (
                                            <div className="session-list-img" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontSize: '1.25rem' }}>🧘</div>
                                        )}
                                        <div className="session-list-info">
                                            <Link to={`/sessions/${session.id}`} style={{ textDecoration: 'none' }}>
                                                <div className="session-list-title">{session.title}</div>
                                            </Link>
                                            <div className="session-list-price">${parseFloat(session.price).toFixed(2)}/session</div>
                                        </div>
                                    </div>
                                    <div className="session-list-actions">
                                        <button className="btn btn-primary btn-sm" onClick={() => navigate(`/sessions/${session.id}`)}>Preview</button>
                                        <button className="btn btn-outline btn-sm" onClick={() => navigate(`/creator/sessions/${session.id}/edit`)}>Edit</button>
                                        <button className="btn btn-danger btn-sm" onClick={() => handleDelete(session.id)}>Delete</button>
                                    </div>
                                </div>
                            ))
                        )
                    )}

                    {/* Bookings Overview */}
                    {activeTab === 'bookings' && (
                        loading ? (
                            <div className="loading-wrapper"><div className="spinner"></div></div>
                        ) : bookings.length === 0 ? (
                            <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-muted)' }}>
                                No bookings yet for your sessions.
                            </div>
                        ) : (
                            bookings.map(booking => (
                                <div key={booking.id} className="booking-list-item">
                                    <div className="booking-list-user">
                                        <div className="sidebar-avatar" style={{ width: 40, height: 40, fontSize: '1rem' }}>
                                            {booking.user?.avatar
                                                ? <img src={booking.user.avatar} alt="" style={{ width: '100%', height: '100%', borderRadius: '50%', objectFit: 'cover' }} />
                                                : '👤'
                                            }
                                        </div>
                                        <div>
                                            <div style={{ fontWeight: '600', fontSize: '0.9rem' }}>{booking.user?.name || 'Seeker'}</div>
                                            <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                                                Booked <strong>{booking.session?.title}</strong> on{' '}
                                                {new Date(booking.booked_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                                            </div>
                                        </div>
                                    </div>
                                    <span className={`badge badge-${booking.status === 'active' ? 'confirmed' : booking.status}`}>
                                        {booking.status === 'active' ? 'Confirmed' : booking.status.charAt(0).toUpperCase() + booking.status.slice(1)}
                                    </span>
                                </div>
                            ))
                        )
                    )}
                </div>

                {/* Footer */}
                <div className="dashboard-footer">
                    <div>
                        <div className="dashboard-footer-brand">SessionHub</div>
                        <div className="dashboard-footer-copy">© 2024 SessionHub. Enlightened Precision for Modern Seekers.</div>
                    </div>
                    <div className="dashboard-footer-links">
                        <a href="#">Terms</a>
                        <a href="#">Privacy</a>
                        <a href="#">Support</a>
                        <a href="#">Contact</a>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default CreatorDashboard;
