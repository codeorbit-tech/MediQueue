import { useState, useEffect } from 'react';
import { Building2, Stethoscope, UserCog, Calendar, TrendingUp, Activity, Loader } from 'lucide-react';
import { getAllClinics, getAllDoctors, getAssistants } from '../../services/api';
import './Dashboard.css';

export default function AdminDashboard() {
    const [clinics, setClinics] = useState([]);
    const [doctorCount, setDoctorCount] = useState(0);
    const [assistantCount, setAssistantCount] = useState(0);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchStats = async () => {
            try {
                const [clinicsRes, doctorsRes, assistantsRes] = await Promise.all([
                    getAllClinics(),
                    getAllDoctors(),
                    getAssistants()
                ]);
                setClinics(clinicsRes.data);
                setDoctorCount(doctorsRes.data.length);
                setAssistantCount(assistantsRes.data.length);
            } catch (error) {
                console.error('Error fetching admin stats:', error);
            } finally {
                setLoading(false);
            }
        };
        fetchStats();
    }, []);

    if (loading) return <div className="admin-dashboard"><div style={{display:'flex', justifyContent:'center', padding:'4rem'}}><Loader className="spin" size={32} /></div></div>;

    const activeClinics = clinics.filter(c => c.active).length;

    return (
        <div className="admin-dashboard">
            <div className="dash-topbar">
                <div>
                    <h1 className="dash-title">Admin Dashboard</h1>
                    <p className="dash-subtitle">MediQueue Platform Overview</p>
                </div>
            </div>

            {/* Stats */}
            <div className="dash-stats-grid">
                <div className="stat-card">
                    <div className="stat-icon" style={{ background: '#dbeafe', color: '#2563eb' }}>
                        <Building2 size={22} />
                    </div>
                    <div>
                        <div className="stat-value">{clinics.length}</div>
                        <div className="stat-label">Total Clinics</div>
                    </div>
                </div>
                <div className="stat-card">
                    <div className="stat-icon" style={{ background: '#dcfce7', color: '#16a34a' }}>
                        <Activity size={22} />
                    </div>
                    <div>
                        <div className="stat-value">{activeClinics}</div>
                        <div className="stat-label">Active Clinics</div>
                    </div>
                </div>
                <div className="stat-card">
                    <div className="stat-icon" style={{ background: 'var(--primary-50)', color: 'var(--primary-600)' }}>
                        <Stethoscope size={22} />
                    </div>
                    <div>
                        <div className="stat-value">{doctorCount}</div>
                        <div className="stat-label">Doctors</div>
                    </div>
                </div>
                <div className="stat-card">
                    <div className="stat-icon" style={{ background: '#fef3c7', color: '#d97706' }}>
                        <UserCog size={22} />
                    </div>
                    <div>
                        <div className="stat-value">{assistantCount}</div>
                        <div className="stat-label">Assistants</div>
                    </div>
                </div>
            </div>

            {/* Recent Activity */}
            <div className="admin-grid">
                <div className="card admin-activity-card">
                    <h3>Recent Activity</h3>
                    <div className="activity-list">
                        {[
                            { icon: Building2, text: 'Platform stats loaded from live database', time: 'Just now', color: '#2563eb' },
                            { icon: Stethoscope, text: `${doctorCount} doctors registered on the platform`, time: 'Current', color: 'var(--primary-600)' },
                            { icon: UserCog, text: `${assistantCount} assistant accounts active`, time: 'Current', color: '#d97706' },
                            { icon: Activity, text: `${activeClinics} of ${clinics.length} clinics are active`, time: 'Current', color: '#16a34a' },
                            { icon: Calendar, text: 'All data is fetched in real-time from the backend', time: 'Live', color: '#8b5cf6' },
                            { icon: TrendingUp, text: 'Use management pages to add clinics, doctors, and assistants', time: 'Tip', color: '#ec4899' },
                        ].map((item, i) => (
                            <div key={i} className="activity-item">
                                <div className="activity-icon" style={{ background: `${item.color}15`, color: item.color }}>
                                    <item.icon size={16} />
                                </div>
                                <div className="activity-content">
                                    <p>{item.text}</p>
                                    <span>{item.time}</span>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                <div className="card admin-clinics-overview">
                    <h3>Clinic Overview</h3>
                    <div className="clinics-mini-list">
                        {clinics.length === 0 ? (
                            <p style={{color: 'var(--text-muted)', textAlign: 'center', padding: '2rem'}}>No clinics yet. Add one from the Clinics page.</p>
                        ) : clinics.map(clinic => (
                            <div key={clinic._id} className="clinic-mini-item">
                                <div className="clinic-mini-info">
                                    <span className="clinic-mini-name">{clinic.name}</span>
                                    <span className="clinic-mini-city">{clinic.city}</span>
                                </div>
                                <span className={`badge ${clinic.active ? 'badge-success' : 'badge-danger'}`}>
                                    {clinic.active ? 'Active' : 'Inactive'}
                                </span>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}
