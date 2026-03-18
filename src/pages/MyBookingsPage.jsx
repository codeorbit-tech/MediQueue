import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Calendar, Clock, MapPin, ExternalLink, Stethoscope, Search, Loader } from 'lucide-react';
import { getBookingsByPhone } from '../services/api';
import './MyBookingsPage.css';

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

export default function MyBookingsPage() {
    const [phone, setPhone] = useState('');
    const [hasSearched, setHasSearched] = useState(false);
    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(false);

    const handleSearch = async (e) => {
        e.preventDefault();
        if (!phone) return;

        try {
            setLoading(true);
            const res = await getBookingsByPhone(phone);
            setBookings(res.data);
            setHasSearched(true);
        } catch (error) {
            console.error('Failed to fetch bookings', error);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="page">
            <div className="container" style={{ maxWidth: '800px', margin: '0 auto' }}>
                <div className="page-header" style={{ textAlign: 'center', marginBottom: 'var(--sp-8)' }}>
                    <h1 className="page-title">My Bookings</h1>
                    <p className="page-subtitle">Track all your appointments using your registered phone number</p>
                </div>

                <div className="card" style={{ marginBottom: 'var(--sp-8)' }}>
                    <form onSubmit={handleSearch} style={{ display: 'flex', gap: 'var(--sp-4)' }}>
                        <input
                            type="tel"
                            className="form-input"
                            placeholder="Enter your phone number..."
                            value={phone}
                            onChange={(e) => setPhone(e.target.value)}
                            style={{ flex: 1 }}
                            required
                        />
                        <button type="submit" className="btn btn-primary" disabled={loading}>
                            {loading ? <Loader className="spin" size={20} /> : <Search size={20} />}
                            Lookup
                        </button>
                    </form>
                </div>

                {hasSearched && !loading && bookings.length === 0 ? (
                    <div className="empty-state">
                        <Calendar size={48} />
                        <h3>No bookings found</h3>
                        <p>We couldn't find any bookings for {phone}</p>
                        <Link to="/" className="btn btn-primary" style={{ marginTop: '1rem' }}>Book an Appointment</Link>
                    </div>
                ) : (
                    <div className="bookings-list">
                        {bookings.map(booking => {
                            // Booking API populates clinicId and doctorId
                            const clinic = booking.clinicId;
                            const doctor = booking.doctorId;
                            const isUpcoming = booking.status === 'upcoming';
                            const token = formatTokenNum(doctor?.name, booking.tokenNumber);

                            return (
                                <div key={booking._id} className={`booking-card card ${isUpcoming ? 'upcoming' : 'completed'}`}>
                                    <div className="booking-card-left">
                                        <div className={`booking-token-badge ${isUpcoming ? 'token-ob' : ''}`}>
                                            {token}
                                        </div>
                                    </div>
                                    <div className="booking-card-body">
                                        <div className="booking-card-top">
                                            <h3>{doctor?.name}</h3>
                                            <span className={`badge ${isUpcoming ? 'badge-success' : 'badge-neutral'}`}>
                                                {isUpcoming ? 'Upcoming' : 'Completed'}
                                            </span>
                                        </div>
                                        <span className="badge badge-primary booking-specialty">
                                            <Stethoscope size={12} /> {doctor?.specialty}
                                        </span>
                                        <div className="booking-details-row">
                                            <span><MapPin size={14} /> {clinic?.name}, {clinic?.city}</span>
                                            <span><Calendar size={14} /> {new Date(booking.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</span>
                                        </div>
                                    </div>
                                    <div className="booking-card-actions">
                                        {isUpcoming && (
                                            <Link to={`/live-token/${clinic?._id}`} className="btn btn-primary btn-sm">
                                                <ExternalLink size={14} /> Live Token
                                            </Link>
                                        )}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>
        </div>
    );
}
