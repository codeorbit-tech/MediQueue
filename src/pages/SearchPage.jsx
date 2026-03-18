import { useState, useMemo, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Search, MapPin, Star, Users, Filter, X, Loader } from 'lucide-react';
import { getClinics, getDoctorsByClinic, getClinicQueuesToday } from '../services/api';
import './SearchPage.css';

// We need to fetch all clinics, then fetch all doctors to compute specialties
// For a production app this would ideally be an API endpoint returning filtered clinics
export default function SearchPage() {
    const [searchParams] = useSearchParams();
    const [city, setCity] = useState(searchParams.get('city') || '');
    const [specialty, setSpecialty] = useState(searchParams.get('specialty') || '');
    const [searchText, setSearchText] = useState('');
    const [showFilters, setShowFilters] = useState(false);

    const [clinics, setClinics] = useState([]);
    const [doctorsMap, setDoctorsMap] = useState({}); // clinicId -> doctors array
    const [queuesMap, setQueuesMap] = useState({});   // clinicId -> queues array
    const [loading, setLoading] = useState(true);
    const [cities, setCities] = useState([]);
    const [specialties, setSpecialties] = useState([]);

    useEffect(() => {
        const fetchAllData = async () => {
            try {
                const clinicsRes = await getClinics();
                const fetchedClinics = clinicsRes.data;
                setClinics(fetchedClinics);

                // Fetch doctors and queues for all clinics
                // In a real app with 1000s of clinics, you'd paginate and lazy load this. 
                // Since this is a small demo, we fetch all.
                const newDocsMap = {};
                const newQueuesMap = {};
                const allSpecialties = new Set();
                const allCities = new Set();

                for (const clinic of fetchedClinics) {
                    allCities.add(clinic.city);
                    try {
                        const [docRes, qRes] = await Promise.all([
                            getDoctorsByClinic(clinic._id),
                            getClinicQueuesToday(clinic._id)
                        ]);
                        newDocsMap[clinic._id] = docRes.data;
                        newQueuesMap[clinic._id] = qRes.data;
                        docRes.data.forEach(d => allSpecialties.add(d.specialty));
                    } catch (e) {
                        console.error(`Error fetching for clinic ${clinic.name}`);
                    }
                }

                setDoctorsMap(newDocsMap);
                setQueuesMap(newQueuesMap);
                setCities(Array.from(allCities).sort());
                setSpecialties(Array.from(allSpecialties).sort());
            } catch (error) {
                console.error('Failed to fetch clinics', error);
            } finally {
                setLoading(false);
            }
        };

        fetchAllData();
    }, []);

    const filtered = useMemo(() => {
        return clinics.filter(c => {
            if (!c.active) return false;
            if (city && c.city !== city) return false;
            if (specialty) {
                const clinicDoctors = doctorsMap[c._id] || [];
                if (!clinicDoctors.some(d => d.specialty === specialty)) return false;
            }
            if (searchText) {
                const q = searchText.toLowerCase();
                if (!c.name.toLowerCase().includes(q) && !c.city.toLowerCase().includes(q)) return false;
            }
            return true;
        });
    }, [city, specialty, searchText, clinics, doctorsMap]);

    if (loading) return <div className="page"><div className="container" style={{ display: 'flex', justifyContent: 'center', marginTop: '4rem' }}><Loader className="spin" size={32} /></div></div>;

    return (
        <div className="page">
            <div className="container">
                <div className="page-header">
                    <h1 className="page-title">Find Clinics</h1>
                    <p className="page-subtitle">Search from {clinics.filter(c => c.active).length} clinics near you</p>
                </div>

                {/* Search Bar */}
                <div className="search-bar-container">
                    <div className="search-bar card">
                        <Search size={20} className="search-bar-icon" />
                        <input
                            type="text"
                            placeholder="Search by clinic name or city..."
                            className="search-bar-input"
                            value={searchText}
                            onChange={e => setSearchText(e.target.value)}
                        />
                        <button className="btn btn-ghost btn-sm filter-toggle" onClick={() => setShowFilters(!showFilters)}>
                            <Filter size={16} /> Filters
                        </button>
                    </div>

                    {showFilters && (
                        <div className="filter-bar card animate-fade-in">
                            <div className="filter-group">
                                <label className="form-label">City</label>
                                <select className="form-select" value={city} onChange={e => setCity(e.target.value)}>
                                    <option value="">All Cities</option>
                                    {cities.map(c => <option key={c} value={c}>{c}</option>)}
                                </select>
                            </div>
                            <div className="filter-group">
                                <label className="form-label">Specialty</label>
                                <select className="form-select" value={specialty} onChange={e => setSpecialty(e.target.value)}>
                                    <option value="">All Specialties</option>
                                    {specialties.map(s => <option key={s} value={s}>{s}</option>)}
                                </select>
                            </div>
                            <button className="btn btn-ghost btn-sm" onClick={() => { setCity(''); setSpecialty(''); setSearchText(''); }}>
                                <X size={14} /> Clear
                            </button>
                        </div>
                    )}
                </div>

                {/* Results */}
                <div className="search-results-info">
                    <span>{filtered.length} clinic{filtered.length !== 1 ? 's' : ''} found</span>
                    {(city || specialty) && (
                        <div className="active-filters">
                            {city && <span className="badge badge-primary">{city} <button onClick={() => setCity('')}><X size={12} /></button></span>}
                            {specialty && <span className="badge badge-primary">{specialty} <button onClick={() => setSpecialty('')}><X size={12} /></button></span>}
                        </div>
                    )}
                </div>

                <div className="search-results-grid">
                    {filtered.map(clinic => {
                        return (
                            <Link to={`/clinic/${clinic._id}`} key={clinic._id} className="search-clinic-card card">
                                <div className="search-clinic-img" style={{ backgroundImage: `url(${clinic.image})` }}>
                                    <div className="clinic-rating"><Star size={12} fill="currentColor" /> {clinic.rating}</div>
                                </div>
                                <div className="search-clinic-body">
                                    <h3>{clinic.name}</h3>
                                    <p className="clinic-location"><MapPin size={14} /> {clinic.address}, {clinic.city}</p>
                                    <p className="clinic-desc">{clinic.description}</p>
                                    <div className="search-clinic-footer">
                                        <span className="badge badge-primary"><Users size={12} /> {(doctorsMap[clinic._id] || []).length} Doctors</span>
                                        <span className="clinic-hours">{clinic.workingHours}</span>
                                    </div>
                                </div>
                            </Link>
                        );
                    })}
                </div>

                {filtered.length === 0 && (
                    <div className="empty-state">
                        <Search size={48} />
                        <h3>No clinics found</h3>
                        <p>Try adjusting your search filters</p>
                    </div>
                )}
            </div>
        </div>
    );
}
