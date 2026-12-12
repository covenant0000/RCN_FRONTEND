import { useEffect } from 'react';
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import ProtectedRoute from './components/ProtectedRoute';

// Public Pages
import HomePage from './pages/HomePage';
import AboutPage from './pages/AboutPage';
import SermonsPage from './pages/SermonsPage';
import SermonDetailPage from './pages/SermonDetailPage';
import EventsPage from './pages/EventsPage';
import EventDetailPage from './pages/EventDetailPage';
import ConferencesPage from './pages/ConferencesPage';
import ConferenceDetailPage from './pages/ConferenceDetailPage';
import AnnouncementsPage from './pages/AnnouncementsPage';
import GivePage from './pages/GivePage';
import PrayerPage from './pages/PrayerPage';
import TestimonyPage from './pages/TestimonyPage';
import CentersPage from './pages/CentersPage';
import OtherCentersPage from './pages/OtherCentersPage';
import PublicDepartmentsPage from './pages/DepartmentsPage';
import JoinDepartmentPage from './pages/JoinDepartmentPage';
import ContactPage from './pages/ContactPage';
import NotFoundPage from './pages/NotFoundPage';
import AnambraEventDetailPage from './pages/AnambraEventDetailPage';

// Auth Pages
import LoginPage from './pages/auth/LoginPage';
import RegisterPage from './pages/auth/RegisterPage';
import ForgotPasswordPage from './pages/auth/ForgotPasswordPage';

// Dashboard Layout & Pages
import DashboardLayout from './layouts/DashboardLayout';
import DashboardHome from './pages/dashboard/DashboardHome';
import ProfilePage from './pages/dashboard/ProfilePage';
import MyDepartmentsPage from './pages/dashboard/my/MyDepartmentsPage';
import MyEventsPage from './pages/dashboard/my/MyEventsPage';
import MySermonsPage from './pages/dashboard/my/MySermonsPage';
import MyGivingPage from './pages/dashboard/my/MyGivingPage';
import MyPrayerRequestsPage from './pages/dashboard/my/MyPrayerRequestsPage';
import MyAnnouncementsPage from './pages/dashboard/my/MyAnnouncementsPage';
import MembersPage from './pages/dashboard/MembersPage';
import AttendancePage from './pages/dashboard/AttendancePage';
import FirstTimersPage from './pages/dashboard/FirstTimersPage';
import RostersPage from './pages/dashboard/RostersPage';
import DepartmentsPage from './pages/dashboard/DepartmentsPage';
import AdminEventsPage from './pages/dashboard/AdminEventsPage';
import AnnouncementsAdminPage from './pages/dashboard/AnnouncementsAdminPage';
import AdminSermonsPage from './pages/dashboard/AdminSermonsPage';
import DonationsAdminPage from './pages/dashboard/DonationsAdminPage';
import RoleManagementPage from './pages/dashboard/RoleManagementPage';

function ScrollToTop() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (hash) return;
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  }, [pathname, hash]);
  return null;
}

function App() {
  return (
    <BrowserRouter>
      <ScrollToTop />
      <ThemeProvider>
        <AuthProvider>
          <Routes>
            {/* ── Public Routes ─────────────────────────────── */}
            <Route path="/" element={<HomePage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/sermons" element={<SermonsPage />} />
            <Route path="/sermons/:id" element={<SermonDetailPage />} />
            <Route path="/events" element={<EventsPage />} />
            {/* Anambra event slugs — checked before the generic :id fallback */}
            <Route path="/events/:slug" element={<AnambraEventDetailPage />} />
            <Route path="/announcements" element={<AnnouncementsPage />} />
            <Route path="/give" element={<GivePage />} />
            <Route path="/prayer" element={<PrayerPage />} />
            <Route path="/testimony" element={<TestimonyPage />} />
            <Route path="/our-centre" element={<CentersPage />} />
            <Route path="/departments" element={<PublicDepartmentsPage />} />
            <Route path="/join-department" element={<JoinDepartmentPage />} />
            <Route path="/contact" element={<ContactPage />} />

            {/* Global Conference routes */}
            <Route path="/conferences" element={<ConferencesPage />} />
            <Route path="/conferences/:slug" element={<ConferenceDetailPage />} />

            {/* Resource sub-pages */}
            <Route path="/resources/books" element={<AboutPage />} />
            <Route path="/resources/centers" element={<OtherCentersPage />} />

            {/* ── Auth Routes ────────────────────────────────── */}
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/forgot-password" element={<ForgotPasswordPage />} />

            {/* ── Protected Dashboard Routes ─────────────────── */}
            <Route
              path="/dashboard"
              element={
                <ProtectedRoute>
                  <DashboardLayout />
                </ProtectedRoute>
              }
            >
              {/* Index → Dashboard Home */}
              <Route index element={<DashboardHome />} />

              {/* Profile — all roles */}
              <Route path="profile" element={<ProfilePage />} />

              {/* Member area — all roles (workers are members too) */}
              <Route path="my/departments" element={<MyDepartmentsPage />} />
              <Route path="my/events" element={<MyEventsPage />} />
              <Route path="my/sermons" element={<MySermonsPage />} />
              <Route path="my/giving" element={<MyGivingPage />} />
              <Route path="my/prayer-requests" element={<MyPrayerRequestsPage />} />
              <Route path="my/announcements" element={<MyAnnouncementsPage />} />

              {/* Worker+ routes */}
              <Route
                path="members"
                element={
                  <ProtectedRoute minRole="WORKER">
                    <MembersPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="attendance"
                element={
                  <ProtectedRoute minRole="WORKER">
                    <AttendancePage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="first-timers"
                element={
                  <ProtectedRoute minRole="WORKER">
                    <FirstTimersPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="rosters"
                element={
                  <ProtectedRoute minRole="WORKER">
                    <RostersPage />
                  </ProtectedRoute>
                }
              />

              {/* Dept Head+ routes */}
              <Route
                path="departments"
                element={
                  <ProtectedRoute minRole="DEPARTMENT_HEAD">
                    <DepartmentsPage />
                  </ProtectedRoute>
                }
              />

              {/* Admin+ routes */}
              <Route
                path="events"
                element={
                  <ProtectedRoute minRole="ADMIN">
                    <AdminEventsPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="announcements"
                element={
                  <ProtectedRoute minRole="ADMIN">
                    <AnnouncementsAdminPage />
                  </ProtectedRoute>
                }
              />

              {/* Pastor+ routes */}
              <Route
                path="sermons"
                element={
                  <ProtectedRoute minRole="PASTOR">
                    <AdminSermonsPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="donations"
                element={
                  <ProtectedRoute minRole="PASTOR">
                    <DonationsAdminPage />
                  </ProtectedRoute>
                }
              />

              {/* Super Admin routes */}
              <Route
                path="roles"
                element={
                  <ProtectedRoute minRole="SUPER_ADMIN">
                    <RoleManagementPage />
                  </ProtectedRoute>
                }
              />
            </Route>

            {/* ── Fallbacks ──────────────────────────────────── */}
            <Route path="/404" element={<NotFoundPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </AuthProvider>
      </ThemeProvider>
    </BrowserRouter>
  );
}

export default App;
