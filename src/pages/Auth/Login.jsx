import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { sanitizeInput } from '../../lib/security';

export default function Login() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const { login } = useAuth();
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();

        const safeEmail = sanitizeInput(email.trim());

        try {
            setError('');
            setLoading(true);
            await login(safeEmail, password);
            navigate('/');
        } catch (err) {
            setError('Error al iniciar sesión. Verifica tus credenciales.');
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="flex justify-center items-center" style={{ minHeight: '80vh', padding: '2rem 1rem' }}>
            <div className="card glass animate-fade-in" style={{ width: '100%', maxWidth: '420px', backgroundColor: 'var(--surface-color)' }}>
                <div className="card-header text-center" style={{ padding: '2.5rem 2rem 1.5rem' }}>
                    <h2 className="card-title" style={{ fontSize: '1.75rem', color: 'var(--primary)', fontWeight: '700' }}>Bienvenido a UniRuta</h2>
                    <p className="mt-2" style={{ color: 'var(--text-muted)', fontSize: '0.95rem' }}>Inicia sesión para compartir tu viaje en UIDE</p>
                </div>
                <div className="card-body" style={{ padding: '1.5rem 2rem 2.5rem' }}>
                    {error && <div className="badge badge-danger w-full mb-4 text-center" style={{ display: 'block', padding: '0.5rem' }}>{error}</div>}
                    <form onSubmit={handleSubmit}>
                        <div className="input-group">
                            <label className="input-label" htmlFor="email" style={{ color: 'var(--primary)', fontWeight: '600' }}>Correo Institucional (UIDE)</label>
                            <input
                                id="email"
                                type="email"
                                required
                                className="input-field-light"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                placeholder="armelopa@uide.edu.ec"
                            />
                        </div>
                        <div className="input-group">
                            <label className="input-label" htmlFor="password" style={{ color: 'var(--primary)', fontWeight: '600' }}>Contraseña</label>
                            <input
                                id="password"
                                type="password"
                                required
                                className="input-field-light"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                placeholder="•••••••••••••••••"
                            />
                        </div>
                        <button disabled={loading} type="submit" className="btn-campus mt-4" style={{ width: '100%' }}>
                            {loading ? 'Iniciando...' : 'Entrar al Campus'}
                        </button>
                    </form>

                    <div className="mt-5">
                        <Link to="/forgot-password" style={{ color: 'var(--secondary)', fontSize: '0.9rem', display: 'inline-block', marginBottom: '0.5rem' }}>
                            ¿Olvidaste tu contraseña?
                        </Link>
                        <div style={{ color: 'var(--text-main)', fontSize: '0.9rem' }}>
                            ¿No tienes cuenta? <Link to="/register" style={{ color: 'var(--secondary)', fontWeight: '600' }}>Regístrate aquí</Link>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
