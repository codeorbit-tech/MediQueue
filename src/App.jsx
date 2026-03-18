import { BrowserRouter, Routes, Route, Outlet, Navigate } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Sidebar from './components/Sidebar';

// Patient / Public pages
import HomePage from './pages/HomePage';
import SearchPage from './pages/SearchPage';
import ClinicDetailPage from './pages/ClinicDetailPage';
import BookingPage from './pages/BookingPage';
import BookingConfirmation from './pages/BookingConfirmation';
import LiveTokenPage from './pages/LiveTokenPage';
import MyBookingsPage from './pages/MyBookingsPage';

// Assistant pages
import AssistantLoginPage from './pages/assistant/LoginPage';
import AssistantDashboard from './pages/assistant/Dashboard';
import WalkInRegistration from './pages/assistant/WalkInRegistration';
import QueueView from './pages/assistant/QueueView';

// Admin pages
import AdminLoginPage from './pages/admin/LoginPage';
import AdminDashboard from './pages/admin/Dashboard';
import ClinicsManagement from './pages/admin/ClinicsManagement';
import DoctorsManagement from './pages/admin/DoctorsManagement';
import AssistantsManagement from './pages/admin/AssistantsManagement';

/* ─── Guard: Requires admin auth token ─── */
function AdminGuard() {
  const token = localStorage.getItem('mediqueue_auth_token');
  const admin = localStorage.getItem('mediqueue_admin');
  if (!token || !admin) return <Navigate to="/admin/login" replace />;
  return <Outlet />;
}

/* ─── Guard: Requires assistant auth token ─── */
function AssistantGuard() {
  const token = localStorage.getItem('mediqueue_auth_token');
  const assistant = localStorage.getItem('mediqueue_assistant');
  if (!token || !assistant) return <Navigate to="/assistant/login" replace />;
  return <Outlet />;
}

/* ─── Layout: Public pages (Navbar + Footer) ─── */
function PublicLayout() {
  return (
    <>
      <Navbar />
      <Outlet />
      <Footer />
    </>
  );
}

/* ─── Layout: Dashboard (Sidebar + Content) ─── */
function DashboardLayout({ type }) {
  return (
    <div className="dashboard-layout">
      <Sidebar type={type} />
      <main className="dashboard-main">
        <Outlet />
      </main>
    </div>
  );
}

/* ─── Layout: Full Screen (no navbar/footer) ─── */
function FullScreenLayout() {
  return <Outlet />;
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public / Patient routes */}
        <Route element={<PublicLayout />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/search" element={<SearchPage />} />
          <Route path="/clinic/:id" element={<ClinicDetailPage />} />
          <Route path="/book/:clinicId/:doctorId" element={<BookingPage />} />
          <Route path="/booking-confirmation" element={<BookingConfirmation />} />
          <Route path="/my-bookings" element={<MyBookingsPage />} />
        </Route>

        {/* Full-screen routes (no navbar) */}
        <Route element={<FullScreenLayout />}>
          <Route path="/live-token/:clinicId" element={<LiveTokenPage />} />
          <Route path="/assistant/login" element={<AssistantLoginPage />} />
          <Route path="/admin/login" element={<AdminLoginPage />} />
        </Route>

        {/* Protected Clinic Assistant Dashboard */}
        <Route element={<AssistantGuard />}>
          <Route element={<DashboardLayout type="assistant" />}>
            <Route path="/assistant/login/dashboard" element={<AssistantDashboard />} />
            <Route path="/assistant/login/walk-in" element={<WalkInRegistration />} />
            <Route path="/assistant/login/queue" element={<QueueView />} />
          </Route>
        </Route>

        {/* Protected Super Admin Dashboard */}
        <Route element={<AdminGuard />}>
          <Route element={<DashboardLayout type="admin" />}>
            <Route path="/admin/login/dashboard" element={<AdminDashboard />} />
            <Route path="/admin/login/clinics" element={<ClinicsManagement />} />
            <Route path="/admin/login/doctors" element={<DoctorsManagement />} />
            <Route path="/admin/login/assistants" element={<AssistantsManagement />} />
          </Route>
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
