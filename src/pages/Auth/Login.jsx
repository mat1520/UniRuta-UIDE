import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';

export default function Login() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const { login } = useAuth();
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            setError('');
            setLoading(true);
            await login(email, password);
            navigate('/profile');
        } catch (err) {
            setError('Error al iniciar sesión. Verifica tus credenciales.');
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="flex justify-center items-center" style={{ minHeight: '80vh' }}>
            <div className="card glass animate-fade-in" style={{ width: '100%', maxWidth: '400px' }}>
                <div className="card-header text-center">
                    <h2 className="card-title" style={{ fontSize: '1.5rem', color: 'var(--primary)' }}>Bienvenido a UniRuta</h2>
                    <p className="text-muted mt-2">Inicia sesión para compartir tu viaje en UIDE</p>
                </div>
                <div className="card-body">
                    {error && <div className="badge badge-danger w-full mb-4 text-center" style={{ display: 'block' }}>{error}</div>}
                    <form onSubmit={handleSubmit}>
                        <div className="input-group">
                            <label className="input-label" htmlFor="email">Correo Institucional (UIDE)</label>
                            <input
                                id="email"
                                type="email"
                                required
                                className="input-field"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                placeholder="estudiante@uide.edu.ec"
                            />
                        </div>
                        <div className="input-group">
                            <label className="input-label" htmlFor="password">Contraseña</label>
                            <input
                                id="password"
                                type="password"
                                required
                                className="input-field"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                placeholder="••••••••"
                            />
                        </div>
                        <button disabled={loading} type="submit" className="btn btn-primary w-full mt-4">
                            {loading ? 'Ingresando...' : 'Iniciar Sesión'}
                        </button>
                    </form>
                    <div className="text-center mt-6">
                        <span className="text-muted">¿No tienes cuenta? </span>
                        <Link to="/register" style={{ fontWeight: '500' }}>Regístrate aquí</Link>
                    </div>
                </div>
            </div>
        </div>
    );
}
