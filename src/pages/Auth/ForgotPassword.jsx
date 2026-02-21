import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { KeyRound } from 'lucide-react';

export default function ForgotPassword() {
    const [email, setEmail] = useState('');
    const [error, setError] = useState('');
    const [message, setMessage] = useState('');
    const [loading, setLoading] = useState(false);
    const { resetPassword } = useAuth();

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            setMessage('');
            setError('');
            setLoading(true);
            await resetPassword(email);
            setMessage('Revisa tu bandeja de entrada o SPAM para recuperar tu cuenta.');
        } catch (err) {
            setError('Error al enviar el correo. Verifica que la dirección sea correcta.');
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="flex justify-center items-center" style={{ minHeight: '70vh' }}>
            <div className="card glass animate-fade-in" style={{ width: '100%', maxWidth: '400px' }}>
                <div className="card-header text-center">
                    <KeyRound className="w-10 h-10 text-secondary mx-auto mb-2" />
                    <h2 className="card-title" style={{ fontSize: '1.5rem', color: 'var(--secondary)' }}>Recuperar Clave</h2>
                </div>
                <div className="card-body">
                    {error && <div className="badge badge-danger w-full mb-4 text-center block" style={{ padding: '0.5rem' }}>{error}</div>}
                    {message && <div className="badge badge-success w-full mb-4 text-center block" style={{ padding: '0.5rem', backgroundColor: 'rgba(16, 185, 129, 0.2)' }}>{message}</div>}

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

                        <button disabled={loading} type="submit" className="btn btn-gold w-full mt-4">
                            {loading ? 'Enviando...' : 'Reestablecer Contraseña'}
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
