import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import Navbar from './components/Navbar';
import Login from './pages/Auth/Login';
import Register from './pages/Auth/Register';
import Profile from './pages/Profile/Profile';
import VehicleApprovals from './pages/Admin/VehicleApprovals';
import DriverBoard from './pages/Driver/DriverBoard';
import PassengerBoard from './pages/Passenger/PassengerBoard';

const ProtectedRoute = ({ children, requireAdmin = false }) => {
  const { user, profile } = useAuth();

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (requireAdmin && profile && !profile.is_admin) {
    return <Navigate to="/" replace />;
  }

  return children;
};

const DashboardRouter = () => {
  const { profile } = useAuth();

  if (!profile) return <div>Cargando perfil...</div>;

  if (profile.is_admin) {
    return <VehicleApprovals />;
  }

  // Driver logic: Needs a vehicle approved to be driver
  // Let's assume Profile tells us if they have an approved vehicle. 
  // For now, we route to passenger dashboard, and inside we can optionally show driver options if applicable.
  return <PassengerBoard />;
};

function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="app-layout">
          <Navbar />
          <main className="main-content container">
            <Routes>
              {/* Public routes */}
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />

              {/* Protected routes */}
              <Route path="/" element={
                <ProtectedRoute>
                  <DashboardRouter />
                </ProtectedRoute>
              } />

              <Route path="/profile" element={
                <ProtectedRoute>
                  <Profile />
                </ProtectedRoute>
              } />

              <Route path="/admin" element={
                <ProtectedRoute requireAdmin={true}>
                  <VehicleApprovals />
                </ProtectedRoute>
              } />

              <Route path="/driver" element={
                <ProtectedRoute>
                  <DriverBoard />
                </ProtectedRoute>
              } />
            </Routes>
          </main>
        </div>
      </Router>
    </AuthProvider>
  );
}

export default App;
