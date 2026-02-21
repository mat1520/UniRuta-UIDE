import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { Car, LogOut, User } from 'lucide-react';

export default function Navbar() {
    const { user, profile, logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = async () => {
        try {
            await logout();
            navigate('/login');
        } catch (error) {
            console.error('Error logging out:', error);
        }
    };

    return (
        <nav className="navbar">
            <div className="container navbar-container">
                <Link to="/" className="navbar-brand">
                    <Car className="w-6 h-6" />
                    UniRuta-UIDE
                </Link>

                {user ? (
                    <div className="navbar-nav">
                        {profile?.is_admin && (
                            <Link to="/admin" className="nav-link">
                                Admin Panel
                            </Link>
                        )}
                        <Link to="/driver-board" className="btn btn-gold" style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', padding: '0.5rem 0.75rem', fontSize: '0.85rem' }}>
                            <Car className="w-4 h-4" />
                            Ofrecer Ruta
                        </Link>
                        <Link to="/profile" className="nav-link" style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                            <User className="w-4 h-4" />
                            Perfil
                        </Link>
                        <button onClick={handleLogout} className="btn btn-outline" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.375rem 0.75rem' }}>
                            <LogOut className="w-4 h-4" />
                            Salir
                        </button>
                    </div>
                ) : (
                    <div className="navbar-nav">
                        <Link to="/login" className="nav-link">Login</Link>
                        <Link to="/register" className="btn btn-primary">Registrarse</Link>
                    </div>
                )}
            </div>
        </nav>
    );
}
