import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './store/AuthContext';
import { ThemeProvider } from './store/ThemeContext';
import DashboardLayout from './components/layout/DashboardLayout';
import Landing from './pages/Landing';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/dashboard/Dashboard';
import PolicyExplorer from './pages/policies/PolicyExplorer';
import PolicyDetail from './pages/policies/PolicyDetail';
import MyPolicies from './pages/policies/MyPolicies';
import Claims from './pages/claims/Claims';
import Leads from './pages/leads/Leads';
import Analytics from './pages/analytics/Analytics';
import Notifications from './pages/notifications/Notifications';
import Settings from './pages/settings/Settings';

function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <Router>
          <Routes>
            {/* Public Routes */}
            <Route path="/" element={<Landing />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />

            {/* Protected Dashboard Routes */}
            <Route path="/dashboard" element={<DashboardLayout />}>
              <Route index element={<Dashboard />} />
              <Route path="explore" element={<PolicyExplorer />} />
              <Route path="explore/:id" element={<PolicyDetail />} />
              <Route path="policies" element={<MyPolicies />} />
              <Route path="clients" element={<MyPolicies />} />
              <Route path="all-policies" element={<PolicyExplorer />} />
              <Route path="claims" element={<Claims />} />
              <Route path="leads" element={<Leads />} />
              <Route path="analytics" element={<Analytics />} />
              <Route path="payments" element={<MyPolicies />} />
              <Route path="users" element={<Analytics />} />
              <Route path="notifications" element={<Notifications />} />
              <Route path="settings" element={<Settings />} />
            </Route>

            {/* Catch all */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Router>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
