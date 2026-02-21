import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { sanitizeInput, isValidName, sanitizePhone, validateStrongPassword } from '../../lib/security';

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
        const regex = /^(?:\+593|09)\d{8}$/;
        return regex.test(phone);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        // Security: sanitize and validate inputs
        const safeFirstName = sanitizeInput(formData.first_name.trim());
        const safeLastName = sanitizeInput(formData.last_name.trim());
        const safePhone = sanitizePhone(formData.phone);
        const safeEmail = sanitizeInput(formData.email.trim());

        if (!isValidName(safeFirstName) || !isValidName(safeLastName)) {
            return setError('Por favor, ingresa un nombre y apellido válido sin caracteres especiales.');
        }

        if (formData.password !== formData.confirmPassword) {
            return setError('Las contraseñas no coinciden.');
        }

        if (!validateStrongPassword(formData.password)) {
            return setError('La contraseña debe tener al menos 8 caracteres, una mayúscula y un número.');
        }

        if (!validatePhoneEcuador(safePhone)) {
            return setError('El celular debe tener formato +593 o empezar con 09 (ej. 0912345678).');
        }

        try {
            setError('');
            setLoading(true);
            const res = await register(safeEmail, formData.password, {
                first_name: safeFirstName,
                last_name: safeLastName,
                phone: safePhone,
            });

            // Si la confirmación de correo está activada en Supabase, session será nula
            if (res.user && !res.session) {
                alert('Se ha enviado un correo para habilitar su cuenta. Por favor revíselo para continuar.');
                navigate('/login');
            } else {
                // Si no está activada, entra directo
                navigate('/profile');
            }
        } catch (err) {
            setError(err.message || 'Error al registrar tu cuenta.');
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="flex justify-center items-center" style={{ minHeight: '80vh', padding: '2rem 1rem' }}>
            <div className="card glass animate-fade-in" style={{ width: '100%', maxWidth: '450px', backgroundColor: 'var(--surface-color)' }}>
                <div className="card-header text-center" style={{ padding: '2.5rem 2rem 1.5rem' }}>
                    <h2 className="card-title" style={{ fontSize: '1.75rem', color: 'var(--primary)', fontWeight: '700' }}>Crea tu cuenta UniRuta</h2>
                    <p className="mt-2" style={{ color: 'var(--text-muted)', fontSize: '0.95rem' }}>Únete a la comunidad exclusiva de movilidad UIDE</p>
                </div>
                <div className="card-body" style={{ padding: '1.5rem 2rem 2.5rem' }}>
                    {error && <div className="badge badge-danger w-full mb-4 text-center" style={{ display: 'block', padding: '0.5rem' }}>{error}</div>}
                    <form onSubmit={handleSubmit}>
                        <div className="flex gap-4">
                            <div className="input-group" style={{ flex: 1 }}>
                                <label className="input-label" htmlFor="first_name" style={{ color: 'var(--primary)', fontWeight: '600' }}>Nombre</label>
                                <input id="first_name" name="first_name" type="text" required className="input-field-light" value={formData.first_name} onChange={handleChange} />
                            </div>
                            <div className="input-group" style={{ flex: 1 }}>
                                <label className="input-label" htmlFor="last_name" style={{ color: 'var(--primary)', fontWeight: '600' }}>Apellido</label>
                                <input id="last_name" name="last_name" type="text" required className="input-field-light" value={formData.last_name} onChange={handleChange} />
                            </div>
                        </div>

                        <div className="input-group">
                            <label className="input-label" htmlFor="phone" style={{ color: 'var(--primary)', fontWeight: '600' }}>Celular</label>
                            <input id="phone" name="phone" type="tel" required className="input-field-light" value={formData.phone} onChange={handleChange} placeholder="09xxxxxxxx o +593xxxxxxxx" />
                        </div>

                        <div className="input-group">
                            <label className="input-label" htmlFor="email" style={{ color: 'var(--primary)', fontWeight: '600' }}>Correo Institucional (Recomendado)</label>
                            <input id="email" name="email" type="email" required className="input-field-light" value={formData.email} onChange={handleChange} />
                        </div>

                        <div className="input-group">
                            <label className="input-label" htmlFor="password" style={{ color: 'var(--primary)', fontWeight: '600' }}>Contraseña</label>
                            <input id="password" name="password" type="password" required className="input-field-light" value={formData.password} onChange={handleChange} minLength={6} />
                        </div>

                        <div className="input-group">
                            <label className="input-label" htmlFor="confirmPassword" style={{ color: 'var(--primary)', fontWeight: '600' }}>Confirmar Contraseña</label>
                            <input id="confirmPassword" name="confirmPassword" type="password" required className="input-field-light" value={formData.confirmPassword} onChange={handleChange} minLength={6} />
                        </div>

                        <button disabled={loading} type="submit" className="btn-campus mt-4" style={{ width: '100%' }}>
                            {loading ? 'Registrando...' : 'Registrar Cuenta'}
                        </button>
                    </form>
                    <div className="text-center mt-5" style={{ color: 'var(--text-main)', fontSize: '0.9rem' }}>
                        ¿Ya tienes cuenta? <Link to="/login" style={{ color: 'var(--secondary)', fontWeight: '600' }}>Inicia sesión aquí</Link>
                    </div>
                </div>
            </div>
        </div>
    );
}
