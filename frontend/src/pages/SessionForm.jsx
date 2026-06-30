import React, { useState, useEffect } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import api from '../api';

const CATEGORIES = [
    { value: 'meditation', label: 'Meditation' },
    { value: 'yoga_nidra', label: 'Yoga Nidra' },
    { value: 'breathwork', label: 'Breathwork' },
    { value: 'sound_healing', label: 'Sound Healing' },
    { value: 'coaching', label: 'Coaching' },
    { value: 'other', label: 'Other' },
];

const SessionForm = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const isEditing = Boolean(id);

    const [formData, setFormData] = useState({
        title: '',
        description: '',
        price: '',
        thumbnail: '',
        category: 'meditation',
        session_date: '',
        session_time: '',
        duration_minutes: 60,
        max_spots: 10,
    });
    const [loading, setLoading] = useState(isEditing);
    const [submitting, setSubmitting] = useState(false);
    const [errors, setErrors] = useState({});

    useEffect(() => {
        if (isEditing) {
            api.get(`/sessions/${id}/`)
                .then(res => {
                    const d = res.data;
                    setFormData({
                        title: d.title || '',
                        description: d.description || '',
                        price: d.price || '',
                        thumbnail: d.thumbnail || '',
                        category: d.category || 'meditation',
                        session_date: d.session_date || '',
                        session_time: d.session_time ? d.session_time.slice(0, 5) : '',
                        duration_minutes: d.duration_minutes || 60,
                        max_spots: d.max_spots || 10,
                    });
                    setLoading(false);
                })
                .catch(() => { alert('Failed to load session.'); navigate('/creator-dashboard'); });
        }
    }, [id, isEditing, navigate]);

    const handleChange = e => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
        if (errors[name]) setErrors(prev => ({ ...prev, [name]: '' }));
    };

    const validate = () => {
        const e = {};
        if (!formData.title.trim()) e.title = 'Title is required';
        if (!formData.description.trim()) e.description = 'Description is required';
        if (!formData.price || parseFloat(formData.price) < 0) e.price = 'Valid price is required';
        if (!formData.session_date) e.session_date = 'Session date is required';
        if (!formData.session_time) e.session_time = 'Session time is required';
        if (!formData.max_spots || parseInt(formData.max_spots) < 1) e.max_spots = 'At least 1 spot required';
        return e;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        const errs = validate();
        if (Object.keys(errs).length > 0) { setErrors(errs); return; }
        setSubmitting(true);
        try {
            if (isEditing) {
                await api.put(`/sessions/${id}/`, formData);
            } else {
                await api.post('/sessions/', formData);
            }
            navigate('/creator-dashboard');
        } catch (err) {
            const data = err.response?.data;
            if (data && typeof data === 'object') {
                setErrors(data);
            } else {
                alert('Operation failed. Please check your inputs.');
            }
        } finally { setSubmitting(false); }
    };

    if (loading) return <div className="loading-wrapper"><div className="spinner"></div></div>;

    return (
        <div style={{ background: 'var(--bg)', minHeight: '100vh' }}>
            <div className="session-form-page">
                <Link to="/creator-dashboard" style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', display: 'inline-flex', alignItems: 'center', gap: '0.4rem', marginBottom: '1.5rem' }}>
                    ← Back to Dashboard
                </Link>
                <h1 style={{ fontSize: '1.75rem', fontWeight: '800', marginBottom: '1.75rem' }}>
                    {isEditing ? '✏️ Edit Session' : '✦ Create New Session'}
                </h1>

                <div style={{ background: 'var(--card-bg)', borderRadius: 'var(--radius)', padding: '2rem', border: '1.5px solid var(--border)' }}>
                    <form onSubmit={handleSubmit}>
                        {/* Title */}
                        <div className="form-group">
                            <label className="form-label" htmlFor="title">Session Title *</label>
                            <input type="text" id="title" name="title" className={`form-control ${errors.title ? 'error' : ''}`} value={formData.title} onChange={handleChange} placeholder="e.g. Ethereal Breathwork" />
                            {errors.title && <span className="form-error">{errors.title}</span>}
                        </div>

                        {/* Category */}
                        <div className="form-group">
                            <label className="form-label" htmlFor="category">Category *</label>
                            <select id="category" name="category" className="form-control" value={formData.category} onChange={handleChange}>
                                {CATEGORIES.map(c => <option key={c.value} value={c.value}>{c.label}</option>)}
                            </select>
                        </div>

                        {/* Description */}
                        <div className="form-group">
                            <label className="form-label" htmlFor="description">Description *</label>
                            <textarea id="description" name="description" className={`form-control ${errors.description ? 'error' : ''}`} rows="5" value={formData.description} onChange={handleChange} placeholder="Describe what seekers will experience..." />
                            {errors.description && <span className="form-error">{errors.description}</span>}
                        </div>

                        {/* Price + Duration row */}
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                            <div className="form-group">
                                <label className="form-label" htmlFor="price">Price (USD) *</label>
                                <input type="number" id="price" name="price" className={`form-control ${errors.price ? 'error' : ''}`} step="0.01" min="0" value={formData.price} onChange={handleChange} placeholder="75.00" />
                                {errors.price && <span className="form-error">{errors.price}</span>}
                            </div>
                            <div className="form-group">
                                <label className="form-label" htmlFor="duration_minutes">Duration (minutes)</label>
                                <input type="number" id="duration_minutes" name="duration_minutes" className="form-control" min="15" step="15" value={formData.duration_minutes} onChange={handleChange} />
                            </div>
                        </div>

                        {/* Date + Time row */}
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                            <div className="form-group">
                                <label className="form-label" htmlFor="session_date">Session Date *</label>
                                <input type="date" id="session_date" name="session_date" className={`form-control ${errors.session_date ? 'error' : ''}`} value={formData.session_date} onChange={handleChange} min={new Date().toISOString().split('T')[0]} />
                                {errors.session_date && <span className="form-error">{errors.session_date}</span>}
                            </div>
                            <div className="form-group">
                                <label className="form-label" htmlFor="session_time">Session Time *</label>
                                <input type="time" id="session_time" name="session_time" className={`form-control ${errors.session_time ? 'error' : ''}`} value={formData.session_time} onChange={handleChange} />
                                {errors.session_time && <span className="form-error">{errors.session_time}</span>}
                            </div>
                        </div>

                        {/* Max Spots */}
                        <div className="form-group">
                            <label className="form-label" htmlFor="max_spots">Max Spots *</label>
                            <input type="number" id="max_spots" name="max_spots" className={`form-control ${errors.max_spots ? 'error' : ''}`} min="1" value={formData.max_spots} onChange={handleChange} />
                            {errors.max_spots && <span className="form-error">{errors.max_spots}</span>}
                        </div>

                        {/* Thumbnail */}
                        <div className="form-group">
                            <label className="form-label" htmlFor="thumbnail">Thumbnail URL</label>
                            <input type="url" id="thumbnail" name="thumbnail" className="form-control" value={formData.thumbnail} onChange={handleChange} placeholder="https://images.unsplash.com/..." />
                            {formData.thumbnail && (
                                <img src={formData.thumbnail} alt="preview" onError={e => e.target.style.display = 'none'} style={{ marginTop: '0.75rem', width: '100%', height: '140px', objectFit: 'cover', borderRadius: 'var(--radius-sm)' }} />
                            )}
                        </div>

                        <div style={{ display: 'flex', gap: '0.75rem', marginTop: '1.5rem' }}>
                            <button type="submit" className="btn btn-primary" disabled={submitting}>
                                {submitting ? 'Saving…' : isEditing ? 'Update Session' : 'Create Session'}
                            </button>
                            <Link to="/creator-dashboard" className="btn btn-ghost">Cancel</Link>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default SessionForm;
