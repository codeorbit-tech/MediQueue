import { useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { Activity, LayoutDashboard, Users, UserPlus, ChevronLeft, ChevronRight, LogOut, Building2, Stethoscope, UserCog } from 'lucide-react';
import './Sidebar.css';

export default function Sidebar({ type = 'assistant' }) {
    const [collapsed, setCollapsed] = useState(false);
    const location = useLocation();

    const assistantLinks = [
        { to: '/assistant/login/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
        { to: '/assistant/login/walk-in', icon: UserPlus, label: 'Walk-in Registration' },
        { to: '/assistant/login/queue', icon: Users, label: 'Queue View' },
    ];

    const adminLinks = [
        { to: '/admin/login/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
        { to: '/admin/login/clinics', icon: Building2, label: 'Clinics' },
        { to: '/admin/login/doctors', icon: Stethoscope, label: 'Doctors' },
        { to: '/admin/login/assistants', icon: UserCog, label: 'Assistants' },
    ];

    const links = type === 'admin' ? adminLinks : assistantLinks;
    const title = type === 'admin' ? 'Super Admin' : 'Clinic Assistant';

    return (
        <aside className={`sidebar ${collapsed ? 'collapsed' : ''}`}>
            <div className="sidebar-header">
                <div className="sidebar-logo">
                    <div className="brand-icon"><Activity size={18} /></div>
                    {!collapsed && <span className="brand-text">Medi<span className="brand-highlight">Queue</span></span>}
                </div>
                <button className="sidebar-toggle" onClick={() => setCollapsed(!collapsed)}>
                    {collapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
                </button>
            </div>

            {!collapsed && <div className="sidebar-role">{title}</div>}

            <nav className="sidebar-nav">
                {links.map(link => (
                    <NavLink
                        key={link.to}
                        to={link.to}
                        className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
                        title={collapsed ? link.label : ''}
                    >
                        <link.icon size={20} />
                        {!collapsed && <span>{link.label}</span>}
                    </NavLink>
                ))}
            </nav>

            <div className="sidebar-footer">
                <NavLink to="/" className="sidebar-link">
                    <LogOut size={20} />
                    {!collapsed && <span>Logout</span>}
                </NavLink>
            </div>
        </aside>
    );
}
