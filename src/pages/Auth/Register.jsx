import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';

export default function Register() {
    const [formData, setFormData] = useState({
        email: '',
        password: '',
        confirmPassword: '',
        first_name: '',
        last_name: '',
        phone: '',
    });
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const { register } = useAuth();
    const navigate = useNavigate();

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const validatePhoneEcuador = (phone) => {
        // Basic validation for +593 or 09
        const regex = /^(?:\+593|09)\d{8}$/;
        return regex.test(phone.replace(/\s+/g, ''));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (formData.password !== formData.confirmPassword) {
            return setError('Las contraseñas no coinciden.');
        }

        if (!validatePhoneEcuador(formData.phone)) {
            return setError('El celular debe tener formato +593 o empezar con 09 (ej. 0912345678).');
        }

        try {
            setError('');
            setLoading(true);
            await register(formData.email, formData.password, {
                first_name: formData.first_name,
                last_name: formData.last_name,
                phone: formData.phone,
            });
            navigate('/profile');
        } catch (err) {
            setError(err.message || 'Error al registrar tu cuenta.');
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="flex justify-center items-center" style={{ minHeight: '80vh', padding: '2rem 0' }}>
            <div className="card glass animate-fade-in" style={{ width: '100%', maxWidth: '500px' }}>
                <div className="card-header text-center">
                    <h2 className="card-title" style={{ fontSize: '1.5rem', color: 'var(--primary)' }}>Crea tu cuenta UniRuta</h2>
                    <p className="text-muted mt-2">Únete a la comunidad exclusiva de movilidad UIDE</p>
                </div>
                <div className="card-body">
                    {error && <div className="badge badge-danger w-full mb-4 text-center" style={{ display: 'block', padding: '0.5rem' }}>{error}</div>}
                    <form onSubmit={handleSubmit}>
                        <div className="flex gap-4">
                            <div className="input-group" style={{ flex: 1 }}>
                                <label className="input-label" htmlFor="first_name">Nombre</label>
                                <input id="first_name" name="first_name" type="text" required className="input-field" value={formData.first_name} onChange={handleChange} />
                            </div>
                            <div className="input-group" style={{ flex: 1 }}>
                                <label className="input-label" htmlFor="last_name">Apellido</label>
                                <input id="last_name" name="last_name" type="text" required className="input-field" value={formData.last_name} onChange={handleChange} />
                            </div>
                        </div>

                        <div className="input-group">
                            <label className="input-label" htmlFor="phone">Celular</label>
                            <input id="phone" name="phone" type="tel" required className="input-field" value={formData.phone} onChange={handleChange} placeholder="09xxxxxxxx o +593xxxxxxxx" />
                        </div>

                        <div className="input-group">
                            <label className="input-label" htmlFor="email">Correo Electrónico (Recomendado Institucional)</label>
                            <input id="email" name="email" type="email" required className="input-field" value={formData.email} onChange={handleChange} />
                        </div>

                        <div className="input-group">
                            <label className="input-label" htmlFor="password">Contraseña</label>
                            <input id="password" name="password" type="password" required className="input-field" value={formData.password} onChange={handleChange} minLength={6} />
                        </div>

                        <div className="input-group">
                            <label className="input-label" htmlFor="confirmPassword">Confirmar Contraseña</label>
                            <input id="confirmPassword" name="confirmPassword" type="password" required className="input-field" value={formData.confirmPassword} onChange={handleChange} minLength={6} />
                        </div>

                        <button disabled={loading} type="submit" className="btn btn-primary w-full mt-4">
                            {loading ? 'Registrando...' : 'Registrar Cuenta'}
                        </button>
                    </form>
                    <div className="text-center mt-6">
                        <span className="text-muted">¿Ya tienes cuenta? </span>
                        <Link to="/login" style={{ fontWeight: '500' }}>Inicia sesión aquí</Link>
                    </div>
                </div>
            </div>
        </div>
    );
}
