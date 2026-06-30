import React, { useEffect, useContext } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import api from '../api';
import { AuthContext } from '../context/AuthContext';

const GitHubCallback = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const { login } = useContext(AuthContext);

    useEffect(() => {
        const params = new URLSearchParams(location.search);
        const code = params.get('code');
        const role = params.get('state') || 'user'; // we passed role as state

        if (!code) {
            alert('GitHub login failed: no code received.');
            navigate('/login');
            return;
        }

        api.post('/auth/github/', { code, role })
            .then(res => {
                login(res.data);
                navigate('/');
            })
            .catch(err => {
                const msg = err.response?.data?.error || 'GitHub login failed.';
                alert(msg);
                navigate('/login');
            });
    }, []);

    return (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '100vh', background: 'var(--bg)', gap: '1rem' }}>
            <div className="spinner"></div>
            <p style={{ color: 'var(--text-secondary)', fontWeight: '500' }}>Completing GitHub sign-in…</p>
        </div>
    );
};

export default GitHubCallback;
