import React, { useContext, useState } from 'react';
import { useEffect } from 'react';
import api from '../api';
import { AuthContext } from '../context/AuthContext';
import { Link } from 'react-router-dom';

const Profile = () => {
    const { user, logout } = useContext(AuthContext);
    const [profile, setProfile] = useState({ name: '', avatar: '' });
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);

    useEffect(() => {
        api.get('/auth/me/')
            .then(res => { setProfile({ name: res.data.name || '', avatar: res.data.avatar || '' }); setLoading(false); })
            .catch(() => setLoading(false));
    }, []);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!profile.name.trim()) { alert('Name cannot be empty.'); return; }
        setSubmitting(true);
        try {
            await api.patch('/profile/', profile);
            alert('Profile updated successfully!');
        } catch { alert('Update failed. Please try again.'); }
        finally { setSubmitting(false); }
    };

    if (loading) return <div className="loading-wrapper"><div className="spinner"></div></div>;

    return (
        <div style={{ background: 'var(--bg)', minHeight: '100vh' }}>
            <div className="profile-page">
                <Link to="/dashboard" style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', display: 'inline-flex', alignItems: 'center', gap: '0.4rem', marginBottom: '1.5rem' }}>
                    ← Back to Dashboard
                </Link>

                <h1 style={{ fontSize: '1.75rem', fontWeight: '800', marginBottom: '1.75rem' }}>Your Profile</h1>

                {/* Avatar section */}
                <div className="profile-avatar-section">
                    <div className="profile-avatar-img">
                        {profile.avatar
                            ? <img src={profile.avatar} alt="avatar" style={{ width: '100%', height: '100%', borderRadius: '50%', objectFit: 'cover' }} />
                            : '🧘'
                        }
                    </div>
                    <div>
                        <div className="profile-name">{profile.name || 'Soul Practitioner'}</div>
                        <div className="profile-role" style={{ textTransform: 'capitalize' }}>
                            Role: <span style={{ color: 'var(--primary)', fontWeight: '600' }}>{user?.role}</span>
                        </div>
                    </div>
                </div>

                {/* Form */}
                <div className="profile-form-card">
                    <h2 style={{ fontSize: '1rem', fontWeight: '700', marginBottom: '1.5rem' }}>Edit Profile</h2>
                    <form onSubmit={handleSubmit}>
                        <div className="form-group">
                            <label className="form-label">Display Name</label>
                            <input
                                type="text"
                                className="form-control"
                                value={profile.name}
                                onChange={e => setProfile({ ...profile, name: e.target.value })}
                                placeholder="Your name"
                                required
                            />
                        </div>
                        <div className="form-group">
                            <label className="form-label">Avatar URL</label>
                            <input
                                type="url"
                                className="form-control"
                                value={profile.avatar}
                                onChange={e => setProfile({ ...profile, avatar: e.target.value })}
                                placeholder="https://..."
                            />
                            {profile.avatar && (
                                <img src={profile.avatar} alt="preview" style={{ width: 48, height: 48, borderRadius: '50%', objectFit: 'cover', marginTop: '0.75rem' }} />
                            )}
                        </div>
                        <div style={{ display: 'flex', gap: '0.75rem', marginTop: '1.5rem' }}>
                            <button type="submit" className="btn btn-primary" disabled={submitting}>
                                {submitting ? 'Saving...' : 'Save Changes'}
                            </button>
                            <button type="button" className="btn btn-ghost" onClick={() => { logout(); }}>
                                Sign Out
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default Profile;
