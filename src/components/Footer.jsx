import { Link } from 'react-router-dom';
import { Activity, Phone, Mail, MapPin } from 'lucide-react';
import './Footer.css';

export default function Footer() {
    return (
        <footer className="footer">
            <div className="container-lg">
                <div className="footer-grid">
                    <div className="footer-brand">
                        <div className="footer-logo">
                            <div className="brand-icon"><Activity size={20} /></div>
                            <span className="brand-text">Medi<span className="brand-highlight">Queue</span></span>
                        </div>
                        <p className="footer-desc">Skip the queue. Book smart. Arrive on time. MediQueue brings hospital appointments to your fingertips.</p>
                    </div>
                    <div className="footer-col">
                        <h4>Quick Links</h4>
                        <Link to="/">Home</Link>
                        <Link to="/search">Find Clinics</Link>
                        <Link to="/my-bookings">My Bookings</Link>
                        <Link to="/live-token/1">Live Token</Link>
                    </div>

                    <div className="footer-col">
                        <h4>Contact Us</h4>
                        <span><Phone size={14} /> +91 9025032244</span>
                        <span><Mail size={14} /> codeorbit.technologies2026@gmail.com</span>
                        <span><MapPin size={14} /> TamilNadu, India</span>
                    </div>
                </div>
                <div className="footer-bottom">
                    <p>&copy; 2026 MediQueue. All rights reserved.</p>
                </div>
            </div>
        </footer>
    );
}
