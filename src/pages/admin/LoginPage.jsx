import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Activity, Lock, Mail, ArrowRight, Shield, AlertCircle } from 'lucide-react';
import { loginAdmin } from '../../services/api';
import '../assistant/LoginPage.css';

export default function AdminLoginPage() {
    const navigate = useNavigate();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleLogin = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);
        try {
            const res = await loginAdmin({ email, password });
            const { token, ...adminInfo } = res.data;
            localStorage.setItem('mediqueue_auth_token', token);
            localStorage.setItem('mediqueue_admin', JSON.stringify(adminInfo));
            navigate('/admin/login/dashboard');
        } catch (err) {
            setError(err.response?.data?.message || 'Login failed. Please try again.');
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
                    <h1>Super Admin</h1>
                    <p>Platform administration panel</p>
                </div>

                {error && (
                    <div className="login-error">
                        <AlertCircle size={16} /> {error}
                    </div>
                )}

                <form onSubmit={handleLogin} className="login-form">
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
                            <input type="password" className="form-input" placeholder="Enter admin password" value={password} onChange={e => setPassword(e.target.value)} style={{ paddingLeft: '40px' }} required />
                        </div>
                    </div>
                    <button type="submit" className="btn btn-lg login-btn" style={{ background: 'linear-gradient(135deg, #3b82f6, #2563eb)', color: 'white' }} disabled={loading}>
                        {loading ? 'Signing in...' : <>Sign In <ArrowRight size={16} /></>}
                    </button>
                </form>
            </div>
        </div>
    );
}
