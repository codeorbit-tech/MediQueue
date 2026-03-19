import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Activity, Users, Clock, ChevronRight, ArrowLeft, Stethoscope, Loader } from 'lucide-react';
import { getClinicById, getDoctorsByClinic, getClinicQueuesToday, socket } from '../services/api';
import './LiveTokenPage.css';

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

export default function LiveTokenPage() {
    const { clinicId } = useParams();
    
    const [clinic, setClinic] = useState(null);
    const [doctors, setDoctors] = useState([]);
    const [queues, setQueues] = useState({});
    const [lastUpdate, setLastUpdate] = useState(new Date());
    const [animatingDoc, setAnimatingDoc] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchInitialData = async () => {
            try {
                const [clinicRes, doctorsRes, queuesRes] = await Promise.all([
                    getClinicById(clinicId),
                    getDoctorsByClinic(clinicId),
                    getClinicQueuesToday(clinicId)
                ]);

                setClinic(clinicRes.data);
                setDoctors(doctorsRes.data);
                
                const qMap = {};
                queuesRes.data.forEach(q => {
                    qMap[q.doctorId._id || q.doctorId] = q;
                });
                setQueues(qMap);
            } catch (error) {
                console.error('Error fetching live token data:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchInitialData();
        
        // Setup Socket.IO for real-time updates
        socket.connect();
        socket.emit('join_clinic_room', clinicId);

        socket.on('token_update', (data) => {
            const { doctorId, queue } = data;
            
            setQueues(prev => ({
                ...prev,
                [doctorId]: queue
            }));
            
            setLastUpdate(new Date());
            setAnimatingDoc(doctorId);
            setTimeout(() => setAnimatingDoc(null), 1000);
        });

        return () => {
            socket.emit('leave_clinic_room', clinicId);
            socket.off('token_update');
            socket.disconnect();
        };
    }, [clinicId]);

    if (loading) return <div className="page"><div className="container" style={{display:'flex', justifyContent:'center', marginTop:'4rem'}}><Loader className="spin" size={32} /></div></div>;

    if (!clinic) return (
        <div className="live-token-fullscreen">
            <div className="live-token-empty">
                <Activity size={48} />
                <h2>Clinic not found</h2>
                <Link to="/" className="btn btn-primary" style={{ marginTop: '1rem' }}>Go Home</Link>
            </div>
        </div>
    );

    const activeDoctors = doctors.filter(doc => queues[doc._id] && queues[doc._id].totalCount > 0);
    const inactiveDoctors = doctors.filter(doc => !queues[doc._id] || queues[doc._id].totalCount === 0);

    return (
        <div className="live-token-fullscreen">
            {/* Background */}
            <div className="live-bg">
                <div className="live-bg-gradient"></div>
                <div className="live-bg-circles">
                    <div className="circle c1"></div>
                    <div className="circle c2"></div>
                    <div className="circle c3"></div>
                </div>
            </div>

            <div className="live-content">
                {/* Header */}
                <div className="live-header">
                    <div className="live-header-left">
                        <Link to={`/clinic/${clinicId}`} className="live-back-btn">
                            <ArrowLeft size={18} />
                        </Link>
                        <div className="live-status">
                            <span className="status-dot status-dot-active"></span>
                            <span>LIVE</span>
                        </div>
                    </div>
                    <div className="live-clinic-info">
                        <h2>{clinic.name}</h2>
                        <p>{clinic.address}, {clinic.city}</p>
                    </div>
                    <div className="live-time">
                        Updated: {lastUpdate.toLocaleTimeString()}
                    </div>
                </div>

                {/* All Doctors Grid */}
                <div className="live-doctors-grid">
                    {activeDoctors.map(doc => {
                        const st = queues[doc._id];
                        const waiting = st.queue.filter(t => t.status === 'waiting').length;
                        const inProgress = st.queue.find(t => t.status === 'in-progress');
                        
                        let tokenStr, tokenLabel;
                        if (inProgress) {
                            tokenStr = formatTokenNum(doc.name, inProgress.number);
                            tokenLabel = 'NOW SERVING';
                        } else if (st.currentTokenNumber === 0) {
                            tokenStr = '--';
                            tokenLabel = 'NOT STARTED';
                        } else {
                            tokenStr = '--';
                            tokenLabel = 'DONE FOR NOW';
                        }
                        
                        const isAnimating = animatingDoc === doc._id;

                        return (
                            <div key={doc._id} className={`live-doctor-card ${isAnimating ? 'token-change' : ''}`}>
                                <div className="live-doc-header">
                                    <img src={doc.image || 'https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?w=200&h=200&fit=crop'} alt={doc.name} className="live-doc-avatar" />
                                    <div>
                                        <h3>{doc.name}</h3>
                                        <span className="live-doc-specialty">
                                            <Stethoscope size={12} /> {doc.specialty}
                                        </span>
                                    </div>
                                </div>

                                <div className="live-doc-token">
                                    <span className="live-doc-token-label">{tokenLabel}</span>
                                    <span className="live-doc-token-number">{tokenStr}</span>
                                    {inProgress && <div className="live-doc-pulse-ring"></div>}
                                </div>

                                <div className="live-doc-stats">
                                    <div className="live-doc-stat">
                                        <Users size={16} />
                                        <span><strong>{waiting}</strong> Waiting</span>
                                    </div>
                                    <div className="live-doc-stat">
                                        <Activity size={16} />
                                        <span><strong>{st.servedCount}</strong> Served</span>
                                    </div>
                                    <div className="live-doc-stat">
                                        <Clock size={16} />
                                        <span>~{waiting * 8} min</span>
                                    </div>
                                </div>

                                {/* Next Up */}
                                <div className="live-doc-queue">
                                    <span className="live-doc-queue-label">Coming Up</span>
                                    <div className="live-doc-queue-items">
                                        {st.queue
                                            .filter(t => t.status === 'waiting')
                                            .slice(0, 4)
                                            .map((item, i) => (
                                                <span key={i} className="live-queue-badge">
                                                    {formatTokenNum(doc.name, item.number)}
                                                </span>
                                            ))}
                                        {waiting > 4 && <span className="live-queue-more">+{waiting - 4}</span>}
                                    </div>
                                </div>
                            </div>
                        );
                    })}

                    {inactiveDoctors.map(doc => (
                        <div key={doc._id} className="live-doctor-card inactive">
                            <div className="live-doc-header">
                                <img src={doc.image || 'https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?w=200&h=200&fit=crop'} alt={doc.name} className="live-doc-avatar" />
                                <div>
                                    <h3>{doc.name}</h3>
                                    <span className="live-doc-specialty">
                                        <Stethoscope size={12} /> {doc.specialty}
                                    </span>
                                </div>
                            </div>
                            <div className="live-doc-inactive-msg">
                                <Activity size={24} />
                                <span>No active queue right now</span>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}
