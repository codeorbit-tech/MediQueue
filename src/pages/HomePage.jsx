import { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Search, Clock, Users, Smartphone, Star, MapPin, Activity, Shield, Zap, ArrowRight, Loader } from 'lucide-react';
import { getClinics, getDoctorsByClinic } from '../services/api';
import './HomePage.css';

export default function HomePage() {
    const [searchText, setSearchText] = useState('');
    const [counters, setCounters] = useState({ clinics: 0, doctors: 0, patients: 0 });
    const [clinics, setClinics] = useState([]);
    const [doctorsMap, setDoctorsMap] = useState({});
    const [loading, setLoading] = useState(true);

    // Fetch clinics and doctors from API
    useEffect(() => {
        const fetchData = async () => {
            try {
                const clinicsRes = await getClinics();
                const allClinics = clinicsRes.data;
                setClinics(allClinics);

                // Fetch doctors for each clinic
                const docMap = {};
                await Promise.all(allClinics.map(async (c) => {
                    try {
                        const res = await getDoctorsByClinic(c._id);
                        docMap[c._id] = res.data;
                    } catch { docMap[c._id] = []; }
                }));
                setDoctorsMap(docMap);
            } catch (error) {
                console.error('Failed to fetch homepage data', error);
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, []);

    // Animated counters
    useEffect(() => {
        const targets = { clinics: 120, doctors: 450, patients: 25000 };
        const duration = 2000;
        const steps = 60;
        const interval = duration / steps;
        let step = 0;
        const timer = setInterval(() => {
            step++;
            const progress = step / steps;
            setCounters({
                clinics: Math.floor(targets.clinics * progress),
                doctors: Math.floor(targets.doctors * progress),
                patients: Math.floor(targets.patients * progress),
            });
            if (step >= steps) clearInterval(timer);
        }, interval);
        return () => clearInterval(timer);
    }, []);

    // Filter active clinics based on search text
    const activeClinics = useMemo(() => {
        const active = clinics.filter(c => c.active);
        if (!searchText.trim()) return active;
        const q = searchText.toLowerCase();
        return active.filter(c =>
            c.name.toLowerCase().includes(q) ||
            c.city.toLowerCase().includes(q) ||
            (c.description || '').toLowerCase().includes(q) ||
            (doctorsMap[c._id] || []).some(d =>
                d.name.toLowerCase().includes(q) || d.specialty.toLowerCase().includes(q)
            )
        );
    }, [searchText, clinics, doctorsMap]);

    const getClinicDoctorCount = (clinicId) => (doctorsMap[clinicId] || []).length;

    return (
        <div className="home-page">
            {/* Hero Section */}
            <section className="hero">
                <div className="hero-bg">
                    <div className="hero-gradient"></div>
                    <div className="hero-pattern"></div>
                </div>
                <div className="container hero-content hero-content-centered">
                    <div className="hero-text animate-fade-in-up">
                        <div className="hero-badge">
                            <Activity size={14} />
                            <span>Smart Appointment Booking</span>
                        </div>
                        <h1>Skip the Queue.<br /><span className="hero-highlight">Book Smart.</span></h1>
                        <p className="hero-subtitle">
                            Book appointments online, get your token number instantly, and track live queue status
                            from home. Know exactly when to arrive — no more waiting in long lines.
                        </p>
                        <div className="hero-search">
                            <div className="hero-search-fields">
                                <div className="search-field">
                                    <Search size={18} className="search-icon" />
                                    <input
                                        type="text"
                                        className="search-input-hero"
                                        placeholder="Search clinics, doctors, specialties, or city..."
                                        value={searchText}
                                        onChange={e => setSearchText(e.target.value)}
                                    />
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Clinics Listing — directly below hero */}
            <section className="clinics-listing-section">
                <div className="container">
                    <div className="section-header">
                        <h2>{searchText ? `Results for "${searchText}"` : 'Available Clinics'}</h2>
                        <p>{activeClinics.length} clinic{activeClinics.length !== 1 ? 's' : ''} found</p>
                    </div>

                    <div className="search-results-grid">
                        {loading ? (
                            <div style={{ display: 'flex', justifyContent: 'center', padding: '2rem', gridColumn: '1/-1' }}>
                                <Loader className="spin" size={32} />
                            </div>
                        ) : activeClinics.map(clinic => (
                            <Link to={`/clinic/${clinic._id}`} key={clinic._id} className="search-clinic-card card">
                                <div className="search-clinic-img" style={{ backgroundImage: `url(${clinic.image})` }}>
                                    <div className="clinic-rating"><Star size={12} fill="currentColor" /> {clinic.rating}</div>
                                </div>
                                <div className="search-clinic-body">
                                    <h3>{clinic.name}</h3>
                                    <p className="clinic-location"><MapPin size={14} /> {clinic.address}, {clinic.city}</p>
                                    <p className="clinic-desc">{clinic.description}</p>
                                    <div className="search-clinic-footer">
                                        <span className="badge badge-primary"><Users size={12} /> {getClinicDoctorCount(clinic._id)} Doctors</span>
                                        <span className="clinic-hours">{clinic.workingHours}</span>
                                    </div>
                                </div>
                            </Link>
                        ))}
                    </div>

                    {activeClinics.length === 0 && (
                        <div className="empty-state">
                            <Search size={48} />
                            <h3>No clinics found</h3>
                            <p>Try a different search term</p>
                        </div>
                    )}
                </div>
            </section>

            {/* How It Works */}
            <section className="how-it-works">
                <div className="container">
                    <div className="section-header">
                        <h2>How It Works</h2>
                        <p>Three simple steps to a hassle-free clinic visit</p>
                    </div>
                    <div className="steps-grid">
                        {[
                            { icon: Search, num: '01', title: 'Find a Clinic', desc: 'Search by city or specialty. Browse clinics, read details, and check live queue status.' },
                            { icon: Smartphone, num: '02', title: 'Book & Get Token', desc: 'Pick a doctor, choose a date & time slot, and get your token number instantly.' },
                            { icon: Clock, num: '03', title: 'Track & Arrive', desc: 'Watch the live token screen. Leave home when your turn is near — zero waiting time.' },
                        ].map((step, i) => (
                            <div key={i} className="step-card card" style={{ animationDelay: `${i * 0.15}s` }}>
                                <div className="step-num">{step.num}</div>
                                <div className="step-icon-wrap">
                                    <step.icon size={28} />
                                </div>
                                <h3>{step.title}</h3>
                                <p>{step.desc}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Features */}
            <section className="features-section">
                <div className="container">
                    <div className="section-header">
                        <h2>Why Choose MediQueue?</h2>
                        <p>Built for patients who value their time</p>
                    </div>
                    <div className="features-grid">
                        {[
                            { icon: Zap, title: 'Real-Time Updates', desc: 'Live token display updates instantly — no page refresh needed.' },
                            { icon: Shield, title: 'No Double Booking', desc: 'Smart slot management ensures no two patients get the same token.' },
                            { icon: Clock, title: 'Daily Auto-Reset', desc: 'Token numbers reset automatically every day for every doctor.' },
                            { icon: Users, title: 'Walk-in Support', desc: 'Clinics can register walk-in patients alongside online bookings.' },
                            { icon: Star, title: 'Multi-Clinic Platform', desc: 'Hundreds of clinics on one platform, each operating independently.' },
                            { icon: Smartphone, title: 'Works Everywhere', desc: 'Access from phone, tablet, or even a TV in the clinic lobby.' },
                        ].map((f, i) => (
                            <div key={i} className="feature-card">
                                <div className="feature-icon">
                                    <f.icon size={22} />
                                </div>
                                <h4>{f.title}</h4>
                                <p>{f.desc}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Tagline */}
            <section className="stats-section">
                <div className="container">
                    <div style={{ textAlign: 'center', padding: '1rem 0' }}>
                        <span className="counter-value" style={{ fontSize: '2rem', fontStyle: 'italic' }}>
                            "Get your cue, Not a queue"
                        </span>
                    </div>
                </div>
            </section>

            {/* CTA */}
            <section className="cta-section">
                <div className="container">
                    <div className="cta-card card-glass">
                        <h2>Ready to Skip the Queue?</h2>
                        <p>Book your first appointment in under 2 minutes</p>
                        <Link to="/search" className="btn btn-primary btn-lg">
                            Find a Clinic <ArrowRight size={18} />
                        </Link>
                    </div>
                </div>
            </section>
        </div>
    );
}
