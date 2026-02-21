import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { ShieldAlert } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { validateStrongPassword } from '../../lib/security';

export default function UpdatePassword() {
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const { updatePassword } = useAuth();
    const navigate = useNavigate();

    useEffect(() => {
        // Escuchar si hay un token de recuperación en la URL y obtener sesión
        supabase.auth.onAuthStateChange(async (event, session) => {
            if (event == "PASSWORD_RECOVERY") {
                console.log("Sesión de recuperación iniciada");
            }
        });
    }, []);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (password !== confirmPassword) {
            return setError('Las contraseñas no coinciden.');
        }

        if (!validateStrongPassword(password)) {
            return setError('La contraseña debe tener al menos 8 caracteres, una mayúscula y un número.');
        }

        try {
            setError('');
            setLoading(true);
            await updatePassword(password);
            alert('Tu contraseña se actualizó correctamente.');
            navigate('/login');
        } catch (err) {
            setError('Hubo un error actualizando tu contraseña. Es posible que el enlace haya expirado.');
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="flex justify-center items-center" style={{ minHeight: '70vh' }}>
            <div className="card glass animate-fade-in" style={{ width: '100%', maxWidth: '400px' }}>
                <div className="card-header text-center">
                    <ShieldAlert className="w-10 h-10 text-secondary mx-auto mb-2" />
                    <h2 className="card-title" style={{ fontSize: '1.5rem', color: 'var(--secondary)' }}>Nueva Clave</h2>
                </div>
                <div className="card-body">
                    {error && <div className="badge badge-danger w-full mb-4 text-center block" style={{ padding: '0.5rem' }}>{error}</div>}

                    <form onSubmit={handleSubmit}>
                        <div className="input-group">
                            <label className="input-label" htmlFor="password">Nueva Contraseña</label>
                            <input
                                id="password"
                                type="password"
                                required
                                className="input-field"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                minLength={6}
                            />
                        </div>

                        <div className="input-group">
                            <label className="input-label" htmlFor="confirmPassword">Confirmar Nueva Contraseña</label>
                            <input
                                id="confirmPassword"
                                type="password"
                                required
                                className="input-field"
                                value={confirmPassword}
                                onChange={(e) => setConfirmPassword(e.target.value)}
                                minLength={6}
                            />
                        </div>

                        <button disabled={loading} type="submit" className="btn btn-gold w-full mt-4">
                            {loading ? 'Actualizando...' : 'Actualizar Contraseña'}
                        </button>
                    </form>
                    <div className="text-center mt-6">
                        <Link to="/login" style={{ fontWeight: '500' }}>Volver al Iniciar Sesión</Link>
                    </div>
                </div>
            </div>
        </div>
    );
}
