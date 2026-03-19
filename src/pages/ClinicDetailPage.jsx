import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { MapPin, Phone, Clock, Star, Stethoscope, Calendar, Users, Activity, ExternalLink, Loader } from 'lucide-react';
import { getClinicById, getDoctorsByClinic, getClinicQueuesToday } from '../services/api';
import './ClinicDetailPage.css';

// Local formatting helpers
const getDoctorInitials = (doctorName) => {
    if (!doctorName) return '';
    const parts = doctorName.replace(/^Dr\.?\s*/i, '').trim().split(/\s+/);
    if (parts.length >= 2) return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
    return parts[0].substring(0, 2).toUpperCase();
};

const formatTokenNum = (doctorName, tokenNumber) => {
    const isMultiDoc = true;
    const numStr = String(tokenNumber).padStart(3, '0');
    return isMultiDoc ? `${getDoctorInitials(doctorName)}-${numStr}` : numStr;
};

export default function ClinicDetailPage() {
    const { id } = useParams();

    const [clinic, setClinic] = useState(null);
    const [doctors, setDoctors] = useState([]);
    const [queues, setQueues] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchClinicData = async () => {
            try {
                const [clinicRes, doctorsRes, queuesRes] = await Promise.all([
                    getClinicById(id),
                    getDoctorsByClinic(id),
                    getClinicQueuesToday(id)
                ]);

                setClinic(clinicRes.data);
                setDoctors(doctorsRes.data);
                setQueues(queuesRes.data);
            } catch (error) {
                console.error('Failed to fetch clinic details', error);
            } finally {
                setLoading(false);
            }
        };

        fetchClinicData();
    }, [id]);

    if (loading) return <div className="page"><div className="container" style={{ display: 'flex', justifyContent: 'center', marginTop: '4rem' }}><Loader className="spin" size={32} /></div></div>;

    if (!clinic) return (
        <div className="page"><div className="container"><div className="empty-state"><h3>Clinic not found</h3></div></div></div>
    );

    return (
        <div className="clinic-detail-page">
            {/* Hero */}
            <div className="clinic-hero" style={{ backgroundImage: `url(${clinic.image})` }}>
                <div className="clinic-hero-overlay">
                    <div className="container">
                        <div className="clinic-hero-content">
                            <h1>{clinic.name}</h1>
                            <div className="clinic-hero-info">
                                <span><MapPin size={16} /> {clinic.address}, {clinic.city}</span>
                                <span><Phone size={16} /> {clinic.phone}</span>
                                <span><Clock size={16} /> {clinic.workingHours}</span>
                                <span className="clinic-hero-rating"><Star size={14} fill="currentColor" /> {clinic.rating}</span>
                                <span className={`badge ${clinic.isOpen ? 'badge-success' : 'badge-danger'}`} style={{marginLeft: 'auto'}}>
                                    {clinic.isOpen ? 'Open Today' : 'Currently Closed'}
                                </span>
                            </div>
                            <p className="clinic-hero-desc">{clinic.description}</p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Content */}
            <div className="clinic-detail-content">
                <div className="container">

                    {/* Section title + View All Live link */}
                    <div className="clinic-doctors-header">
                        <h2><Stethoscope size={22} /> Our Doctors ({doctors.length})</h2>
                        <Link to={`/live-token/${clinic._id}`} className="btn btn-primary btn-sm">
                            <Activity size={14} /> View All Live Tokens
                        </Link>
                    </div>

                    {/* Each Doctor gets their own full card */}
                    <div className="doctor-cards-list">
                        {doctors.map(doc => {
                            // Find queue for this doctor
                            const ts = queues.find(q => q.doctorId._id === doc._id);
                            const waiting = ts ? ts.queue.filter(t => t.status === 'waiting').length : 0;
                            const inProgress = ts ? ts.queue.find(t => t.status === 'in-progress') : null;
                            const isQueueActive = ts && ts.totalCount > 0;

                            let tokenStr = '--';
                            let tokenLabel = 'NOT STARTED';
                            let isServing = false;

                            if (!clinic.isOpen) {
                                tokenLabel = 'CLINIC CLOSED';
                            } else if (inProgress) {
                                tokenStr = formatTokenNum(doc.name, inProgress.number);
                                tokenLabel = 'NOW SERVING';
                                isServing = true;
                            } else if (ts && ts.currentTokenNumber > 0) {
                                tokenLabel = 'DONE FOR NOW';
                            }

                            return (
                                <div key={doc._id} className="doctor-full-card card">
                                    {/* Doctor Info Row */}
                                    <div className="doctor-full-top">
                                        <img src={doc.image || 'https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?w=200&h=200&fit=crop'} alt={doc.name} className="doctor-avatar" />
                                        <div className="doctor-info">
                                            <h3>{doc.name}</h3>
                                            <span className="badge badge-primary">{doc.specialty}</span>
                                            <div className="doctor-days">
                                                <Calendar size={14} />
                                                <span>{doc.availableDays.join(', ')}</span>
                                            </div>
                                            <div style={{ marginTop: '0.5rem' }}>
                                                <span className={`badge ${(doc.isAvailable !== false && clinic.isOpen) ? 'badge-success' : 'badge-danger'}`}>
                                                    {(doc.isAvailable !== false && clinic.isOpen) ? 'Available Today' : (!clinic.isOpen ? 'Clinic Closed' : 'Unavailable Today')}
                                                </span>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Live Token Section — separate element per doctor */}
                                    {isQueueActive ? (
                                        <div className="doctor-live-section">
                                            <div className="doctor-live-left">
                                                <div className="doctor-live-badge">
                                                    {isServing && <span className="status-dot status-dot-active"></span>}
                                                    <span className="doctor-live-label">{tokenLabel}</span>
                                                </div>
                                                <span className="doctor-live-token-num">{tokenStr}</span>
                                            </div>
                                            <div className="doctor-live-stats">
                                                <div className="doctor-live-stat">
                                                    <Users size={14} />
                                                    <span><strong>{waiting}</strong> waiting</span>
                                                </div>
                                                <div className="doctor-live-stat">
                                                    <Activity size={14} />
                                                    <span><strong>{ts.servedCount}</strong> served</span>
                                                </div>
                                                <div className="doctor-live-stat">
                                                    <Clock size={14} />
                                                    <span>~{waiting * 8} min est.</span>
                                                </div>
                                            </div>
                                        </div>
                                    ) : (
                                        <div className="doctor-live-section doctor-live-inactive">
                                            <span className="doctor-live-inactive-text">
                                                {!clinic.isOpen ? 'Clinic is currently closed' : 'No active queue right now'}
                                            </span>
                                        </div>
                                    )}

                                    {/* Action buttons — separate per doctor */}
                                    <div className="doctor-full-actions">
                                        {clinic.isOpen && doc.isAvailable !== false ? (
                                            <Link to={`/book/${clinic._id}/${doc._id}`} className="btn btn-primary doctor-action-btn">
                                                Book Appointment
                                            </Link>
                                        ) : (
                                            <button className="btn btn-primary doctor-action-btn" disabled style={{ opacity: 0.6, cursor: 'not-allowed' }}>
                                                {!clinic.isOpen ? 'Clinic Closed' : 'Doctor Unavailable'}
                                            </button>
                                        )}
                                        <Link to={`/live-token/${clinic._id}`} className="btn btn-secondary doctor-action-btn">
                                            <ExternalLink size={14} /> Live Token Screen
                                        </Link>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </div>
        </div>
    );
}
