import { useState, useEffect } from 'react';
import { UserPlus, User, Phone, Stethoscope, CheckCircle, Loader } from 'lucide-react';
import { getDoctorsByClinic, registerWalkin } from '../../services/api';
import './WalkInRegistration.css';

// Local formatting helpers
const getDoctorInitials = (doctorName) => {
    if (!doctorName) return '';
    const parts = doctorName.replace(/^Dr\.?\s*/i, '').trim().split(/\s+/);
    if (parts.length >= 2) return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
    return parts[0].substring(0, 2).toUpperCase();
};

const formatTokenNum = (doctorName, tokenNumber) => {
    const numStr = String(tokenNumber).padStart(3, '0');
    return `${getDoctorInitials(doctorName)}-${numStr}`;
};

export default function WalkInRegistration() {
    const [clinicDoctors, setClinicDoctors] = useState([]);
    const [selectedDoctor, setSelectedDoctor] = useState('');
    const [name, setName] = useState('');
    const [phone, setPhone] = useState('');
    const [registered, setRegistered] = useState(null);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);

    const assistant = JSON.parse(localStorage.getItem('mediqueue_assistant') || '{}');
    const clinicId = assistant.clinicId;

    useEffect(() => {
        const fetchDoctors = async () => {
            if (!clinicId) { setLoading(false); return; }
            try {
                const res = await getDoctorsByClinic(clinicId);
                setClinicDoctors(res.data);
            } catch (error) {
                console.error('Error fetching doctors:', error);
            } finally {
                setLoading(false);
            }
        };
        fetchDoctors();
    }, [clinicId]);

    const handleRegister = async (e) => {
        e.preventDefault();
        setSubmitting(true);
        try {
            const res = await registerWalkin(selectedDoctor, { name, phone, clinicId });
            const doc = clinicDoctors.find(d => d._id === selectedDoctor);
            const tokenNumber = res.data.queue[res.data.queue.length - 1]?.number || res.data.totalCount;
            setRegistered({
                name,
                phone,
                doctor: doc,
                token: formatTokenNum(doc?.name, tokenNumber),
            });
            setName('');
            setPhone('');
            setSelectedDoctor('');
        } catch (error) {
            console.error('Error registering walk-in:', error);
            alert(error.response?.data?.message || 'Failed to register walk-in');
        } finally {
            setSubmitting(false);
        }
    };

    if (loading) return <div className="walkin-page"><div style={{display:'flex', justifyContent:'center', padding:'4rem'}}><Loader className="spin" size={32} /></div></div>;

    return (
        <div className="walkin-page">
            <div className="dash-topbar">
                <div>
                    <h1 className="dash-title"><UserPlus size={28} /> Walk-in Registration</h1>
                    <p className="dash-subtitle">Register a walk-in patient and assign them a token</p>
                </div>
            </div>

            <div className="walkin-grid">
                <div className="walkin-form-card card">
                    <h3>Patient Information</h3>
                    <form onSubmit={handleRegister} className="walkin-form">
                        <div className="form-group">
                            <label className="form-label"><User size={14} /> Patient Name</label>
                            <input
                                type="text"
                                className="form-input"
                                placeholder="Enter patient's full name"
                                value={name}
                                onChange={e => setName(e.target.value)}
                                required
                            />
                        </div>
                        <div className="form-group">
                            <label className="form-label"><Phone size={14} /> Phone Number</label>
                            <input
                                type="tel"
                                className="form-input"
                                placeholder="Enter phone number"
                                value={phone}
                                onChange={e => setPhone(e.target.value)}
                                required
                            />
                        </div>
                        <div className="form-group">
                            <label className="form-label"><Stethoscope size={14} /> Select Doctor</label>
                            <select
                                className="form-select"
                                value={selectedDoctor}
                                onChange={e => setSelectedDoctor(e.target.value)}
                                required
                            >
                                <option value="">Choose a doctor</option>
                                {clinicDoctors.map(d => (
                                    <option key={d._id} value={d._id}>{d.name} — {d.specialty}</option>
                                ))}
                            </select>
                        </div>
                        <button type="submit" className="btn btn-primary btn-lg" disabled={!name || !phone || !selectedDoctor || submitting}>
                            <UserPlus size={16} /> {submitting ? 'Registering...' : 'Register & Get Token'}
                        </button>
                    </form>
                </div>

                {registered && (
                    <div className="walkin-result card animate-fade-in-up">
                        <div className="walkin-result-icon">
                            <CheckCircle size={48} />
                        </div>
                        <h3>Walk-in Registered!</h3>
                        <div className="walkin-token-display">
                            <span className="walkin-token-label">Token Number</span>
                            <span className="walkin-token-number token-badge token-ob">{registered.token}</span>
                        </div>
                        <div className="walkin-result-details">
                            <p><strong>Patient:</strong> {registered.name}</p>
                            <p><strong>Phone:</strong> {registered.phone}</p>
                            <p><strong>Doctor:</strong> {registered.doctor?.name}</p>
                        </div>
                        <button className="btn btn-secondary" onClick={() => setRegistered(null)}>Register Another</button>
                    </div>
                )}
            </div>
        </div>
    );
}
