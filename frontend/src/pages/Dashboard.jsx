import React, { useState, useEffect, useContext } from 'react';
import { Link } from 'react-router-dom';
import api from '../api';
import { AuthContext } from '../context/AuthContext';

const Dashboard = () => {
    const { user } = useContext(AuthContext);
    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState('active');

    useEffect(() => {
        api.get('/bookings/my/')
            .then(res => { setBookings(res.data); setLoading(false); })
            .catch(() => setLoading(false));
    }, []);

    const activeBookings = bookings.filter(b => b.status === 'active');
    const pastBookings = bookings.filter(b => b.status !== 'active');
    const displayed = activeTab === 'active' ? activeBookings : pastBookings;

    const sessionEmojis = ['🧘', '🌿', '💎', '🔮', '🌊', '🌸'];

    return (
        <div className="dashboard-page">
            {/* Sidebar */}
            <aside className="sidebar">
                <div className="sidebar-logo">SessionHub</div>
                <div className="sidebar-user">
                    <div className="sidebar-avatar">
                        {user?.avatar
                            ? <img src={user.avatar} alt="" style={{ width: '100%', height: '100%', borderRadius: '50%', objectFit: 'cover' }} />
                            : '🧘'
                        }
                    </div>
                    <div>
                        <div className="sidebar-user-name">{user?.name || 'Soul Practitioner'}</div>
                        <div className="sidebar-user-role">Zen Master</div>
                    </div>
                </div>

                <nav className="sidebar-nav">
                    <button className="sidebar-item active">
                        <span className="icon">📅</span> My Bookings
                    </button>
                    <Link to="/profile" className="sidebar-item">
                        <span className="icon">👤</span> Profile
                    </Link>
                    <Link to="/" className="sidebar-item">
                        <span className="icon">🔍</span> Browse
                    </Link>
                    <Link to="/creator-dashboard" className="sidebar-item">
                        <span className="icon">🗂️</span> My Sessions
                    </Link>
                    <Link to="/creator-dashboard" className="sidebar-item">
                        <span className="icon">📊</span> Bookings Overview
                    </Link>
                    <button className="sidebar-item" style={{ marginTop: '0.5rem' }}>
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
                {/* Topbar */}
                <div className="dashboard-topbar">
                    <h1 className="dashboard-topbar-title">My Bookings</h1>
                    <div className="dashboard-topbar-right">
                        <div className="dashboard-search">🔍 Search sessions...</div>
                        <span style={{ fontSize: '1.25rem', cursor: 'pointer' }}>🔔</span>
                    </div>
                </div>

                <div className="dashboard-body">
                    {/* Tabs */}
                    <div className="tabs">
                        <button className={`tab ${activeTab === 'active' ? 'active' : ''}`} onClick={() => setActiveTab('active')}>
                            Active Bookings
                        </button>
                        <button className={`tab ${activeTab === 'past' ? 'active' : ''}`} onClick={() => setActiveTab('past')}>
                            Past Bookings
                        </button>
                    </div>

                    {/* Booking Cards */}
                    {loading ? (
                        <div className="loading-wrapper"><div className="spinner"></div></div>
                    ) : displayed.length === 0 ? (
                        <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-muted)' }}>
                            No {activeTab} bookings found.{' '}
                            <Link to="/" style={{ color: 'var(--primary)', fontWeight: '600' }}>Browse Sessions →</Link>
                        </div>
                    ) : (
                        <div className="booking-cards-grid">
                            {displayed.map((booking, i) => (
                                <div key={booking.id} className="booking-card">
                                    <div className="booking-card-header">
                                        <div className={`booking-card-icon ${i % 2 === 1 ? 'teal' : ''}`}>
                                            {sessionEmojis[i % sessionEmojis.length]}
                                        </div>
                                        <span className={`badge badge-${booking.status === 'active' ? 'confirmed' : booking.status}`}>
                                            {booking.status === 'active' ? 'Confirmed' : booking.status.charAt(0).toUpperCase() + booking.status.slice(1)}
                                        </span>
                                    </div>
                                    <h3 className="booking-card-title">{booking.session?.title}</h3>
                                    <div className="booking-card-meta">
                                        📅 {new Date(booking.booked_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                                        {booking.session?.price && ` • $${parseFloat(booking.session.price).toFixed(0)}`}
                                    </div>
                                    <div className="booking-card-footer">
                                        <Link to={`/sessions/${booking.session?.id}`} className="manage-link">Manage Booking</Link>
                                        {booking.status === 'active' && <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Private Session</span>}
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}

                    {/* Progress Section */}
                    <div className="progress-section">
                        <div className="progress-card">
                            <h3 className="progress-card-title">Wellness Journey Progress</h3>
                            <p className="progress-card-subtitle">
                                You've completed {pastBookings.length} sessions this month. Keep going!
                            </p>
                            <div className="progress-score">{Math.min(bookings.length * 10, 100)}%</div>
                            <div className="progress-bar-wrapper">
                                <span className="progress-label">Consistency Score</span>
                                <div className="progress-bar">
                                    <div className="progress-bar-fill" style={{ width: `${Math.min(bookings.length * 10, 100)}%` }}></div>
                                </div>
                            </div>
                        </div>

                        <div className="milestone-card">
                            <div className="milestone-icon">⚡</div>
                            <div className="milestone-title">Next Milestones</div>
                            <p className="milestone-text">
                                Complete 3 more sessions to unlock "Zen Master" status.
                            </p>
                            <button className="milestone-btn">Explore Rewards</button>
                        </div>
                    </div>
                </div>

                {/* Dashboard Footer */}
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

export default Dashboard;
