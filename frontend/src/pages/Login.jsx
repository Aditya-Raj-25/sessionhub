import React, { useContext, useState } from 'react';
import { GoogleOAuthProvider, GoogleLogin } from '@react-oauth/google';
import api from '../api';
import { AuthContext } from '../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';

const Login = () => {
    const { login } = useContext(AuthContext);
    const navigate = useNavigate();
    const [role, setRole] = useState('user');
    const [submitting, setSubmitting] = useState(false);

    const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID || 'your-client-id';

    const handleGoogleSuccess = async (credentialResponse) => {
        setSubmitting(true);
        try {
            const res = await api.post('/auth/google/', {
                token: credentialResponse.credential,
                role: role
            });
            login(res.data);
            navigate('/');
        } catch (error) {
            console.error('Google login failed:', error);
            alert('Login failed. Please try again.');
        } finally {
            setSubmitting(false);
        }
    };

    const handleGithubLogin = () => {
        const clientId = import.meta.env.VITE_GITHUB_CLIENT_ID;
        const redirectUri = `${window.location.origin}/auth/github/callback`;
        window.location.href = `https://github.com/login/oauth/authorize?client_id=${clientId}&scope=user:email&state=${role}`;
    };

    return (
        <div className="login-page">
            {/* Logo */}
            <div className="login-logo">
                <div className="login-logo-icon">⚡</div>
                SessionHub
            </div>

            {/* Heading */}
            <h1 className="login-title">Welcome back, {role === 'creator' ? 'Creator' : 'Seeker'}</h1>
            <p className="login-subtitle">{role === 'creator' ? 'Share your wisdom with the world.' : 'Connect your journey to continue your practice.'}</p>

            {/* Role Selector */}
            <div style={{ marginBottom: '1rem', display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                <span style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', fontWeight: '500' }}>I am a:</span>
                <button
                    onClick={() => setRole('user')}
                    className={`btn btn-sm ${role === 'user' ? 'btn-primary' : 'btn-ghost'}`}
                >
                    Seeker
                </button>
                <button
                    onClick={() => setRole('creator')}
                    className={`btn btn-sm ${role === 'creator' ? 'btn-primary' : 'btn-ghost'}`}
                >
                    Creator
                </button>
            </div>

            {/* Card */}
            <div className="login-card">
                {/* Google */}
                <GoogleOAuthProvider clientId={clientId}>
                    <div style={{ opacity: submitting ? 0.6 : 1, pointerEvents: submitting ? 'none' : 'auto', display: 'flex', justifyContent: 'center' }}>
                        <GoogleLogin
                            onSuccess={handleGoogleSuccess}
                            onError={() => alert('Google Login Failed')}
                            text="continue_with"
                            shape="rectangular"
                            width="100%"
                        />
                    </div>
                </GoogleOAuthProvider>

                {/* GitHub */}
                <button
                    onClick={handleGithubLogin}
                    className="btn btn-dark"
                    style={{ width: '100%', marginTop: '0.75rem' }}
                >
                    <span>⚫</span> Continue with GitHub
                </button>

                <div className="login-divider">or use email</div>

                {/* Email input (UI only) */}
                <div className="form-group">
                    <label className="form-label" htmlFor="email">Email Address</label>
                    <input
                        type="email"
                        id="email"
                        className="form-control"
                        placeholder="name@practice.com"
                    />
                </div>

                <button
                    className="btn btn-primary"
                    style={{ width: '100%' }}
                    onClick={() => alert('Magic link login not yet implemented.')}
                >
                    Continue with Magic Link →
                </button>
            </div>

            {/* Footer link */}
            <div className="login-footer-link">
                Don't have an account? <Link to="/">Join the hub</Link>
            </div>

            {/* Trust section */}
            <div className="login-bottom">
                <div className="login-trust-icons">
                    <div className="login-trust-icon">🛡️</div>
                    <div className="login-trust-icon">🔒</div>
                    <div className="login-trust-icon">✅</div>
                </div>
                <p className="login-legal">
                    By continuing, you agree to SessionHub's Terms of Service and Privacy Policy.
                    All connections are encrypted.
                </p>
            </div>
        </div>
    );
};

export default Login;
