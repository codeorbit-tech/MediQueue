import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Activity, Lock, Mail, ArrowRight, AlertCircle } from 'lucide-react';
import { loginAssistant } from '../../services/api';
import './LoginPage.css';

export default function AssistantLoginPage() {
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
            const res = await loginAssistant({ email, password });
            localStorage.setItem('mediqueue_auth_token', res.data.token);
            // Store assistant info including clinicId for the dashboard
            localStorage.setItem('mediqueue_assistant', JSON.stringify({
                _id: res.data._id,
                name: res.data.name,
                email: res.data.email,
                role: res.data.role,
                clinicId: res.data.clinic?._id,
                clinicName: res.data.clinic?.name,
            }));
            navigate('/assistant/login/dashboard');
        } catch (err) {
            setError(err.response?.data?.message || 'Login failed. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="login-page">
            <div className="login-bg">
                <div className="login-gradient"></div>
                <div className="login-pattern"></div>
            </div>
            <div className="login-card card-glass animate-fade-in-up">
                <div className="login-header">
                    <div className="login-logo">
                        <div className="brand-icon"><Activity size={20} /></div>
                        <span className="brand-text">Medi<span className="brand-highlight">Queue</span></span>
                    </div>
                    <h1>Clinic Assistant</h1>
                    <p>Sign in to manage your clinic's queue</p>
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
                            <input
                                type="email"
                                className="form-input"
                                placeholder="assistant@clinic.com"
                                value={email}
                                onChange={e => setEmail(e.target.value)}
                                style={{ paddingLeft: '40px' }}
                                required
                            />
                        </div>
                    </div>
                    <div className="form-group">
                        <label className="form-label">Password</label>
                        <div className="input-icon-wrapper">
                            <Lock size={16} className="input-icon" />
                            <input
                                type="password"
                                className="form-input"
                                placeholder="Enter your password"
                                value={password}
                                onChange={e => setPassword(e.target.value)}
                                style={{ paddingLeft: '40px' }}
                                required
                            />
                        </div>
                    </div>
                    <button type="submit" className="btn btn-primary btn-lg login-btn" disabled={loading}>
                        {loading ? 'Signing in...' : <>Sign In <ArrowRight size={16} /></>}
                    </button>
                </form>
            </div>
        </div>
    );
}
