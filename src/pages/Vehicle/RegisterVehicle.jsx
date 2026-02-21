import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';
import { Upload } from 'lucide-react';
import { sanitizeInput } from '../../lib/security';

export default function RegisterVehicle() {
    const { user } = useAuth();
    const navigate = useNavigate();

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    const [formData, setFormData] = useState({
        plate: '',
        color: '',
        passenger_capacity: 4
    });

    const [photos, setPhotos] = useState([]);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handlePhotoChange = (e) => {
        const files = Array.from(e.target.files);
        if (files.length > 2) {
            alert('Máximo 2 fotos permitidas.');
            return;
        }
        setPhotos(files);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        setSuccess('');

        try {
            if (photos.length === 0) throw new Error('Debes subir al menos una foto de tu vehículo.');

            const safePlate = sanitizeInput(formData.plate.toUpperCase().trim());
            const safeColor = sanitizeInput(formData.color.trim());

            if (!/^[A-Z]{3}-\d{3,4}$/.test(safePlate)) {
                throw new Error('La placa debe tener formato ABC-1234');
            }

            const photoUrls = [];

            // Upload photos to Supabase Storage
            for (const file of photos) {
                if (file.size > 5 * 1024 * 1024) throw new Error('Cada foto debe pesar menos de 5MB.');

                const fileExt = file.name.split('.').pop();
                const fileName = `${user.id}-${Math.random()}.${fileExt}`;
                const filePath = `${fileName}`;

                const { error: uploadError } = await supabase.storage
                    .from('vehicles')
                    .upload(filePath, file);

                if (uploadError) throw uploadError;

                const { data } = supabase.storage.from('vehicles').getPublicUrl(filePath);
                photoUrls.push(data.publicUrl);
            }

            // Insert Vehicle Record
            const { error: insertError } = await supabase.from('vehicles').insert([{
                user_id: user.id,
                plate: safePlate,
                color: safeColor,
                passenger_capacity: parseInt(formData.passenger_capacity),
                photos: photoUrls,
                status: 'pending'
            }]);

            if (insertError) {
                if (insertError.code === '23505') throw new Error('Esta placa ya está registrada.');
                throw insertError;
            }

            setSuccess('Vehículo registrado exitosamente. Será revisado por un administrador.');
            setTimeout(() => {
                navigate('/');
            }, 3000);

        } catch (err) {
            setError(err.message || 'Error al registrar el vehículo.');
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="flex justify-center items-center" style={{ minHeight: '80vh', padding: '2rem 1rem' }}>
            <div className="card glass animate-fade-in" style={{ width: '100%', maxWidth: '480px', backgroundColor: 'var(--surface-color)' }}>
                <div className="card-header text-center" style={{ padding: '2.5rem 2rem 1.5rem' }}>
                    <h2 className="card-title" style={{ fontSize: '1.75rem', color: 'var(--primary)', fontWeight: '700' }}>Registra tu Vehículo</h2>
                    <p className="mt-2" style={{ color: 'var(--text-muted)', fontSize: '0.95rem' }}>Ofrece rutas a otros estudiantes en UIDE</p>
                </div>
                <div className="card-body" style={{ padding: '1.5rem 2rem 2.5rem' }}>
                    {error && <div className="badge badge-danger w-full mb-4 text-center" style={{ display: 'block', padding: '0.5rem' }}>{error}</div>}
                    {success && <div className="badge badge-success w-full mb-4 text-center" style={{ display: 'block', padding: '0.5rem' }}>{success}</div>}

                    <form onSubmit={handleSubmit}>
                        <div className="input-group">
                            <label className="input-label" htmlFor="plate" style={{ color: 'var(--primary)', fontWeight: '600' }}>Placa (ej. ABC-1234)</label>
                            <input
                                id="plate"
                                name="plate"
                                type="text"
                                required
                                className="input-field-light"
                                value={formData.plate}
                                onChange={handleChange}
                                placeholder="ABC-1234"
                            />
                        </div>

                        <div className="flex gap-4">
                            <div className="input-group" style={{ flex: 1 }}>
                                <label className="input-label" htmlFor="color" style={{ color: 'var(--primary)', fontWeight: '600' }}>Color</label>
                                <input
                                    id="color"
                                    name="color"
                                    type="text"
                                    required
                                    className="input-field-light"
                                    value={formData.color}
                                    onChange={handleChange}
                                    placeholder="Plateado"
                                />
                            </div>
                            <div className="input-group" style={{ flex: 1 }}>
                                <label className="input-label" htmlFor="passenger_capacity" style={{ color: 'var(--primary)', fontWeight: '600' }}>Cupos</label>
                                <input
                                    id="passenger_capacity"
                                    name="passenger_capacity"
                                    type="number"
                                    min="1"
                                    max="8"
                                    required
                                    className="input-field-light"
                                    value={formData.passenger_capacity}
                                    onChange={handleChange}
                                />
                            </div>
                        </div>

                        <div className="input-group mt-2">
                            <label className="input-label" style={{ color: 'var(--primary)', fontWeight: '600' }}>Fotos del Vehículo (Máx. 2)</label>
                            <label className="flex items-center justify-center gap-2 cursor-pointer border-dashed" style={{ padding: '1.5rem', border: '2px dashed var(--border-color)', borderRadius: 'var(--radius-md)', backgroundColor: 'var(--primary-light)' }}>
                                <Upload className="w-5 h-5 text-muted" />
                                <span style={{ color: 'var(--text-main)', fontSize: '0.9rem' }}>{photos.length > 0 ? `${photos.length} fotos seleccionadas` : 'Haz clic para subir (PNG/JPG)'}</span>
                                <input type="file" required multiple accept="image/*" onChange={handlePhotoChange} style={{ display: 'none' }} />
                            </label>
                        </div>

                        <button disabled={loading} type="submit" className="btn-campus mt-4" style={{ width: '100%' }}>
                            {loading ? 'Procesando...' : 'Registrar Vehículo'}
                        </button>
                    </form>

                    <div className="text-center mt-5">
                        <Link to="/" style={{ color: 'var(--text-muted)', fontSize: '0.95rem' }}>Cancelar y volver</Link>
                    </div>
                </div>
            </div>
        </div>
    );
}
