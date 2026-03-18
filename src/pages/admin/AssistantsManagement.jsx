import { useState, useEffect } from 'react';
import { UserCog, Plus, Search, Edit2, X, Mail, Phone, Power, Loader } from 'lucide-react';
import { getAssistants, getAllClinics, createAssistant, updateAssistant, toggleAssistant } from '../../services/api';
import './Management.css';

export default function AssistantsManagement() {
    const [list, setList] = useState([]);
    const [clinics, setClinics] = useState([]);
    const [search, setSearch] = useState('');
    const [showModal, setShowModal] = useState(false);
    const [editing, setEditing] = useState(null);
    const [form, setForm] = useState({ name: '', email: '', phone: '', clinicId: '', password: '' });
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [assistantsRes, clinicsRes] = await Promise.all([getAssistants(), getAllClinics()]);
                setList(assistantsRes.data);
                setClinics(clinicsRes.data);
            } catch (error) {
                console.error('Error fetching assistants:', error);
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, []);

    const filtered = list.filter(a => a.name.toLowerCase().includes(search.toLowerCase()) || a.email.toLowerCase().includes(search.toLowerCase()));

    const getClinicName = (clinicIdField) => {
        if (typeof clinicIdField === 'object' && clinicIdField?.name) return clinicIdField.name;
        const c = clinics.find(cl => cl._id === clinicIdField);
        return c?.name || 'Unknown';
    };

    const handleToggleStatus = async (id) => {
        try {
            await toggleAssistant(id);
            setList(prev => prev.map(a => a._id === id ? { ...a, active: !a.active } : a));
        } catch (error) {
            console.error('Error toggling assistant:', error);
        }
    };

    const openAdd = () => {
        setEditing(null);
        setForm({ name: '', email: '', phone: '', clinicId: '', password: '' });
        setShowModal(true);
    };

    const openEdit = (item) => {
        setEditing(item);
        setForm({ name: item.name, email: item.email, phone: item.phone, clinicId: item.clinicId?._id || item.clinicId, password: '' });
        setShowModal(true);
    };

    const handleSave = async (e) => {
        e.preventDefault();
        setSaving(true);
        try {
            if (editing) {
                const updateData = { ...form };
                if (!updateData.password) delete updateData.password;
                const res = await updateAssistant(editing._id, updateData);
                setList(prev => prev.map(a => a._id === editing._id ? { ...a, ...res.data } : a));
            } else {
                const res = await createAssistant(form);
                setList(prev => [...prev, res.data]);
            }
            setShowModal(false);
        } catch (error) {
            console.error('Error saving assistant:', error);
            alert(error.response?.data?.message || 'Failed to save assistant');
        } finally {
            setSaving(false);
        }
    };

    if (loading) return <div className="management-page"><div style={{display:'flex', justifyContent:'center', padding:'4rem'}}><Loader className="spin" size={32} /></div></div>;

    return (
        <div className="management-page">
            <div className="dash-topbar">
                <div>
                    <h1 className="dash-title"><UserCog size={28} /> Assistants Management</h1>
                    <p className="dash-subtitle">Manage clinic assistant accounts</p>
                </div>
                <button className="btn btn-primary" onClick={openAdd}><Plus size={16} /> Create Account</button>
            </div>

            <div className="management-search card">
                <Search size={18} className="search-bar-icon" />
                <input type="text" className="search-bar-input" placeholder="Search assistants..." value={search} onChange={e => setSearch(e.target.value)} />
                <span className="search-count">{filtered.length} assistants</span>
            </div>

            <div className="card management-table-card">
                <div className="table-container">
                    <table className="table">
                        <thead>
                            <tr>
                                <th>Name</th>
                                <th>Email</th>
                                <th>Phone</th>
                                <th>Clinic</th>
                                <th>Status</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filtered.map(item => (
                                <tr key={item._id}>
                                    <td className="table-name">{item.name}</td>
                                    <td>{item.email}</td>
                                    <td>{item.phone}</td>
                                    <td>{getClinicName(item.clinicId)}</td>
                                    <td>
                                        <span className={`badge ${item.active ? 'badge-success' : 'badge-danger'}`}>
                                            {item.active ? 'Active' : 'Inactive'}
                                        </span>
                                    </td>
                                    <td>
                                        <div className="table-actions">
                                            <button className="btn btn-ghost btn-icon" onClick={() => openEdit(item)}><Edit2 size={16} /></button>
                                            <button className="btn btn-ghost btn-icon" onClick={() => handleToggleStatus(item._id)}><Power size={16} /></button>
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
                            <h2 className="modal-title">{editing ? 'Edit Assistant' : 'Create Assistant Account'}</h2>
                            <button className="btn btn-ghost btn-icon" onClick={() => setShowModal(false)}><X size={20} /></button>
                        </div>
                        <form onSubmit={handleSave} className="modal-form">
                            <div className="form-group">
                                <label className="form-label">Full Name</label>
                                <input className="form-input" placeholder="Assistant's name" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} required />
                            </div>
                            <div className="form-row">
                                <div className="form-group">
                                    <label className="form-label"><Mail size={14} /> Email</label>
                                    <input className="form-input" type="email" placeholder="email@clinic.com" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} required />
                                </div>
                                <div className="form-group">
                                    <label className="form-label"><Phone size={14} /> Phone</label>
                                    <input className="form-input" placeholder="Phone number" value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} required />
                                </div>
                            </div>
                            <div className="form-group">
                                <label className="form-label">Assign to Clinic</label>
                                <select className="form-select" value={form.clinicId} onChange={e => setForm({ ...form, clinicId: e.target.value })} required>
                                    <option value="">Select Clinic</option>
                                    {clinics.map(c => <option key={c._id} value={c._id}>{c.name}</option>)}
                                </select>
                            </div>
                            <div className="form-group">
                                <label className="form-label">Password {editing && '(leave blank to keep current)'}</label>
                                <input className="form-input" type="password" placeholder={editing ? 'Leave blank to keep current' : 'Set a password'} value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} {...(!editing && { required: true })} />
                            </div>
                            <div className="modal-actions">
                                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
                                <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Saving...' : (editing ? 'Save Changes' : 'Create Account')}</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
