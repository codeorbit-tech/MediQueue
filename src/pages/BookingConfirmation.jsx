import { useLocation, Link } from 'react-router-dom';
import { CheckCircle, Calendar, User, MapPin, ExternalLink } from 'lucide-react';
import './BookingConfirmation.css';

// Local formatting helpers (should be moved to utils later)
const getDoctorInitials = (doctorName) => {
    if (!doctorName) return '';
    const parts = doctorName.replace(/^Dr\.?\s*/i, '').trim().split(/\s+/);
    if (parts.length >= 2) return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
    return parts[0].substring(0, 2).toUpperCase();
};

const formatToken = (doctor, clinic, tokenNumber) => {
    // For now assume generic fallback, real app would check total doctors in clinic
    const isMultiDoc = true; // Safe assumption for most
    const numStr = String(tokenNumber).padStart(3, '0');
    return isMultiDoc ? `${getDoctorInitials(doctor.name)}-${numStr}` : numStr;
};

export default function BookingConfirmation() {
    const location = useLocation();
    const data = location.state;

    if (!data) return (
        <div className="page"><div className="container"><div className="empty-state"><h3>No booking data found</h3><Link to="/search" className="btn btn-primary" style={{ marginTop: '1rem' }}>Find a Clinic</Link></div></div></div>
    );

    const { clinic, doctor, date, patientName, tokenNumber } = data;
    const displayToken = formatToken(doctor, clinic, tokenNumber);

    return (
        <div className="page confirmation-page">
            <div className="container-sm">
                <div className="confirmation-card card animate-fade-in-up">
                    <div className="confirmation-icon">
                        <CheckCircle size={56} />
                    </div>
                    <h1>Booking Confirmed!</h1>
                    <p className="confirmation-subtitle">Your appointment has been successfully booked</p>

                    {/* Token Display */}
                    <div className="token-display">
                        <span className="token-display-label">Your Token Number</span>
                        <span className="token-display-number">{displayToken}</span>
                    </div>

                    {/* Details */}
                    <div className="confirmation-details">
                        <div className="detail-item">
                            <User size={18} />
                            <div>
                                <span className="detail-label">Doctor</span>
                                <span className="detail-value">{doctor.name} — {doctor.specialty}</span>
                            </div>
                        </div>
                        <div className="detail-item">
                            <MapPin size={18} />
                            <div>
                                <span className="detail-label">Clinic</span>
                                <span className="detail-value">{clinic.name}, {clinic.city}</span>
                            </div>
                        </div>
                        <div className="detail-item">
                            <Calendar size={18} />
                            <div>
                                <span className="detail-label">Date</span>
                                <span className="detail-value">
                                    {new Date(date).toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
                                </span>
                            </div>
                        </div>
                    </div>

                    {/* Actions */}
                    <div className="confirmation-actions">
                        <Link to={`/live-token/${clinic._id}`} className="btn btn-primary btn-lg">
                            <ExternalLink size={16} /> Track Live Token
                        </Link>
                        <Link to="/my-bookings" className="btn btn-secondary btn-lg">
                            View My Bookings
                        </Link>
                    </div>

                    <p className="confirmation-tip">
                        💡 <strong>Tip:</strong> Open the Live Token screen before you leave home to see which token is
                        currently being served. Arrive just in time!
                    </p>
                </div>
            </div>
        </div>
    );
}
