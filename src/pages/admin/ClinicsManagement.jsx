import { useState, useEffect, useRef } from 'react';
import { Building2, Plus, Search, Power, Edit2, X, MapPin, Phone, Clock, Loader, Upload } from 'lucide-react';
import { getAllClinics, createClinic, updateClinic, toggleClinic } from '../../services/api';
import './Management.css';

const DEFAULT_CLINIC_IMG = 'https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?w=600&h=400&fit=crop';

export default function ClinicsManagement() {
    const [clinicsList, setClinicsList] = useState([]);
    const [search, setSearch] = useState('');
    const [showModal, setShowModal] = useState(false);
    const [editingClinic, setEditingClinic] = useState(null);
    const [form, setForm] = useState({ name: '', address: '', city: '', phone: '', workingHours: '', description: '', imageFile: null });
    const [imagePreview, setImagePreview] = useState('');
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const fileInputRef = useRef(null);

    const fetchClinics = async () => {
        try {
            const res = await getAllClinics();
            setClinicsList(res.data);
        } catch (error) {
            console.error('Error fetching clinics:', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { fetchClinics(); }, []);

    const filtered = clinicsList.filter(c =>
        c.name.toLowerCase().includes(search.toLowerCase()) ||
        c.city.toLowerCase().includes(search.toLowerCase())
    );

    const handleToggleStatus = async (id) => {
        try {
            await toggleClinic(id);
            setClinicsList(prev => prev.map(c => c._id === id ? { ...c, active: !c.active } : c));
        } catch (error) {
            console.error('Error toggling clinic:', error);
        }
    };

    const handleImageChange = (e) => {
        const file = e.target.files[0];
        if (!file) return;
        // Store the raw File object (not base64) — will be sent as FormData
        setForm(prev => ({ ...prev, imageFile: file }));
        // Generate a temporary local preview URL for UI only
        setImagePreview(URL.createObjectURL(file));
    };

    const openAdd = () => {
        setEditingClinic(null);
        setForm({ name: '', address: '', city: '', phone: '', workingHours: '', description: '', imageFile: null });
        setImagePreview('');
        setShowModal(true);
    };

    const openEdit = (clinic) => {
        setEditingClinic(clinic);
        setForm({ name: clinic.name, address: clinic.address, city: clinic.city, phone: clinic.phone, workingHours: clinic.workingHours, description: clinic.description || '', imageFile: null });
        setImagePreview(clinic.image || '');
        setShowModal(true);
    };

    const handleSave = async (e) => {
        e.preventDefault();
        setSaving(true);
        try {
            // Build FormData so we can send a binary file alongside text fields
            const formData = new FormData();
            formData.append('name', form.name);
            formData.append('address', form.address);
            formData.append('city', form.city);
            formData.append('phone', form.phone);
            formData.append('workingHours', form.workingHours);
            formData.append('description', form.description);
            if (form.imageFile) {
                // Append the raw binary File — Axios will set multipart/form-data automatically
                formData.append('image', form.imageFile);
            } else if (!editingClinic) {
                // For new clinics without a file, pass the default URL as a text field
                formData.append('image', DEFAULT_CLINIC_IMG);
            }

            if (editingClinic) {
                const res = await updateClinic(editingClinic._id, formData);
                setClinicsList(prev => prev.map(c => c._id === editingClinic._id ? res.data : c));
            } else {
                formData.append('active', 'true');
                formData.append('rating', '4.0');
                const res = await createClinic(formData);
                setClinicsList(prev => [...prev, res.data]);
            }
            setShowModal(false);
        } catch (error) {
            console.error('Error saving clinic:', error);
            alert(error.response?.data?.message || 'Failed to save clinic');
        } finally {
            setSaving(false);
        }
    };

    if (loading) return <div className="management-page"><div style={{display:'flex', justifyContent:'center', padding:'4rem'}}><Loader className="spin" size={32} /></div></div>;

    return (
        <div className="management-page">
            <div className="dash-topbar">
                <div>
                    <h1 className="dash-title"><Building2 size={28} /> Clinics Management</h1>
                    <p className="dash-subtitle">Manage all clinics on the platform</p>
                </div>
                <button className="btn btn-primary" onClick={openAdd}><Plus size={16} /> Add Clinic</button>
            </div>

            <div className="management-search card">
                <Search size={18} className="search-bar-icon" />
                <input type="text" className="search-bar-input" placeholder="Search clinics..." value={search} onChange={e => setSearch(e.target.value)} />
                <span className="search-count">{filtered.length} clinics</span>
            </div>

            <div className="card management-table-card">
                <div className="table-container">
                    <table className="table">
                        <thead>
                            <tr>
                                <th>Clinic</th>
                                <th>City</th>
                                <th>Phone</th>
                                <th>Working Hours</th>
                                <th>Status</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filtered.map(clinic => (
                                <tr key={clinic._id}>
                                    <td>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                                            <img
                                                src={clinic.image || DEFAULT_CLINIC_IMG}
                                                alt={clinic.name}
                                                style={{ width: '40px', height: '40px', borderRadius: '8px', objectFit: 'cover', border: '1px solid var(--border)' }}
                                            />
                                            <div className="table-clinic-name">
                                                <span className="table-name">{clinic.name}</span>
                                                <span className="table-address">{clinic.address}</span>
                                            </div>
                                        </div>
                                    </td>
                                    <td>{clinic.city}</td>
                                    <td>{clinic.phone}</td>
                                    <td>{clinic.workingHours}</td>
                                    <td>
                                        <span className={`badge ${clinic.active ? 'badge-success' : 'badge-danger'}`}>
                                            <span className={`status-dot ${clinic.active ? 'status-dot-active' : 'status-dot-inactive'}`}></span>
                                            {clinic.active ? 'Active' : 'Inactive'}
                                        </span>
                                    </td>
                                    <td>
                                        <div className="table-actions">
                                            <button className="btn btn-ghost btn-icon" onClick={() => openEdit(clinic)} title="Edit"><Edit2 size={16} /></button>
                                            <button className={`btn btn-ghost btn-icon ${clinic.active ? '' : 'text-success'}`} onClick={() => handleToggleStatus(clinic._id)} title={clinic.active ? 'Deactivate' : 'Activate'}>
                                                <Power size={16} />
                                            </button>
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
                            <h2 className="modal-title">{editingClinic ? 'Edit Clinic' : 'Add New Clinic'}</h2>
                            <button className="btn btn-ghost btn-icon" onClick={() => setShowModal(false)}><X size={20} /></button>
                        </div>
                        <form onSubmit={handleSave} className="modal-form">
                            {/* Photo Upload */}
                            <div className="form-group">
                                <label className="form-label"><Upload size={14} /> Clinic Photo</label>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                                    <img
                                        src={imagePreview || DEFAULT_CLINIC_IMG}
                                        alt="Clinic preview"
                                        style={{ width: '80px', height: '56px', borderRadius: '8px', objectFit: 'cover', border: '2px solid var(--border)' }}
                                    />
                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                                        <button type="button" className="btn btn-secondary btn-sm" onClick={() => fileInputRef.current?.click()}>
                                            <Upload size={14} /> Choose Photo
                                        </button>
                                        {imagePreview && (
                                            <button type="button" className="btn btn-ghost btn-sm" onClick={() => { setImagePreview(''); setForm(prev => ({ ...prev, imageFile: null })); }}>
                                                Remove
                                            </button>
                                        )}
                                    </div>
                                    <input ref={fileInputRef} type="file" accept="image/*" style={{ display: 'none' }} onChange={handleImageChange} />
                                </div>
                            </div>

                            <div className="form-group">
                                <label className="form-label"><Building2 size={14} /> Clinic Name</label>
                                <input className="form-input" placeholder="Enter clinic name" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} required />
                            </div>
                            <div className="form-group">
                                <label className="form-label"><MapPin size={14} /> Address</label>
                                <input className="form-input" placeholder="Enter full address" value={form.address} onChange={e => setForm({ ...form, address: e.target.value })} required />
                            </div>
                            <div className="form-row">
                                <div className="form-group">
                                    <label className="form-label">City</label>
                                    <input className="form-input" placeholder="Enter city name" value={form.city} onChange={e => setForm({ ...form, city: e.target.value })} required />
                                </div>
                                <div className="form-group">
                                    <label className="form-label"><Phone size={14} /> Phone</label>
                                    <input className="form-input" placeholder="Phone number" value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} required />
                                </div>
                            </div>
                            <div className="form-group">
                                <label className="form-label"><Clock size={14} /> Working Hours</label>
                                <input className="form-input" placeholder="e.g., 9:00 AM – 6:00 PM" value={form.workingHours} onChange={e => setForm({ ...form, workingHours: e.target.value })} required />
                            </div>
                            <div className="form-group">
                                <label className="form-label">Description</label>
                                <input className="form-input" placeholder="Brief clinic description" value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} />
                            </div>
                            <div className="modal-actions">
                                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
                                <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Saving...' : (editingClinic ? 'Save Changes' : 'Add Clinic')}</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
