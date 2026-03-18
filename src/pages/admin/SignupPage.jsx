import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { User, Lock, Mail, ArrowRight, Shield, AlertCircle } from 'lucide-react';
import { registerAdmin } from '../../services/api';
import '../assistant/LoginPage.css';

export default function AdminSignupPage() {
    const navigate = useNavigate();
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSignup = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);
        try {
            const res = await registerAdmin({ name, email, password });
            const { token, ...adminInfo } = res.data;
            localStorage.setItem('mediqueue_auth_token', token);
            localStorage.setItem('mediqueue_admin', JSON.stringify(adminInfo));
            navigate('/admin/dashboard');
        } catch (err) {
            setError(err.response?.data?.message || 'Signup failed. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="login-page">
            <div className="login-bg">
                <div className="login-gradient" style={{ background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 50%, #334155 100%)' }}></div>
                <div className="login-pattern"></div>
            </div>
            <div className="login-card card-glass animate-fade-in-up">
                <div className="login-header">
                    <div className="login-logo">
                        <div className="brand-icon" style={{ background: 'linear-gradient(135deg, #3b82f6, #2563eb)' }}><Shield size={20} /></div>
                        <span className="brand-text">Medi<span style={{ color: '#2563eb' }}>Queue</span></span>
                    </div>
                    <h1>Admin Sign Up</h1>
                    <p>Create a super admin account</p>
                </div>

                {error && (
                    <div className="login-error">
                        <AlertCircle size={16} /> {error}
                    </div>
                )}

                <form onSubmit={handleSignup} className="login-form">
                    <div className="form-group">
                        <label className="form-label">Full Name</label>
                        <div className="input-icon-wrapper">
                            <User size={16} className="input-icon" />
                            <input type="text" className="form-input" placeholder="Admin Name" value={name} onChange={e => setName(e.target.value)} style={{ paddingLeft: '40px' }} required />
                        </div>
                    </div>
                    <div className="form-group">
                        <label className="form-label">Email</label>
                        <div className="input-icon-wrapper">
                            <Mail size={16} className="input-icon" />
                            <input type="email" className="form-input" placeholder="admin@mediqueue.com" value={email} onChange={e => setEmail(e.target.value)} style={{ paddingLeft: '40px' }} required />
                        </div>
                    </div>
                    <div className="form-group">
                        <label className="form-label">Password</label>
                        <div className="input-icon-wrapper">
                            <Lock size={16} className="input-icon" />
                            <input type="password" className="form-input" placeholder="Create password" value={password} onChange={e => setPassword(e.target.value)} style={{ paddingLeft: '40px' }} required />
                        </div>
                    </div>
                    <button type="submit" className="btn btn-lg login-btn" style={{ background: 'linear-gradient(135deg, #3b82f6, #2563eb)', color: 'white' }} disabled={loading}>
                        {loading ? 'Creating account...' : <>Sign Up <ArrowRight size={16} /></>}
                    </button>
                </form>

                <div className="login-footer" style={{ marginTop: '20px', textAlign: 'center', fontSize: '0.875rem', color: 'var(--gray-600)' }}>
                    Already have an account? <Link to="/admin/login" style={{ color: '#2563eb', fontWeight: '500' }}>Sign In</Link>
                </div>
            </div>
        </div>
    );
}
