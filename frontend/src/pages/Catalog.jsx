import React, { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import api from '../api';

const TOPICS = ['All Topics', 'Meditation', 'Yoga Nidra', 'Breathwork', 'Sound Healing'];
const SORT_OPTIONS = ['Newest', 'Price: Low to High', 'Price: High to Low'];

// Keyword map for topic filtering
const TOPIC_KEYWORDS = {
    'Meditation': ['meditat', 'mindful', 'presence', 'awareness', 'clarity'],
    'Yoga Nidra': ['yoga', 'nidra', 'sleep', 'body scan'],
    'Breathwork': ['breath', 'breathing', 'pranayama', 'oxygen'],
    'Sound Healing': ['sound', 'bath', 'bowl', 'vibrat', 'frequency', 'singing'],
};

const Catalog = () => {
    const [sessions, setSessions] = useState([]);
    const [loading, setLoading] = useState(true);
    const [activeTopic, setActiveTopic] = useState('All Topics');
    const [search, setSearch] = useState('');
    const [sortBy, setSortBy] = useState('Newest');
    const [showSort, setShowSort] = useState(false);
    const location = useLocation();

    useEffect(() => {
        api.get('/sessions/')
            .then(res => { setSessions(res.data); setLoading(false); })
            .catch(() => setLoading(false));
    }, []);

    // Auto-scroll to sessions grid when coming via /browse
    useEffect(() => {
        if (location.pathname === '/browse') {
            setTimeout(() => {
                const el = document.getElementById('sessions-section');
                if (el) el.scrollIntoView({ behavior: 'smooth' });
            }, 100);
        }
    }, [location.pathname]);

    // Filter by search query
    let filtered = sessions.filter(s =>
        s.title.toLowerCase().includes(search.toLowerCase()) ||
        (s.creator_name || '').toLowerCase().includes(search.toLowerCase()) ||
        (s.description || '').toLowerCase().includes(search.toLowerCase())
    );

    // Filter by topic pills
    if (activeTopic !== 'All Topics') {
        const keywords = TOPIC_KEYWORDS[activeTopic] || [];
        filtered = filtered.filter(s => {
            const text = (s.title + ' ' + s.description).toLowerCase();
            return keywords.some(kw => text.includes(kw));
        });
    }

    // Sort
    if (sortBy === 'Price: Low to High') {
        filtered = [...filtered].sort((a, b) => parseFloat(a.price) - parseFloat(b.price));
    } else if (sortBy === 'Price: High to Low') {
        filtered = [...filtered].sort((a, b) => parseFloat(b.price) - parseFloat(a.price));
    }
    // 'Newest' is default order from API

    return (
        <div style={{ background: 'var(--bg)', minHeight: '100vh' }}>
            {/* Hero */}
            <div className="hero">
                <h1 className="hero-title">
                    Connect with <em>Universal<br />Wisdom</em>
                </h1>
                <p className="hero-subtitle">
                    Enlightened precision for modern seekers. Discover guided meditations,
                    spiritual mentorship, and holistic sessions tailored to your soul's journey.
                </p>
                <div className="hero-cta">
                    <button className="btn btn-primary btn-lg" onClick={() => document.getElementById('sessions-section').scrollIntoView({ behavior: 'smooth' })}>
                        Explore All Sessions
                    </button>
                    <div className="hero-badge">
                        <div className="hero-badge-dot"></div>
                        {sessions.length > 0 ? sessions.length : '120+'} New Sessions this week
                    </div>
                </div>
            </div>

            {/* Search + Filter */}
            <div className="search-bar">
                <div className="search-input-wrapper">
                    <span className="search-icon">🔍</span>
                    <input
                        type="text"
                        className="search-input"
                        placeholder="Search sessions, creators, or topics..."
                        value={search}
                        onChange={e => setSearch(e.target.value)}
                    />
                </div>
                <div className="filter-pills">
                    {TOPICS.map(t => (
                        <button
                            key={t}
                            className={`filter-pill ${activeTopic === t ? 'active' : ''}`}
                            onClick={() => setActiveTopic(t)}
                        >
                            {t}
                        </button>
                    ))}
                </div>
            </div>

            {/* Sessions Grid */}
            <div className="sessions-section" id="sessions-section">
                <div className="sessions-header">
                    <h2 className="sessions-title">
                        {activeTopic === 'All Topics' ? 'Available Sessions' : activeTopic + ' Sessions'}
                        {filtered.length > 0 && <span style={{ color: 'var(--text-muted)', fontSize: '0.9rem', fontWeight: '400', marginLeft: '0.5rem' }}>({filtered.length})</span>}
                    </h2>
                    {/* Sort Dropdown */}
                    <div style={{ position: 'relative' }}>
                        <button
                            style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '0.875rem', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '0.25rem' }}
                            onClick={() => setShowSort(s => !s)}
                        >
                            Sort by: <strong>{sortBy}</strong> ↓
                        </button>
                        {showSort && (
                            <div style={{ position: 'absolute', right: 0, top: '100%', marginTop: '0.5rem', background: 'var(--card-bg)', border: '1.5px solid var(--border)', borderRadius: 'var(--radius-sm)', boxShadow: 'var(--shadow)', zIndex: 10, minWidth: '180px' }}>
                                {SORT_OPTIONS.map(opt => (
                                    <button
                                        key={opt}
                                        onClick={() => { setSortBy(opt); setShowSort(false); }}
                                        style={{ display: 'block', width: '100%', padding: '0.75rem 1rem', background: opt === sortBy ? 'var(--primary-light)' : 'none', border: 'none', textAlign: 'left', cursor: 'pointer', fontSize: '0.875rem', fontFamily: 'inherit', color: opt === sortBy ? 'var(--primary)' : 'var(--text-primary)', fontWeight: opt === sortBy ? '600' : '400' }}
                                    >
                                        {opt}
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>
                </div>

                {loading ? (
                    <div className="loading-wrapper"><div className="spinner"></div></div>
                ) : filtered.length === 0 ? (
                    <div style={{ textAlign: 'center', padding: '4rem', color: 'var(--text-muted)' }}>
                        {search || activeTopic !== 'All Topics'
                            ? <><p style={{ fontSize: '1.1rem', marginBottom: '0.5rem' }}>No sessions found.</p><button className="btn btn-ghost" style={{ marginTop: '0.5rem' }} onClick={() => { setSearch(''); setActiveTopic('All Topics'); }}>Clear filters</button></>
                            : 'No sessions available yet.'
                        }
                    </div>
                ) : (
                    <div className="session-grid">
                        {filtered.map(session => (
                            <div key={session.id} className="session-card">
                                <div style={{ position: 'relative' }}>
                                    {session.thumbnail ? (
                                        <img src={session.thumbnail} alt={session.title} className="session-card-img" style={{ display: 'block', width: '100%', height: '160px', objectFit: 'cover' }} />
                                    ) : (
                                        <div className="session-card-img-placeholder">🧘</div>
                                    )}
                                    <span style={{ position: 'absolute', top: '0.75rem', right: '0.75rem', background: 'rgba(0,0,0,0.55)', color: 'white', padding: '0.2rem 0.55rem', borderRadius: '999px', fontSize: '0.75rem', fontWeight: '700', backdropFilter: 'blur(4px)' }}>
                                        ${parseFloat(session.price).toFixed(0)}
                                    </span>
                                </div>
                                <div className="session-card-body">
                                    <h3 className="session-card-title">{session.title}</h3>
                                    <div className="session-card-creator">
                                        <div className="creator-avatar">
                                            {session.creator_avatar
                                                ? <img src={session.creator_avatar} alt="" style={{ width: '100%', height: '100%', borderRadius: '50%', objectFit: 'cover' }} />
                                                : (session.creator_name || '?')[0].toUpperCase()
                                            }
                                        </div>
                                        <span className="creator-name">{session.creator_name || 'Unknown'}</span>
                                    </div>
                                    <Link to={`/sessions/${session.id}`} className="btn btn-outline btn-sm" style={{ width: '100%', display: 'block', textAlign: 'center' }}>
                                        View Details
                                    </Link>
                                </div>
                            </div>
                        ))}
                    </div>
                )}

                {filtered.length > 0 && (
                    <div className="load-more-btn">
                        <button className="btn btn-ghost">Load More Sessions ↓</button>
                    </div>
                )}
            </div>

            {/* Footer */}
            <footer className="footer">
                <div>
                    <div className="footer-brand">SessionHub</div>
                    <div className="footer-copy">© 2024 SessionHub. Enlightened Precision for Modern Seekers.</div>
                </div>
                <div className="footer-links">
                    <a href="#">Terms</a>
                    <a href="#">Privacy</a>
                    <a href="#">Support</a>
                    <a href="#">Contact</a>
                </div>
            </footer>
        </div>
    );
};

export default Catalog;
