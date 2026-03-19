import { useState, useEffect } from 'react';
import { Users, UserPlus, CheckCircle, SkipForward, ChevronRight, Activity, Clock, Loader } from 'lucide-react';
import { getDoctorsByClinic, getDoctorQueueToday, nextToken, skipToken, getClinicById, toggleClinicOpen, toggleDoctorAvailability, socket } from '../../services/api';
import './Dashboard.css';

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

export default function AssistantDashboard() {
    const todayStr = new Date().toLocaleDateString('en-CA'); // YYYY-MM-DD local
    const [clinic, setClinic] = useState(null);
    const [doctors, setDoctors] = useState([]);
    const [doctor, setDoctor] = useState(null);
    const [state, setState] = useState(null);
    const [loading, setLoading] = useState(true);
    const [actionLoading, setActionLoading] = useState(false);

    // Get the assistant's assigned clinic from localStorage
    const assistant = JSON.parse(localStorage.getItem('mediqueue_assistant') || '{}');
    const clinicId = assistant.clinicId;

    useEffect(() => {
        const fetchData = async () => {
            if (!clinicId) { setLoading(false); return; }
            try {
                const [clinicRes, doctorsRes] = await Promise.all([
                    getClinicById(clinicId),
                    getDoctorsByClinic(clinicId)
                ]);
                setClinic(clinicRes.data);

                // Load all doctors for the clinic
                const docs = doctorsRes.data;
                setDoctors(docs);
                if (docs.length > 0) {
                    setDoctor(docs[0]);
                }
            } catch (error) {
                console.error('Error fetching dashboard data:', error);
            } finally {
                setLoading(false);
            }
        };
        fetchData();

        // Socket.IO for real-time updates
        if (clinicId) {
            socket.connect();
            socket.emit('join_clinic_room', clinicId);
            return () => {
                socket.emit('leave_clinic_room', clinicId);
                socket.disconnect();
            };
        }
    }, [clinicId]);

    // Socket listener for real-time updates
    useEffect(() => {
        if (!clinicId) return;

        const handleUpdate = (data) => {
            // Only update if the update matches the doctor and date we are currently managing
            if (data.queue && data.queue.date === todayStr && doctor?._id === data.doctorId) {
                setState(data.queue);
            }
        };

        socket.on('token_update', handleUpdate);
        return () => socket.off('token_update', handleUpdate);
    }, [clinicId, todayStr, doctor]);

    // Fetch queue data whenever the active doctor changes
    useEffect(() => {
        const fetchDoctorQueue = async () => {
            if (!doctor) {
                setState(null);
                return;
            }
            try {
                setLoading(true);
                const queueRes = await getDoctorQueueToday(doctor._id, todayStr);
                setState(queueRes.data);
            } catch (error) {
                console.error('Error fetching doctor queue:', error);
                setState(null);
            } finally {
                setLoading(false);
            }
        };
        fetchDoctorQueue();
    }, [doctor]);

    const handleNext = async () => {
        if (!doctor) return;
        setActionLoading(true);
        try {
            const res = await nextToken(doctor._id);
            setState(res.data);
        } catch (error) {
            console.error('Error calling next:', error);
        } finally {
            setActionLoading(false);
        }
    };

    const handleSkip = async () => {
        if (!doctor) return;
        setActionLoading(true);
        try {
            const res = await skipToken(doctor._id);
            setState(res.data);
        } catch (error) {
            console.error('Error skipping:', error);
        } finally {
            setActionLoading(false);
        }
    };

    if (loading) return <div className="assistant-dashboard"><div style={{display:'flex', justifyContent:'center', padding:'4rem'}}><Loader className="spin" size={32} /></div></div>;

    if (!clinicId) return <div className="assistant-dashboard"><div className="dash-topbar"><p>No clinic assigned. Please contact admin.</p></div></div>;

    if (!state || !doctor) return <div className="assistant-dashboard"><div className="dash-topbar"><div><h1 className="dash-title">Dashboard</h1><p className="dash-subtitle">No active queue or no doctors in this clinic.</p></div></div></div>;

    const waiting = state.queue.filter(t => t.status === 'waiting');
    const inProgress = state.queue.find(t => t.status === 'in-progress');
    const done = state.queue.filter(t => t.status === 'done');

    const currentTokenStr = inProgress
        ? formatTokenNum(doctor.name, inProgress.number)
        : (state.currentTokenNumber === 0 ? 'Not Started' : 'Done for now');

    const handleToggleClinicOpen = async () => {
        if (!clinic) return;
        try {
            const res = await toggleClinicOpen(clinic._id);
            setClinic(res.data);
        } catch (error) {
            console.error('Failed to toggle clinic open status', error);
        }
    };

    const handleToggleDoctor = async () => {
        if (!doctor) return;
        setActionLoading(true);
        try {
            const res = await toggleDoctorAvailability(doctor._id);
            setDoctor(res.data);
            // Update the doctors array so the tab maintains the correct state
            setDoctors(doctors.map(d => d._id === doctor._id ? res.data : d));
        } catch (error) {
            console.error('Error toggling doctor availability:', error);
        } finally {
            setActionLoading(false);
        }
    };

    return (
        <div className="assistant-dashboard">
            {/* Top Bar */}
            <div className="dash-topbar" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                    <h1 className="dash-title">Dashboard</h1>
                    <p className="dash-subtitle">{clinic?.name}</p>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                    <div className="dash-date">
                        <Clock size={16} />
                        {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}
                    </div>
                    
                    <button 
                        onClick={handleToggleClinicOpen}
                        className={`btn ${clinic?.isOpen ? 'btn-success' : 'btn-danger'}`}
                        style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
                    >
                        <div className={`status-dot ${clinic?.isOpen ? 'status-dot-active' : ''}`} style={!clinic?.isOpen ? { background: '#fff' } : {}}></div>
                        {clinic?.isOpen ? 'Clinic Open' : 'Clinic Closed'}
                    </button>
                </div>
            </div>

            {/* Doctor Tabs */}
            {doctors.length > 1 && (
                <div className="dash-tabs" style={{ display: 'flex', gap: '8px', marginBottom: '1.5rem', overflowX: 'auto', paddingBottom: '8px' }}>
                    {doctors.map(d => (
                        <button
                            key={d._id}
                            className={`btn ${doctor?._id === d._id ? 'btn-primary' : 'btn-secondary'}`}
                            onClick={() => setDoctor(d)}
                        >
                            {d.name}
                        </button>
                    ))}
                </div>
            )}

            {/* Doctor Availability Toggle */}
            {doctor && (
                <div className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', padding: '1rem', background: doctor.isAvailable !== false ? '#f0fdf4' : '#fef2f2', border: doctor.isAvailable !== false ? '1px solid #bbf7d0' : '1px solid #fecaca' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                        <div className={`status-dot ${doctor.isAvailable !== false ? 'status-dot-active' : ''}`} style={doctor.isAvailable === false ? { background: '#ef4444', animation: 'none' } : {}}></div>
                        <strong style={{ color: doctor.isAvailable !== false ? '#166534' : '#991b1b' }}>
                            {doctor.name} is {doctor.isAvailable !== false ? 'Available' : 'Unavailable'} Today
                        </strong>
                    </div>
                    <button 
                        onClick={handleToggleDoctor} 
                        className={`btn ${doctor.isAvailable !== false ? 'btn-danger' : 'btn-success'} btn-sm`}
                        disabled={actionLoading}
                    >
                        Mark as {doctor.isAvailable !== false ? 'Unavailable' : 'Available'}
                    </button>
                </div>
            )}

            {/* Stats */}
            <div className="dash-stats-grid">
                <div className="stat-card">
                    <div className="stat-icon" style={{ background: 'var(--primary-50)', color: 'var(--primary-600)' }}>
                        <Users size={22} />
                    </div>
                    <div>
                        <div className="stat-value">{state.queue.length}</div>
                        <div className="stat-label">Total Patients</div>
                    </div>
                </div>
                <div className="stat-card">
                    <div className="stat-icon" style={{ background: '#dbeafe', color: '#2563eb' }}>
                        <Activity size={22} />
                    </div>
                    <div>
                        <div className="stat-value">{waiting.length}</div>
                        <div className="stat-label">Waiting</div>
                    </div>
                </div>
                <div className="stat-card">
                    <div className="stat-icon" style={{ background: '#fef3c7', color: '#d97706' }}>
                        <UserPlus size={22} />
                    </div>
                    <div>
                        <div className="stat-value">{state.totalCount}</div>
                        <div className="stat-label">Total Today</div>
                    </div>
                </div>
                <div className="stat-card">
                    <div className="stat-icon" style={{ background: '#dcfce7', color: '#16a34a' }}>
                        <CheckCircle size={22} />
                    </div>
                    <div>
                        <div className="stat-value">{done.length}</div>
                        <div className="stat-label">Served</div>
                    </div>
                </div>
            </div>

            {/* Current Token + Controls */}
            <div className="dash-control-section">
                <div className="dash-current-token card">
                    <div className="current-token-header">
                        <span className="status-dot status-dot-active"></span>
                        <span>Currently Serving</span>
                    </div>
                    <div className="current-token-number">{currentTokenStr}</div>
                    {inProgress ? (
                        <div className="current-patient-info">
                            <span className="current-patient-name">{inProgress.name}</span>
                            <span className="current-patient-phone">{inProgress.phone}</span>
                        </div>
                    ) : (
                        <div className="current-patient-info" style={{ opacity: 0.6, fontStyle: 'italic' }}>
                            <span className="current-patient-name">No patient currently being served</span>
                        </div>
                    )}
                    <div className="token-controls">
                        <button className="btn btn-primary btn-lg token-next-btn" onClick={handleNext} disabled={(!inProgress && waiting.length === 0) || actionLoading}>
                            <ChevronRight size={18} /> {actionLoading ? 'Processing...' : (waiting.length === 0 && inProgress ? 'Finish Token' : 'Next Token')}
                        </button>
                        <button className="btn btn-danger btn-sm" onClick={handleSkip} disabled={!inProgress || actionLoading}>
                            <SkipForward size={14} /> Skip
                        </button>
                    </div>
                    <div className="waiting-count">
                        <Users size={14} /> {waiting.length} patients waiting
                    </div>
                </div>

                {/* Queue List */}
                <div className="dash-queue-list card">
                    <h3>Today's Queue</h3>
                    <div className="queue-table-wrap">
                        <table className="table">
                            <thead>
                                <tr>
                                    <th>Token</th>
                                    <th>Patient</th>
                                    <th>Phone</th>
                                    <th>Status</th>
                                </tr>
                            </thead>
                            <tbody>
                                {state.queue.map((item, i) => (
                                    <tr key={i} className={item.status === 'in-progress' ? 'queue-row-active' : ''}>
                                        <td>
                                            <span className="token-badge token-ob">
                                                {formatTokenNum(doctor.name, item.number)}
                                            </span>
                                        </td>
                                        <td>{item.name}</td>
                                        <td>{item.phone}</td>
                                        <td>
                                            <span className={`badge ${item.status === 'done' ? 'badge-success' :
                                                item.status === 'in-progress' ? 'badge-info' :
                                                    item.status === 'skipped' ? 'badge-danger' :
                                                        'badge-warning'
                                                }`}>
                                                {item.status === 'in-progress' ? 'In Progress' : item.status.charAt(0).toUpperCase() + item.status.slice(1)}
                                            </span>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </div>
    );
}
