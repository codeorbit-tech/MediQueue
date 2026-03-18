import { useState, useEffect } from 'react';
import { Users, Filter, Loader } from 'lucide-react';
import { getDoctorsByClinic, getDoctorQueueToday, socket } from '../../services/api';
import './QueueView.css';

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

export default function QueueView() {
    const todayStr = new Date().toLocaleDateString('en-CA'); // YYYY-MM-DD local
    const [filter, setFilter] = useState('all');
    const [doctors, setDoctors] = useState([]);
    const [doctor, setDoctor] = useState(null);
    const [selectedDate, setSelectedDate] = useState(todayStr);
    const [state, setState] = useState(null);
    const [loading, setLoading] = useState(true);

    const assistant = JSON.parse(localStorage.getItem('mediqueue_assistant') || '{}');
    const clinicId = assistant.clinicId;

    useEffect(() => {
        const fetchDoctors = async () => {
            if (!clinicId) { setLoading(false); return; }
            try {
                const doctorsRes = await getDoctorsByClinic(clinicId);
                const docs = doctorsRes.data;
                setDoctors(docs);
                if (docs.length > 0) {
                    setDoctor(docs[0]);
                }
            } catch (error) {
                console.error('Error fetching doctors:', error);
            } finally {
                setLoading(false);
            }
        };
        fetchDoctors();

        if (clinicId) {
            socket.connect();
            socket.emit('join_clinic_room', clinicId);
            return () => {
                socket.emit('leave_clinic_room', clinicId);
                socket.disconnect();
            };
        }
    }, [clinicId]);

    // Socket listener for real-time updates - needs to depend on selectedDate to avoid stale closures
    useEffect(() => {
        if (!clinicId) return;

        const handleUpdate = (data) => {
            // Only update if the update matches the doctor and date we are currently viewing
            if (data.queue && data.queue.date === selectedDate && doctor?._id === data.doctorId) {
                setState(data.queue);
            }
        };

        socket.on('token_update', handleUpdate);
        return () => {
            socket.off('token_update', handleUpdate);
        };
    }, [clinicId, selectedDate, doctor]);

    // Fetch queue data whenever the active doctor or selected date changes
    useEffect(() => {
        const fetchDoctorQueue = async () => {
            if (!doctor) {
                setState(null);
                return;
            }
            try {
                setLoading(true);
                const queueRes = await getDoctorQueueToday(doctor._id, selectedDate);
                setState(queueRes.data);
            } catch (error) {
                console.error('Error fetching doctor queue:', error);
                setState(null);
            } finally {
                setLoading(false);
            }
        };
        fetchDoctorQueue();
    }, [doctor, selectedDate]);

    if (loading) return <div className="queue-view-page"><div style={{display:'flex', justifyContent:'center', padding:'4rem'}}><Loader className="spin" size={32} /></div></div>;

    if (!state || !doctor) return <div className="queue-view-page"><div className="dash-topbar"><div><h1 className="dash-title">Queue View</h1><p className="dash-subtitle">No queue data available.</p></div></div></div>;

    const filteredQueue = state.queue.filter(item => {
        if (filter === 'all') return true;
        return item.status === filter;
    });

    const statusCounts = {
        all: state.queue.length,
        waiting: state.queue.filter(t => t.status === 'waiting').length,
        'in-progress': state.queue.filter(t => t.status === 'in-progress').length,
        done: state.queue.filter(t => t.status === 'done').length,
    };

    return (
        <div className="queue-view-page">
            <div className="dash-topbar">
                <div>
                    <h1 className="dash-title"><Users size={28} /> Queue View</h1>
                    <p className="dash-subtitle">
                        Full queue for {doctor?.name} on {new Date(selectedDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                    </p>
                </div>
                <div className="dash-date" style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <input 
                        type="date" 
                        className="form-input" 
                        value={selectedDate} 
                        onChange={(e) => setSelectedDate(e.target.value)}
                        style={{ padding: '4px 8px', width: 'auto', border: '1px solid var(--gray-300)' }}
                    />
                </div>
            </div>

            {/* Doctor Tabs */}
            {doctors.length > 1 && (
                <div className="dash-tabs" style={{ display: 'flex', gap: '8px', marginBottom: '20px', overflowX: 'auto', paddingBottom: '8px' }}>
                    {doctors.map(d => (
                        <button
                            key={d._id}
                            className={`btn ${doctor?._id === d._id ? 'btn-primary' : 'btn-secondary'}`}
                            onClick={() => setDoctor(d)}
                            style={{ whiteSpace: 'nowrap' }}
                        >
                            {d.name}
                        </button>
                    ))}
                </div>
            )}

            {/* Filter Tabs */}
            <div className="queue-filters">
                {[
                    { key: 'all', label: 'All' },
                    { key: 'waiting', label: 'Waiting' },
                    { key: 'in-progress', label: 'In Progress' },
                    { key: 'done', label: 'Done' },
                ].map(f => (
                    <button
                        key={f.key}
                        className={`queue-filter-btn ${filter === f.key ? 'active' : ''}`}
                        onClick={() => setFilter(f.key)}
                    >
                        {f.label}
                        <span className="filter-count">{statusCounts[f.key]}</span>
                    </button>
                ))}
            </div>

            {/* Queue Table */}
            <div className="card queue-table-card">
                <div className="table-container">
                    <table className="table">
                        <thead>
                            <tr>
                                <th>#</th>
                                <th>Token</th>
                                <th>Patient Name</th>
                                <th>Phone</th>
                                <th>Status</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredQueue.map((item, i) => (
                                <tr key={i} className={item.status === 'in-progress' ? 'queue-row-active' : ''}>
                                    <td>{i + 1}</td>
                                    <td>
                                        <span className="token-badge token-ob">
                                            {formatTokenNum(doctor.name, item.number)}
                                        </span>
                                    </td>
                                    <td className="queue-patient-name">{item.name}</td>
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
                {filteredQueue.length === 0 && (
                    <div className="empty-state" style={{ padding: '2rem' }}>
                        <Filter size={32} />
                        <p>No patients match this filter</p>
                    </div>
                )}
            </div>
        </div>
    );
}
