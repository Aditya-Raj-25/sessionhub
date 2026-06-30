import React, { useEffect, useState, useContext } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import api from '../api';
import { AuthContext } from '../context/AuthContext';
import PaymentModal from '../components/PaymentModal';

const Stars = ({ rating, interactive = false, onRate }) => {
    const [hovered, setHovered] = useState(0);
    return (
        <div style={{ display: 'flex', gap: '0.15rem', cursor: interactive ? 'pointer' : 'default' }}>
            {[1, 2, 3, 4, 5].map(s => (
                <span
                    key={s}
                    style={{ fontSize: interactive ? '1.5rem' : '0.9rem', color: s <= (hovered || rating) ? '#F59E0B' : '#D1D5DB', transition: 'color 0.1s' }}
                    onMouseEnter={() => interactive && setHovered(s)}
                    onMouseLeave={() => interactive && setHovered(0)}
                    onClick={() => interactive && onRate && onRate(s)}
                >★</span>
            ))}
        </div>
    );
};

const SessionDetail = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { isAuthenticated, user } = useContext(AuthContext);
    const [session, setSession] = useState(null);
    const [loading, setLoading] = useState(true);
    const [booking, setBooking] = useState(false);
    const [showProfile, setShowProfile] = useState(false);
    const [reviews, setReviews] = useState([]);
    const [newReview, setNewReview] = useState({ rating: 0, comment: '' });
    const [submittingReview, setSubmittingReview] = useState(false);
    const [showPayment, setShowPayment] = useState(false);
    const [currentBookingId, setCurrentBookingId] = useState(null);

    const fetchSession = () =>
        api.get(`/sessions/${id}/`).then(res => setSession(res.data));

    const fetchReviews = () =>
        api.get(`/sessions/${id}/reviews/`).then(res => setReviews(res.data)).catch(() => {});

    useEffect(() => {
        Promise.all([fetchSession(), fetchReviews()])
            .finally(() => setLoading(false));
    }, [id]);

    const handleBookNow = async () => {
        if (!isAuthenticated) { navigate('/login'); return; }
        setBooking(true);
        try {
            const res = await api.post('/bookings/', { session: id });
            setCurrentBookingId(res.data.id);
            setShowPayment(true);
        } catch (error) {
            const msg = error.response?.data?.non_field_errors?.[0] || error.response?.data?.detail || 'Failed to initialize booking.';
            alert(msg);
        } finally { setBooking(false); }
    };

    const handlePaymentSuccess = async (paymentId) => {
        try {
            await api.post(`/bookings/${currentBookingId}/confirm_payment/`, { payment_id: paymentId });
            setShowPayment(false);
            alert('✅ Successfully booked! Your payment was processed.');
            navigate('/dashboard');
        } catch (err) {
            alert('Payment succeeded but failed to confirm booking. Please contact support.');
        }
    };

    const handleSubmitReview = async (e) => {
        e.preventDefault();
        if (!newReview.rating) { alert('Please select a star rating.'); return; }
        setSubmittingReview(true);
        try {
            await api.post(`/sessions/${id}/reviews/`, newReview);
            setNewReview({ rating: 0, comment: '' });
            await Promise.all([fetchSession(), fetchReviews()]);
        } catch (error) {
            const msg = error.response?.data?.error || error.response?.data?.detail || 'Failed to submit review.';
            alert(msg);
        } finally { setSubmittingReview(false); }
    };

    const formatDate = (dateStr) => {
        if (!dateStr) return 'Date TBD';
        return new Date(dateStr + 'T00:00:00').toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });
    };

    const formatTime = (timeStr) => {
        if (!timeStr) return 'Time TBD';
        const [h, m] = timeStr.split(':');
        const d = new Date(); d.setHours(+h, +m);
        const end = new Date(d.getTime() + (session?.duration_minutes || 60) * 60000);
        return `${d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })} — ${end.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })}`;
    };

    if (loading) return <div className="loading-wrapper"><div className="spinner"></div></div>;
    if (!session) return (
        <div style={{ textAlign: 'center', padding: '4rem', color: 'var(--text-muted)' }}>
            Session not found. <Link to="/" style={{ color: 'var(--primary)' }}>← Back</Link>
        </div>
    );

    const isCreatorOfSession = isAuthenticated && user?.id === session.creator;
    const spotsLeft = session.spots_left ?? session.max_spots;

    return (
        <div style={{ background: 'var(--bg)', minHeight: '100vh' }}>
            <PaymentModal 
                isOpen={showPayment} 
                onClose={() => setShowPayment(false)} 
                amount={parseFloat(session.price).toFixed(2)} 
                onSuccess={handlePaymentSuccess} 
            />

            {/* Creator Profile Modal */}
            {showProfile && (
                <div onClick={() => setShowProfile(false)} style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem' }}>
                    <div onClick={e => e.stopPropagation()} style={{ background: 'var(--card-bg)', borderRadius: 'var(--radius-lg)', padding: '2rem', maxWidth: '420px', width: '100%', boxShadow: 'var(--shadow-lg)' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1.25rem' }}>
                            <div style={{ width: 64, height: 64, borderRadius: '50%', background: 'var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontSize: '1.75rem', fontWeight: '700', flexShrink: 0, overflow: 'hidden' }}>
                                {session.creator_avatar ? <img src={session.creator_avatar} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : (session.creator_name || '?')[0]}
                            </div>
                            <div>
                                <div style={{ fontWeight: '700', fontSize: '1.1rem' }}>{session.creator_name || 'Soul Practitioner'}</div>
                                <div style={{ color: 'var(--primary)', fontSize: '0.875rem', fontWeight: '500' }}>✦ Verified Creator</div>
                            </div>
                        </div>
                        <div style={{ display: 'flex', gap: '1rem', marginBottom: '1rem', flexWrap: 'wrap' }}>
                            <div style={{ background: 'var(--primary-light)', borderRadius: 'var(--radius-sm)', padding: '0.5rem 1rem', textAlign: 'center' }}>
                                <div style={{ fontWeight: '700', color: 'var(--primary)' }}>{session.review_count}</div>
                                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Reviews</div>
                            </div>
                            {session.avg_rating && (
                                <div style={{ background: 'var(--primary-light)', borderRadius: 'var(--radius-sm)', padding: '0.5rem 1rem', textAlign: 'center' }}>
                                    <div style={{ fontWeight: '700', color: 'var(--primary)' }}>{session.avg_rating}★</div>
                                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Avg Rating</div>
                                </div>
                            )}
                        </div>
                        <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', lineHeight: '1.7', marginBottom: '1.5rem' }}>
                            This creator hosts transformative sessions focused on holistic wellbeing, mindfulness, and conscious living.
                        </p>
                        <button className="btn btn-primary" style={{ width: '100%' }} onClick={() => setShowProfile(false)}>Close</button>
                    </div>
                </div>
            )}

            {/* Hero */}
            <div style={{ position: 'relative' }}>
                {session.thumbnail
                    ? <img src={session.thumbnail} alt={session.title} style={{ width: '100%', height: '320px', objectFit: 'cover', display: 'block' }} />
                    : <div style={{ width: '100%', height: '320px', background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' }}></div>
                }
                <span className="session-featured-badge">✦ Featured Session</span>
                {isCreatorOfSession && (
                    <Link to={`/creator/sessions/${id}/edit`} style={{ position: 'absolute', top: '1.5rem', right: '1.5rem', background: 'var(--primary)', color: 'white', padding: '0.5rem 1rem', borderRadius: 'var(--radius-full)', fontSize: '0.8rem', fontWeight: '600', textDecoration: 'none' }}>
                        ✏️ Edit Session
                    </Link>
                )}
            </div>

            {/* Content */}
            <div className="session-detail-content">
                {/* Left column */}
                <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.5rem', flexWrap: 'wrap' }}>
                        <span style={{ background: 'var(--primary-light)', color: 'var(--primary)', fontSize: '0.75rem', fontWeight: '600', padding: '0.25rem 0.75rem', borderRadius: 'var(--radius-full)', textTransform: 'capitalize' }}>
                            {session.category?.replace('_', ' ') || 'General'}
                        </span>
                        {session.avg_rating && (
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                                <Stars rating={Math.round(session.avg_rating)} />
                                <span style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>{session.avg_rating} ({session.review_count} reviews)</span>
                            </div>
                        )}
                    </div>

                    <h1 className="session-detail-title">{session.title}</h1>

                    <div className="session-meta">
                        <div className="session-meta-item">🕐 {session.duration_minutes} min</div>
                        <div className="session-meta-item">👥 Up to {session.max_spots} Seekers</div>
                        <div className="session-meta-item" style={{ color: spotsLeft <= 3 ? '#DC2626' : 'var(--text-secondary)' }}>
                            {spotsLeft <= 0 ? '🔴 Fully Booked' : `🟢 ${spotsLeft} spots left`}
                        </div>
                    </div>

                    {/* Creator Box */}
                    <div className="session-creator-box">
                        <div className="session-creator-info">
                            <div className="creator-avatar-lg" style={{ overflow: 'hidden' }}>
                                {session.creator_avatar ? <img src={session.creator_avatar} alt="creator" style={{ width: '100%', height: '100%', borderRadius: '50%', objectFit: 'cover' }} /> : (session.creator_name || '?')[0]}
                            </div>
                            <div>
                                <div style={{ color: 'var(--primary)', fontWeight: '600', fontSize: '0.875rem' }}>{session.creator_name || 'Soul Practitioner'}</div>
                                <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Zen Master & Specialist</div>
                            </div>
                        </div>
                        <button className="btn btn-outline btn-sm" onClick={() => setShowProfile(true)}>View Profile</button>
                    </div>

                    <h2 className="session-section-title">About this Session</h2>
                    <p className="session-description">{session.description}</p>

                    <h2 className="session-section-title">What to Bring</h2>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem', marginBottom: '2rem' }}>
                        {['Comfortable loose clothing', 'An open heart and quiet mind', 'A personal water vessel', 'Yoga mat (optional, provided)'].map(item => (
                            <div key={item} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
                                <span style={{ color: 'var(--success)' }}>✓</span> {item}
                            </div>
                        ))}
                    </div>

                    {/* Reviews Section */}
                    <div style={{ borderTop: '1px solid var(--border)', paddingTop: '2rem' }}>
                        <h2 style={{ fontSize: '1.25rem', fontWeight: '700', marginBottom: '1.5rem' }}>
                            Reviews {reviews.length > 0 && <span style={{ color: 'var(--text-muted)', fontSize: '1rem', fontWeight: '400' }}>({reviews.length})</span>}
                        </h2>

                        {/* Write review form */}
                        {isAuthenticated && !isCreatorOfSession && (
                            <div style={{ background: 'var(--card-bg)', border: '1.5px solid var(--border)', borderRadius: 'var(--radius)', padding: '1.5rem', marginBottom: '1.5rem' }}>
                                <h3 style={{ fontSize: '0.95rem', fontWeight: '700', marginBottom: '1rem' }}>Leave a Review</h3>
                                <form onSubmit={handleSubmitReview}>
                                    <div style={{ marginBottom: '0.75rem' }}>
                                        <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '0.4rem' }}>Your Rating</div>
                                        <Stars rating={newReview.rating} interactive onRate={r => setNewReview(prev => ({ ...prev, rating: r }))} />
                                    </div>
                                    <textarea
                                        className="form-control"
                                        rows="3"
                                        placeholder="Share your experience..."
                                        value={newReview.comment}
                                        onChange={e => setNewReview(prev => ({ ...prev, comment: e.target.value }))}
                                        style={{ marginBottom: '0.75rem' }}
                                    />
                                    <button type="submit" className="btn btn-primary btn-sm" disabled={submittingReview}>
                                        {submittingReview ? 'Submitting…' : 'Submit Review'}
                                    </button>
                                </form>
                            </div>
                        )}

                        {reviews.length === 0 ? (
                            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>No reviews yet. Be the first to share your experience!</p>
                        ) : (
                            reviews.map(r => (
                                <div key={r.id} style={{ padding: '1.25rem 0', borderBottom: '1px solid var(--border-light)' }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.5rem' }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                                            <div style={{ width: 36, height: 36, borderRadius: '50%', background: 'var(--primary-light)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: '700', color: 'var(--primary)', flexShrink: 0 }}>
                                                {r.reviewer_avatar ? <img src={r.reviewer_avatar} alt="" style={{ width: '100%', height: '100%', borderRadius: '50%', objectFit: 'cover' }} /> : (r.reviewer_name || '?')[0]}
                                            </div>
                                            <div>
                                                <div style={{ fontWeight: '600', fontSize: '0.9rem' }}>{r.reviewer_name || 'Anonymous'}</div>
                                                <Stars rating={r.rating} />
                                            </div>
                                        </div>
                                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                                            {new Date(r.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                                        </div>
                                    </div>
                                    {r.comment && <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', lineHeight: '1.6', marginLeft: '3rem' }}>{r.comment}</p>}
                                </div>
                            ))
                        )}
                    </div>
                </div>

                {/* Booking Sidebar */}
                <div className="booking-sidebar">
                    <div className="booking-price">Total Price</div>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.25rem' }}>
                        <div className="booking-price-value">${parseFloat(session.price).toFixed(0)}<span style={{ fontSize: '1rem', fontWeight: '400', color: 'var(--text-muted)' }}>/session</span></div>
                        {spotsLeft > 0
                            ? <span className="badge badge-active">{spotsLeft} spots left</span>
                            : <span className="badge badge-cancelled">Fully Booked</span>
                        }
                    </div>

                    <div className="booking-field">
                        <div className="booking-field-label">Date</div>
                        <div className="booking-field-value">
                            <span>{formatDate(session.session_date)}</span>
                            <span>📅</span>
                        </div>
                    </div>

                    <div className="booking-field">
                        <div className="booking-field-label">Time</div>
                        <div className="booking-field-value">
                            <span>{formatTime(session.session_time)}</span>
                        </div>
                    </div>

                    <div className="booking-field">
                        <div className="booking-field-label">Duration</div>
                        <div className="booking-field-value">
                            <span>{session.duration_minutes} minutes</span>
                        </div>
                    </div>

                    {isCreatorOfSession ? (
                        <Link to={`/creator/sessions/${id}/edit`} className="btn btn-outline" style={{ width: '100%', textAlign: 'center', padding: '0.875rem', fontSize: '1rem', borderRadius: '8px', marginBottom: '1rem', display: 'block' }}>
                            ✏️ Edit This Session
                        </Link>
                    ) : (
                        <button
                            className="btn btn-primary"
                            style={{ width: '100%', padding: '0.875rem', fontSize: '1rem', borderRadius: '8px', marginBottom: '1rem' }}
                            onClick={handleBookNow}
                            disabled={booking || spotsLeft <= 0}
                        >
                            {booking ? 'Booking…' : spotsLeft <= 0 ? 'Fully Booked' : 'Book Now'}
                        </button>
                    )}

                    <div className="booking-trust">
                        <div className="booking-trust-item">🔒 Secure enlightened checkout</div>
                        <div className="booking-trust-item">✦ Free cancellation up to 24h before</div>
                    </div>

                    <div style={{ marginTop: '1.25rem', padding: '1rem', background: 'var(--primary-light)', borderRadius: 'var(--radius-sm)' }}>
                        <div style={{ fontSize: '0.75rem', fontWeight: '700', color: 'var(--primary)', marginBottom: '0.5rem' }}>💜 Practitioner's Insight</div>
                        <div style={{ fontSize: '0.8rem', color: 'var(--primary)', fontStyle: 'italic' }}>
                            "Arrival 10 minutes early is recommended to settle into the energetic space before we begin."
                        </div>
                    </div>
                </div>
            </div>

            {/* Footer */}
            <footer style={{ borderTop: '1px solid var(--border)', padding: '1.5rem 2rem', display: 'flex', justifyContent: 'flex-end', gap: '1.5rem', marginTop: '2rem' }}>
                {['Terms', 'Privacy', 'Support', 'Contact'].map(l => (
                    <a key={l} href="#" style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{l}</a>
                ))}
            </footer>
        </div>
    );
};

export default SessionDetail;
