import { useState, useEffect, useRef } from 'react';
import { Stethoscope, Plus, Search, Edit2, X, Calendar, Loader, Upload, User, Trash2 } from 'lucide-react';
import { getAllDoctors, getAllClinics, createDoctor, updateDoctor, deleteDoctor } from '../../services/api';
import './Management.css';

const SPECIALTIES = ['Cardiology', 'Dermatology', 'ENT', 'General Medicine', 'Gynecology', 'Neurology', 'Ophthalmology', 'Orthopedics', 'Pediatrics', 'Psychiatry', 'Urology'];
const DEFAULT_DOCTOR_IMG = 'https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?w=200&h=200&fit=crop';

export default function DoctorsManagement() {
    const [doctorsList, setDoctorsList] = useState([]);
    const [clinics, setClinics] = useState([]);
    const [search, setSearch] = useState('');
    const [filterClinic, setFilterClinic] = useState('');
    const [showModal, setShowModal] = useState(false);
    const [editingDoc, setEditingDoc] = useState(null);
    const [form, setForm] = useState({ name: '', clinicId: '', specialty: '', availableDays: [], image: '' });
    const [imagePreview, setImagePreview] = useState('');
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const fileInputRef = useRef(null);

    const dayOptions = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [docsRes, clinicsRes] = await Promise.all([getAllDoctors(), getAllClinics()]);
                setDoctorsList(docsRes.data);
                setClinics(clinicsRes.data);
            } catch (error) {
                console.error('Error fetching doctors:', error);
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, []);

    const filtered = doctorsList.filter(d => {
        const clinicMatch = filterClinic ? (d.clinicId?._id || d.clinicId) === filterClinic : true;
        const searchMatch = search ? d.name.toLowerCase().includes(search.toLowerCase()) || d.specialty.toLowerCase().includes(search.toLowerCase()) : true;
        return clinicMatch && searchMatch;
    });

    const handleImageChange = (e) => {
        const file = e.target.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onloadend = () => {
            setImagePreview(reader.result);
            setForm(prev => ({ ...prev, image: reader.result }));
        };
        reader.readAsDataURL(file);
    };

    const openAdd = () => {
        setEditingDoc(null);
        setForm({ name: '', clinicId: '', specialty: '', availableDays: [], image: '' });
        setImagePreview('');
        setShowModal(true);
    };

    const openEdit = (doc) => {
        setEditingDoc(doc);
        setForm({ name: doc.name, clinicId: doc.clinicId?._id || doc.clinicId, specialty: doc.specialty, availableDays: [...doc.availableDays], image: doc.image || '' });
        setImagePreview(doc.image || '');
        setShowModal(true);
    };

    const toggleDay = (day) => {
        setForm(prev => ({
            ...prev,
            availableDays: prev.availableDays.includes(day) ? prev.availableDays.filter(d => d !== day) : [...prev.availableDays, day]
        }));
    };

    const handleSave = async (e) => {
        e.preventDefault();
        setSaving(true);
        try {
            const payload = { ...form, image: form.image || DEFAULT_DOCTOR_IMG };
            if (editingDoc) {
                const res = await updateDoctor(editingDoc._id, payload);
                setDoctorsList(prev => prev.map(d => d._id === editingDoc._id ? res.data : d));
            } else {
                const res = await createDoctor(payload);
                setDoctorsList(prev => [...prev, res.data]);
            }
            setShowModal(false);
        } catch (error) {
            console.error('Error saving doctor:', error);
            alert(error.response?.data?.message || 'Failed to save doctor');
        } finally {
            setSaving(false);
        }
    };

    const handleDeleteDoctor = async (id) => {
        if (!window.confirm('Are you certain you want to delete this doctor? This action cannot be undone.')) return;
        try {
            await deleteDoctor(id);
            setDoctorsList(prev => prev.filter(d => d._id !== id));
        } catch (error) {
            console.error('Error deleting doctor:', error);
            alert('Failed to delete doctor. Ensure no active queues block the deletion.');
        }
    };

    const getClinicName = (clinicIdField) => {
        if (typeof clinicIdField === 'object' && clinicIdField?.name) return clinicIdField.name;
        const c = clinics.find(cl => cl._id === clinicIdField);
        return c?.name || 'Unknown';
    };

    if (loading) return <div className="management-page"><div style={{display:'flex', justifyContent:'center', padding:'4rem'}}><Loader className="spin" size={32} /></div></div>;

    return (
        <div className="management-page">
            <div className="dash-topbar">
                <div>
                    <h1 className="dash-title"><Stethoscope size={28} /> Doctors Management</h1>
                    <p className="dash-subtitle">Manage doctors across all clinics</p>
                </div>
                <button className="btn btn-primary" onClick={openAdd}><Plus size={16} /> Add Doctor</button>
            </div>

            <div className="management-search card">
                <Search size={18} className="search-bar-icon" />
                <input type="text" className="search-bar-input" placeholder="Search doctors..." value={search} onChange={e => setSearch(e.target.value)} />
                <select className="form-select" style={{ width: '200px' }} value={filterClinic} onChange={e => setFilterClinic(e.target.value)}>
                    <option value="">All Clinics</option>
                    {clinics.map(c => <option key={c._id} value={c._id}>{c.name}</option>)}
                </select>
            </div>

            <div className="card management-table-card">
                <div className="table-container">
                    <table className="table">
                        <thead>
                            <tr>
                                <th>Doctor</th>
                                <th>Specialty</th>
                                <th>Clinic</th>
                                <th>Available Days</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filtered.map(doc => (
                                <tr key={doc._id}>
                                    <td>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                                            <img src={doc.image || DEFAULT_DOCTOR_IMG} alt={doc.name} style={{ width: '36px', height: '36px', borderRadius: '50%', objectFit: 'cover' }} />
                                            <span className="table-name">{doc.name}</span>
                                        </div>
                                    </td>
                                    <td><span className="badge badge-primary">{doc.specialty}</span></td>
                                    <td>{getClinicName(doc.clinicId)}</td>
                                    <td>
                                        <div style={{ display: 'flex', gap: '0.25rem', flexWrap: 'wrap' }}>
                                            {doc.availableDays.map(d => <span key={d} className="badge badge-neutral">{d}</span>)}
                                        </div>
                                    </td>
                                    <td>
                                        <div style={{ display: 'flex', gap: '0.5rem' }}>
                                            <button className="btn btn-ghost btn-icon" onClick={() => openEdit(doc)} title="Edit"><Edit2 size={16} /></button>
                                            <button className="btn btn-ghost btn-icon text-danger" onClick={() => handleDeleteDoctor(doc._id)} title="Delete"><Trash2 size={16} /></button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {showModal && (
                <div className="modal-overlay" onClick={() => setShowModal(false)}>
                    <div className="modal-content" onClick={e => e.stopPropagation()}>
                        <div className="modal-header">
                            <h2 className="modal-title">{editingDoc ? 'Edit Doctor' : 'Add New Doctor'}</h2>
                            <button className="btn btn-ghost btn-icon" onClick={() => setShowModal(false)}><X size={20} /></button>
                        </div>
                        <form onSubmit={handleSave} className="modal-form">
                            {/* Photo Upload */}
                            <div className="form-group">
                                <label className="form-label"><Upload size={14} /> Doctor Photo</label>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                                    <img
                                        src={imagePreview || DEFAULT_DOCTOR_IMG}
                                        alt="Doctor preview"
                                        style={{ width: '64px', height: '64px', borderRadius: '50%', objectFit: 'cover', border: '2px solid var(--border)' }}
                                    />
                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                                        <button type="button" className="btn btn-secondary btn-sm" onClick={() => fileInputRef.current?.click()}>
                                            <Upload size={14} /> Choose Photo
                                        </button>
                                        {imagePreview && (
                                            <button type="button" className="btn btn-ghost btn-sm" onClick={() => { setImagePreview(''); setForm(prev => ({ ...prev, image: '' })); }}>
                                                Remove
                                            </button>
                                        )}
                                    </div>
                                    <input ref={fileInputRef} type="file" accept="image/*" style={{ display: 'none' }} onChange={handleImageChange} />
                                </div>
                            </div>

                            <div className="form-group">
                                <label className="form-label">Doctor Name</label>
                                <input className="form-input" placeholder="Dr. Full Name" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} required />
                            </div>
                            <div className="form-row">
                                <div className="form-group">
                                    <label className="form-label">Clinic</label>
                                    <select className="form-select" value={form.clinicId} onChange={e => setForm({ ...form, clinicId: e.target.value })} required>
                                        <option value="">Select Clinic</option>
                                        {clinics.map(c => <option key={c._id} value={c._id}>{c.name}</option>)}
                                    </select>
                                </div>
                                <div className="form-group">
                                    <label className="form-label">Specialty</label>
                                    <select className="form-select" value={form.specialty} onChange={e => setForm({ ...form, specialty: e.target.value })} required>
                                        <option value="">Select Specialty</option>
                                        {SPECIALTIES.map(s => <option key={s} value={s}>{s}</option>)}
                                    </select>
                                </div>
                            </div>
                            <div className="form-group">
                                <label className="form-label"><Calendar size={14} /> Available Days</label>
                                <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                                    {dayOptions.map(day => (
                                        <button key={day} type="button" className={`btn btn-sm ${form.availableDays.includes(day) ? 'btn-primary' : 'btn-secondary'}`} onClick={() => toggleDay(day)}>
                                            {day}
                                        </button>
                                    ))}
                                </div>
                            </div>
                            <div className="modal-actions">
                                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
                                <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Saving...' : (editingDoc ? 'Save Changes' : 'Add Doctor')}</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
