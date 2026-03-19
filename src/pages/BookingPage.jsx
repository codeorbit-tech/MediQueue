import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Calendar, User, Phone, ChevronRight, Check, ArrowLeft, Loader } from 'lucide-react';
import { getClinicById, getDoctorById, createBooking } from '../services/api';
import './BookingPage.css';

export default function BookingPage() {
    const { clinicId, doctorId } = useParams();
    const navigate = useNavigate();

    const [clinic, setClinic] = useState(null);
    const [doctor, setDoctor] = useState(null);
    const [loading, setLoading] = useState(true);

    const [step, setStep] = useState(1);
    const [selectedDate, setSelectedDate] = useState('');
    const [patientName, setPatientName] = useState('');
    const [patientPhone, setPatientPhone] = useState('');
    const [bookingLoading, setBookingLoading] = useState(false);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [clinicRes, doctorRes] = await Promise.all([
                    getClinicById(clinicId),
                    getDoctorById(doctorId)
                ]);
                setClinic(clinicRes.data);
                setDoctor(doctorRes.data);
            } catch (error) {
                console.error('Error fetching data for booking', error);
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, [clinicId, doctorId]);

    if (loading) return <div className="page"><div className="container" style={{ display: 'flex', justifyContent: 'center', marginTop: '4rem' }}><Loader className="spin" /></div></div>;

    if (!clinic || !doctor) return (
        <div className="page"><div className="container"><div className="empty-state"><h3>Invalid booking link</h3></div></div></div>
    );

    // Generate next 7 dates
    const dates = Array.from({ length: 7 }, (_, i) => {
        const d = new Date();
        d.setDate(d.getDate() + i);
        return {
            value: d.toISOString().split('T')[0],
            day: d.toLocaleDateString('en-US', { weekday: 'short' }),
            date: d.getDate(),
            month: d.toLocaleDateString('en-US', { month: 'short' }),
            isToday: i === 0,
            isDayAvailable: doctor.availableDays.includes(d.toLocaleDateString('en-US', { weekday: 'short' })),
        };
    });

    const handleConfirm = async () => {
        try {
            setBookingLoading(true);
            const res = await createBooking({
                clinicId: clinic._id,
                doctorId: doctor._id,
                patientName,
                phone: patientPhone,
                date: selectedDate
            });

            // Need formatting utility on frontend to display token correctly based on clinic doctors count
            // We pass the raw booking back, Confirmation page will format it
            navigate(`/booking-confirmation`, {
                state: { clinic, doctor, date: selectedDate, patientName, patientPhone, tokenNumber: res.data.tokenNumber },
            });
        } catch (error) {
            console.error('Failed to create booking', error);
            alert('Failed to confirm booking. Please try again.');
        } finally {
            setBookingLoading(false);
        }
    };

    const steps = [
        { num: 1, label: 'Select Date' },
        { num: 2, label: 'Your Details' },
        { num: 3, label: 'Confirm' },
    ];

    return (
        <div className="page booking-page">
            <div className="container-sm">
                {/* Back Link */}
                <button className="btn btn-ghost booking-back" onClick={() => navigate(-1)}>
                    <ArrowLeft size={16} /> Back to clinic
                </button>

                {/* Clinic Closed Banner */}
                {clinic && !clinic.isOpen && (
                    <div className="card" style={{ backgroundColor: '#fef2f2', borderLeft: '4px solid #ef4444', marginBottom: '1rem', padding: '1rem' }}>
                        <h3 style={{ color: '#b91c1c', margin: '0 0 0.5rem 0', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                            Clinic is currently closed
                        </h3>
                        <p style={{ color: '#7f1d1d', margin: 0 }}>
                            You cannot book an appointment at this time. Please check back later when the clinic opens.
                        </p>
                    </div>
                )}

                {/* Doctor Unavailable Banner */}
                {doctor && doctor.isAvailable === false && clinic?.isOpen && (
                    <div className="card" style={{ backgroundColor: '#fffbeb', borderLeft: '4px solid #f59e0b', marginBottom: '1rem', padding: '1rem' }}>
                        <h3 style={{ color: '#b45309', margin: '0 0 0.5rem 0', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                            Doctor is currently unavailable
                        </h3>
                        <p style={{ color: '#78350f', margin: 0 }}>
                            {doctor.name} is not taking new appointments today.
                        </p>
                    </div>
                )}

                {/* Booking Header */}
                <div className="booking-header card">
                    <img src={doctor.image} alt={doctor.name} className="booking-doc-avatar" />
                    <div>
                        <h2>{doctor.name}</h2>
                        <span className="badge badge-primary">{doctor.specialty}</span>
                        <p className="booking-clinic-name">{clinic.name}</p>
                    </div>
                </div>

                {/* Step Indicator */}
                <div className="step-indicator">
                    {steps.map((s, i) => (
                        <div key={s.num} className={`step-item ${step >= s.num ? 'active' : ''} ${step > s.num ? 'done' : ''}`}>
                            <div className="step-circle">
                                {step > s.num ? <Check size={14} /> : s.num}
                            </div>
                            <span className="step-label">{s.label}</span>
                            {i < steps.length - 1 && <div className="step-line"></div>}
                        </div>
                    ))}
                </div>

                {/* Step Content */}
                <div className="booking-step-content card animate-fade-in" key={step}>
                    {/* Step 1: Select Date */}
                    {step === 1 && (
                        <div className="step-dates">
                            <h3><Calendar size={20} /> Select a Date</h3>
                            <div className="dates-grid">
                                {dates.map(d => (
                                    <button
                                        key={d.value}
                                        className={`date-card ${selectedDate === d.value ? 'selected' : ''} ${!d.isDayAvailable ? 'disabled' : ''}`}
                                        onClick={() => d.isDayAvailable && setSelectedDate(d.value)}
                                        disabled={!d.isDayAvailable}
                                    >
                                        <span className="date-day">{d.day}</span>
                                        <span className="date-num">{d.date}</span>
                                        <span className="date-month">{d.month}</span>
                                        {d.isToday && <span className="date-today">Today</span>}
                                    </button>
                                ))}
                            </div>
                            <button
                                className="btn btn-primary btn-lg booking-next"
                                onClick={() => setStep(2)}
                                disabled={!selectedDate || (clinic && !clinic.isOpen) || (doctor && doctor.isAvailable === false)}
                            >
                                Continue <ChevronRight size={16} />
                            </button>
                        </div>
                    )}

                    {/* Step 2: Patient Details */}
                    {step === 2 && (
                        <div className="step-details">
                            <h3><User size={20} /> Your Details</h3>
                            <div className="form-grid">
                                <div className="form-group">
                                    <label className="form-label">Full Name</label>
                                    <input
                                        type="text"
                                        className="form-input"
                                        placeholder="Enter your full name"
                                        value={patientName}
                                        onChange={e => setPatientName(e.target.value)}
                                    />
                                </div>
                                <div className="form-group">
                                    <label className="form-label">Phone Number</label>
                                    <input
                                        type="tel"
                                        className="form-input"
                                        placeholder="Enter your phone number"
                                        value={patientPhone}
                                        onChange={e => setPatientPhone(e.target.value)}
                                    />
                                </div>
                            </div>
                            <div className="booking-nav">
                                <button className="btn btn-secondary" onClick={() => setStep(1)}>Back</button>
                                <button
                                    className="btn btn-primary btn-lg"
                                    onClick={() => setStep(3)}
                                    disabled={!patientName || !patientPhone}
                                >
                                    Review Booking <ChevronRight size={16} />
                                </button>
                            </div>
                        </div>
                    )}

                    {/* Step 3: Confirm */}
                    {step === 3 && (
                        <div className="step-confirm">
                            <h3><Check size={20} /> Confirm Your Booking</h3>
                            <div className="confirm-summary">
                                <div className="confirm-row">
                                    <span className="confirm-label">Doctor</span>
                                    <span className="confirm-value">{doctor.name}</span>
                                </div>
                                <div className="confirm-row">
                                    <span className="confirm-label">Specialty</span>
                                    <span className="confirm-value">{doctor.specialty}</span>
                                </div>
                                <div className="confirm-row">
                                    <span className="confirm-label">Clinic</span>
                                    <span className="confirm-value">{clinic.name}</span>
                                </div>
                                <div className="confirm-row">
                                    <span className="confirm-label">Date</span>
                                    <span className="confirm-value">{new Date(selectedDate).toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</span>
                                </div>
                                <div className="confirm-row">
                                    <span className="confirm-label">Patient</span>
                                    <span className="confirm-value">{patientName}</span>
                                </div>
                                <div className="confirm-row">
                                    <span className="confirm-label">Phone</span>
                                    <span className="confirm-value">{patientPhone}</span>
                                </div>
                            </div>
                            <div className="booking-nav">
                                <button className="btn btn-secondary" onClick={() => setStep(2)}>Back</button>
                                <button className="btn btn-primary btn-lg" onClick={handleConfirm} disabled={bookingLoading}>
                                    {bookingLoading ? <Loader className="spin" size={16} /> : 'Confirm Booking'} {!bookingLoading && <Check size={16} />}
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
