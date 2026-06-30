import React, { useState } from 'react';

const PaymentModal = ({ isOpen, onClose, amount, onSuccess }) => {
    const [cardName, setCardName] = useState('');
    const [cardNumber, setCardNumber] = useState('');
    const [expiry, setExpiry] = useState('');
    const [cvc, setCvc] = useState('');
    const [processing, setProcessing] = useState(false);
    const [error, setError] = useState('');

    if (!isOpen) return null;

    const handlePay = (e) => {
        e.preventDefault();
        setError('');

        if (!cardName || !cardNumber || !expiry || !cvc) {
            setError('Please fill in all card details.');
            return;
        }

        // Simulate basic validation
        if (cardNumber.replace(/\s/g, '').length < 15) {
            setError('Invalid card number.');
            return;
        }

        setProcessing(true);

        // Simulate network delay for Stripe payment
        setTimeout(() => {
            setProcessing(false);
            // Simulate successful payment intent ID
            const mockPaymentId = 'pi_' + Math.random().toString(36).substr(2, 9);
            onSuccess(mockPaymentId);
        }, 2000);
    };

    const formatCardNumber = (value) => {
        const v = value.replace(/\s+/g, '').replace(/[^0-9]/gi, '');
        const matches = v.match(/\d{4,16}/g);
        const match = matches && matches[0] || '';
        let parts = [];
        for (let i=0, len=match.length; i<len; i+=4) {
            parts.push(match.substring(i, i+4));
        }
        if (parts.length) {
            return parts.join(' ');
        } else {
            return value;
        }
    };

    return (
        <div style={{
            position: 'fixed', inset: 0, zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center',
            background: 'rgba(0, 0, 0, 0.6)', backdropFilter: 'blur(4px)'
        }}>
            <div style={{
                background: 'var(--card-bg)', border: '1px solid var(--border)', borderRadius: '1rem',
                width: '100%', maxWidth: '420px', padding: '2rem', boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
                position: 'relative'
            }}>
                <button 
                    onClick={onClose}
                    disabled={processing}
                    style={{
                        position: 'absolute', top: '1rem', right: '1rem', background: 'transparent',
                        border: 'none', fontSize: '1.25rem', cursor: 'pointer', color: 'var(--text-muted)'
                    }}
                >
                    ✕
                </button>
                
                <h2 style={{ fontSize: '1.5rem', fontWeight: '700', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <span style={{ color: 'var(--primary)' }}>Secure Checkout</span>
                </h2>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '2rem' }}>
                    Complete your booking. Total amount: <strong style={{ color: 'var(--text-primary)' }}>${amount}</strong>
                </p>

                <form onSubmit={handlePay}>
                    <div style={{ marginBottom: '1.25rem' }}>
                        <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: '600', marginBottom: '0.5rem', color: 'var(--text-secondary)' }}>Name on Card</label>
                        <input
                            type="text"
                            placeholder="Jane Doe"
                            value={cardName}
                            onChange={(e) => setCardName(e.target.value)}
                            style={{
                                width: '100%', padding: '0.75rem 1rem', background: 'var(--bg)', border: '1px solid var(--border)',
                                borderRadius: '0.5rem', color: 'var(--text-primary)', outline: 'none'
                            }}
                            disabled={processing}
                        />
                    </div>
                    <div style={{ marginBottom: '1.25rem' }}>
                        <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: '600', marginBottom: '0.5rem', color: 'var(--text-secondary)' }}>Card Number</label>
                        <div style={{ position: 'relative' }}>
                            <input
                                type="text"
                                placeholder="4242 4242 4242 4242"
                                value={cardNumber}
                                onChange={(e) => setCardNumber(formatCardNumber(e.target.value))}
                                maxLength="19"
                                style={{
                                    width: '100%', padding: '0.75rem 1rem', paddingRight: '2.5rem', background: 'var(--bg)', border: '1px solid var(--border)',
                                    borderRadius: '0.5rem', color: 'var(--text-primary)', outline: 'none', letterSpacing: '1px'
                                }}
                                disabled={processing}
                            />
                            <span style={{ position: 'absolute', right: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }}>💳</span>
                        </div>
                    </div>

                    <div style={{ display: 'flex', gap: '1rem', marginBottom: '1.5rem' }}>
                        <div style={{ flex: 1 }}>
                            <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: '600', marginBottom: '0.5rem', color: 'var(--text-secondary)' }}>Expiry</label>
                            <input
                                type="text"
                                placeholder="MM/YY"
                                value={expiry}
                                onChange={(e) => {
                                    let v = e.target.value.replace(/[^0-9]/g, '');
                                    if(v.length >= 2) v = v.substring(0,2) + '/' + v.substring(2,4);
                                    setExpiry(v);
                                }}
                                maxLength="5"
                                style={{
                                    width: '100%', padding: '0.75rem 1rem', background: 'var(--bg)', border: '1px solid var(--border)',
                                    borderRadius: '0.5rem', color: 'var(--text-primary)', outline: 'none'
                                }}
                                disabled={processing}
                            />
                        </div>
                        <div style={{ flex: 1 }}>
                            <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: '600', marginBottom: '0.5rem', color: 'var(--text-secondary)' }}>CVC</label>
                            <input
                                type="text"
                                placeholder="123"
                                value={cvc}
                                onChange={(e) => setCvc(e.target.value.replace(/[^0-9]/g, ''))}
                                maxLength="4"
                                style={{
                                    width: '100%', padding: '0.75rem 1rem', background: 'var(--bg)', border: '1px solid var(--border)',
                                    borderRadius: '0.5rem', color: 'var(--text-primary)', outline: 'none'
                                }}
                                disabled={processing}
                            />
                        </div>
                    </div>

                    {error && (
                        <div style={{ color: '#EF4444', fontSize: '0.85rem', marginBottom: '1rem', background: 'rgba(239, 68, 68, 0.1)', padding: '0.75rem', borderRadius: '0.5rem' }}>
                            {error}
                        </div>
                    )}

                    <button 
                        type="submit" 
                        disabled={processing}
                        style={{
                            width: '100%', padding: '0.875rem', background: 'var(--primary)', color: 'white',
                            border: 'none', borderRadius: '0.5rem', fontWeight: '600', fontSize: '1rem',
                            cursor: processing ? 'not-allowed' : 'pointer', transition: 'background 0.2s',
                            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem',
                            opacity: processing ? 0.7 : 1
                        }}
                    >
                        {processing ? (
                            <>
                                <span className="spinner" style={{ width: '18px', height: '18px', borderWidth: '2px', borderTopColor: 'transparent' }}></span>
                                Processing...
                            </>
                        ) : (
                            `Pay $${amount}`
                        )}
                    </button>
                    
                    <div style={{ textAlign: 'center', marginTop: '1rem', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                        🔒 Payments are secure and encrypted.
                        <br/>(Test Mode Gateway)
                    </div>
                </form>
            </div>
        </div>
    );
};

export default PaymentModal;
