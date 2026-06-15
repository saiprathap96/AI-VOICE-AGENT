import { Routes, Route, Navigate } from 'react-router-dom'
import { useAuth } from './context/AuthContext'
import LoadingSpinner from './components/ui/LoadingSpinner'

// Layouts
import AdminLayout from './components/layout/AdminLayout'
import StaffLayout from './components/layout/StaffLayout'
import UserLayout from './components/layout/UserLayout'

// Public Pages
import Landing from './pages/Landing'
import Login from './pages/Login'
import Register from './pages/Register'

// Admin Pages
import AdminDashboard from './pages/AdminDashboard'
import CallHistory from './pages/CallHistory'
import CallDetail from './pages/CallDetail'
import MakeCall from './pages/MakeCall'
import Leads from './pages/Leads'
import Appointments from './pages/Appointments'
import KnowledgeBase from './pages/KnowledgeBase'
import Analytics from './pages/Analytics'
import Integrations from './pages/Integrations'
import Settings from './pages/Settings'
import Billing from './pages/Billing'
import AdminUsers from './pages/AdminUsers'

// Staff Pages
import StaffDashboard from './pages/StaffDashboard'

// User (Customer) Pages
import UserDashboard from './pages/UserDashboard'

/** Protects a route by checking authentication + allowed roles */
function ProtectedRoute({ children, allowedRoles }) {
  const { isAuthenticated, user, loading } = useAuth()
  if (loading) return <LoadingSpinner fullscreen />
  if (!isAuthenticated) return <Navigate to="/login" replace />
  if (allowedRoles && !allowedRoles.includes(user?.role)) {
    // Redirect to the correct portal based on actual role
    if (user?.role === 'admin') return <Navigate to="/admin/dashboard" replace />
    if (user?.role === 'staff') return <Navigate to="/staff/dashboard" replace />
    return <Navigate to="/user/dashboard" replace />
  }
  return children
}

/** Redirects already logged-in users away from public pages */
function PublicRoute({ children }) {
  const { isAuthenticated, user, loading } = useAuth()
  if (loading) return <LoadingSpinner fullscreen />
  if (isAuthenticated) {
    if (user?.role === 'admin') return <Navigate to="/admin/dashboard" replace />
    if (user?.role === 'staff') return <Navigate to="/staff/dashboard" replace />
    return <Navigate to="/user/dashboard" replace />
  }
  return children
}

export default function App() {
  return (
    <Routes>
      {/* ── Public ─────────────────────────────────────────── */}
      <Route path="/" element={<Landing />} />
      <Route path="/login"    element={<PublicRoute><Login /></PublicRoute>} />
      <Route path="/register" element={<PublicRoute><Register /></PublicRoute>} />

      {/* ── Admin Portal (role: admin) ──────────────────────── */}
      <Route element={<ProtectedRoute allowedRoles={['admin']}><AdminLayout /></ProtectedRoute>}>
        <Route path="/admin/dashboard"    element={<AdminDashboard />} />
        <Route path="/admin/calls"        element={<CallHistory />} />
        <Route path="/admin/calls/new"    element={<MakeCall />} />
        <Route path="/admin/calls/:id"    element={<CallDetail />} />
        <Route path="/admin/leads"        element={<Leads />} />
        <Route path="/admin/appointments" element={<Appointments />} />
        <Route path="/admin/knowledge-base" element={<KnowledgeBase />} />
        <Route path="/admin/analytics"    element={<Analytics />} />
        <Route path="/admin/integrations" element={<Integrations />} />
        <Route path="/admin/settings"     element={<Settings />} />
        <Route path="/admin/billing"      element={<Billing />} />
        <Route path="/admin/users"        element={<AdminUsers />} />
      </Route>

      {/* ── Staff Portal (role: staff) ──────────────────────── */}
      <Route element={<ProtectedRoute allowedRoles={['staff']}><StaffLayout /></ProtectedRoute>}>
        <Route path="/staff/dashboard"    element={<StaffDashboard />} />
        <Route path="/staff/calls"        element={<CallHistory />} />
        <Route path="/staff/calls/new"    element={<MakeCall />} />
        <Route path="/staff/calls/:id"    element={<CallDetail />} />
        <Route path="/staff/leads"        element={<Leads />} />
        <Route path="/staff/appointments" element={<Appointments />} />
        <Route path="/staff/knowledge-base" element={<KnowledgeBase />} />
      </Route>

      {/* ── User (Customer) Portal (role: user) ────────────── */}
      <Route element={<ProtectedRoute allowedRoles={['user']}><UserLayout /></ProtectedRoute>}>
        <Route path="/user/dashboard"    element={<UserDashboard />} />
        <Route path="/user/appointments" element={<Appointments />} />
        <Route path="/user/calls"        element={<CallHistory />} />
        <Route path="/user/calls/:id"    element={<CallDetail />} />
      </Route>

      {/* ── Legacy / fallback ──────────────────────────────── */}
      <Route path="/dashboard" element={<Navigate to="/login" replace />} />
      <Route path="*"          element={<Navigate to="/" replace />} />
    </Routes>
  )
}
