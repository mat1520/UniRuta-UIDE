import { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';
import { Plus, ArrowRight, CheckCircle, Car, Clock } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function DriverBoard() {
    const { user } = useAuth();
    const [vehicle, setVehicle] = useState(null);
    const [loadingInitial, setLoadingInitial] = useState(true);

    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState(false);
    const [error, setError] = useState('');

    const [formData, setFormData] = useState({
        start_time: '',
        origin: '',
        pickup_points: '',
        available_slots: 4,
        price: ''
    });

    useEffect(() => {
        checkVehicle();
    }, []);

    const checkVehicle = async () => {
        try {
            const { data, error } = await supabase
                .from('vehicles')
                .select('*')
                .eq('user_id', user.id)
                .limit(1);

            if (error) throw error;
            setVehicle(data && data.length > 0 ? data[0] : null);
        } catch (err) {
            console.error('Error checking vehicle:', err);
        } finally {
            setLoadingInitial(false);
        }
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        if (name === 'available_slots' && vehicle) {
            const val = parseInt(value);
            if (val > vehicle.passenger_capacity) {
                return; // Prevent exceeding capacity
            }
        }
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        setSuccess(false);

        try {
            if (!formData.start_time || !formData.origin || !formData.pickup_points || !formData.available_slots || !formData.price) {
                throw new Error('Todos los campos son obligatorios, incluyendo el precio.');
            }

            const pickupPointsArray = formData.pickup_points.split(',').map(p => p.trim()).filter(p => p);
            if (pickupPointsArray.length === 0) {
                throw new Error('Debes ingresar al menos un punto de parada.');
            }

            const startTimeObj = new Date(formData.start_time);
            if (startTimeObj < new Date()) {
                throw new Error('La hora de salida debe ser en el futuro.');
            }

            const expireTimeObj = new Date(startTimeObj.getTime() + (24 * 60 * 60 * 1000));

            // Include price in the insert payload
            const { error: insertError } = await supabase.from('routes').insert([{
                driver_id: user.id,
                start_time: startTimeObj.toISOString(),
                expire_time: expireTimeObj.toISOString(),
                origin: formData.origin,
                pickup_points: pickupPointsArray,
                available_slots: parseInt(formData.available_slots),
                price: parseFloat(formData.price),
                destination: 'Universidad Internacional del Ecuador (UIDE)',
                status: 'active'
            }]);

            if (insertError) throw insertError;

            setSuccess(true);
            setFormData({
                start_time: '',
                origin: '',
                pickup_points: '',
                available_slots: vehicle?.passenger_capacity || 4,
                price: ''
            });

        } catch (err) {
            setError(err.message || 'Error al crear la ruta.');
        } finally {
            setLoading(false);
        }
    };

    if (loadingInitial) return <div className="text-center mt-8 text-muted">Verificando tu vehículo...</div>;

    if (!vehicle) {
        return (
            <div className="dashboard-container animate-fade-in text-center">
                <div className="card glass mx-auto" style={{ maxWidth: '500px', padding: '3rem 2rem' }}>
                    <Car className="w-12 h-12 text-muted mx-auto mb-4" />
                    <h3 className="text-primary mb-2" style={{ fontSize: '1.5rem', fontWeight: '700' }}>Sin Vehículo</h3>
                    <p className="text-muted mb-6">
                        Para poder ofrecer rutas y compartir viajes, primero necesitas registrar un vehículo.
                    </p>
                    <Link to="/register-vehicle" className="btn btn-campus">
                        Registrar mi Vehículo
                    </Link>
                </div>
            </div>
        );
    }

    if (vehicle.status === 'pending') {
        return (
            <div className="dashboard-container animate-fade-in text-center">
                <div className="card glass mx-auto" style={{ maxWidth: '500px', padding: '3rem 2rem' }}>
                    <div className="mb-4 inline-flex items-center gap-2 badge" style={{ backgroundColor: 'var(--primary-light)', color: 'var(--primary)', padding: '0.75rem 1.5rem', fontSize: '1rem' }}>
                        <Clock className="w-6 h-6" /> En revisión
                    </div>
                    <h3 className="text-primary mb-2 mt-4" style={{ fontSize: '1.5rem', fontWeight: '700' }}>Vehículo Pendiente</h3>
                    <p className="text-muted mb-6">
                        Tu vehículo <strong>{vehicle.plate}</strong> está siendo revisado por un administrador. Una vez aprobado, podrás empezar a publicar rutas.
                    </p>
                    <Link to="/profile" className="btn btn-outline" style={{ color: 'var(--primary)', borderColor: 'var(--primary)' }}>
                        Ir a Mi Perfil
                    </Link>
                </div>
            </div>
        );
    }

    if (vehicle.status === 'rejected') {
        return (
            <div className="dashboard-container animate-fade-in text-center">
                <div className="card glass mx-auto" style={{ maxWidth: '500px', padding: '3rem 2rem' }}>
                    <div className="mb-4 inline-flex items-center gap-2 badge badge-danger" style={{ padding: '0.75rem 1.5rem', fontSize: '1rem' }}>
                        Rechazado
                    </div>
                    <h3 className="text-danger mb-2 mt-4" style={{ fontSize: '1.5rem', fontWeight: '700' }}>Solicitud Rechazada</h3>
                    <p className="text-muted mb-4">
                        Tu vehículo <strong>{vehicle.plate}</strong> no fue aprobado.
                    </p>
                    <div className="p-3 rounded mb-6 text-left text-sm" style={{ backgroundColor: 'var(--danger-bg)', color: 'var(--danger)', borderLeft: '4px solid var(--danger)' }}>
                        <strong>Motivo:</strong> {vehicle.observations}
                    </div>
                    <Link to="/register-vehicle" className="btn btn-campus">
                        Registrar Nuevo Vehículo
                    </Link>
                </div>
            </div>
        );
    }

    // Main layout for Drivers with Approved Vehicles
    return (
        <div className="dashboard-container animate-fade-in" style={{ maxWidth: '1000px' }}>
            <div className="dashboard-header text-left">
                <h1 className="dashboard-title">Publicar una Ruta</h1>
                <p className="dashboard-subtitle">Comparte tu viaje a la UIDE con otros compañeros</p>
            </div>

            <div className="grid-routes" style={{ gridTemplateColumns: '1fr 2fr', gap: '2rem' }}>
                {/* Left Column: Vehicle Summary */}
                <div className="flex flex-col gap-4">
                    <div className="card glass">
                        <div className="card-header flex items-center gap-3">
                            <Car className="w-5 h-5 text-secondary" />
                            <h3 className="card-title" style={{ fontSize: '1.1rem' }}>Tu Vehículo Activo</h3>
                        </div>
                        <div className="card-body text-center">
                            <div className="w-16 h-16 bg-gray-100 rounded-full mx-auto mb-4 flex items-center justify-center text-muted border border-border-color shadow-sm">
                                <Car className="w-8 h-8 text-secondary" />
                            </div>

                            <div className="inline-flex items-center gap-1 badge badge-success mb-3" style={{ fontSize: '0.7rem' }}>
                                <CheckCircle className="w-3 h-3" /> Aprobado
                            </div>

                            <h4 style={{ color: 'var(--primary)', fontSize: '1.75rem', letterSpacing: '0.05em', marginBottom: '0.25rem' }}>
                                {vehicle.plate}
                            </h4>
                            <p className="text-muted" style={{ fontSize: '0.9rem', fontWeight: '500' }}>
                                {vehicle.color} • {vehicle.passenger_capacity} asientos
                            </p>
                        </div>
                    </div>
                </div>

                {/* Right Column: Route Form */}
                <div className="card glass">
                    <div className="card-body">
                        {error && <div className="badge badge-danger w-full mb-6 py-3 text-center block text-sm">{error}</div>}
                        {success && (
                            <div className="bg-success-light text-success w-full mb-6 p-4 rounded-md flex items-center gap-3" style={{ backgroundColor: 'var(--success-bg)', border: '1px solid var(--success)' }}>
                                <CheckCircle className="w-5 h-5" />
                                <div>
                                    <strong className="block">¡Ruta publicada!</strong>
                                    <span className="text-sm">Tu ruta ya está disponible para que otros se unan.</span>
                                </div>
                            </div>
                        )}

                        <form onSubmit={handleSubmit} className="flex flex-col gap-5">
                            <div className="grid-routes" style={{ gridTemplateColumns: '1fr 1fr', gap: '1.5rem', paddingBottom: '0' }}>
                                <div className="input-group" style={{ marginBottom: 0 }}>
                                    <label className="input-label" htmlFor="origin">Origen</label>
                                    <input
                                        id="origin"
                                        name="origin"
                                        type="text"
                                        required
                                        className="input-field-light"
                                        placeholder="Ej. Valle de los Chillos"
                                        value={formData.origin}
                                        onChange={handleChange}
                                    />
                                </div>
                                <div className="input-group" style={{ marginBottom: 0 }}>
                                    <label className="input-label" htmlFor="destination">Destino</label>
                                    <input
                                        id="destination"
                                        type="text"
                                        disabled
                                        className="input-field"
                                        style={{ backgroundColor: '#e2e8f0', cursor: 'not-allowed', color: 'var(--text-muted)' }}
                                        value="Universidad Internacional del Ecuador"
                                    />
                                </div>
                            </div>

                            <div className="input-group">
                                <label className="input-label" htmlFor="pickup_points">Puntos de parada intermedios</label>
                                <textarea
                                    id="pickup_points"
                                    name="pickup_points"
                                    required
                                    rows="2"
                                    className="input-field-light"
                                    placeholder="Ej. Parque La Armenia, Puente 2 (separar por comas)"
                                    value={formData.pickup_points}
                                    onChange={handleChange}
                                    style={{ resize: 'vertical' }}
                                />
                            </div>

                            <div className="grid-routes" style={{ gridTemplateColumns: '1fr 1fr 1fr', gap: '1.5rem', paddingBottom: '0' }}>
                                <div className="input-group" style={{ marginBottom: 0 }}>
                                    <label className="input-label" htmlFor="start_time">Salida</label>
                                    <input
                                        id="start_time"
                                        name="start_time"
                                        type="datetime-local"
                                        required
                                        className="input-field-light"
                                        value={formData.start_time}
                                        onChange={handleChange}
                                    />
                                </div>

                                <div className="input-group" style={{ marginBottom: 0 }}>
                                    <label className="input-label" htmlFor="available_slots">Asientos <span className="text-xs text-muted font-normal">(Máx: {vehicle.passenger_capacity})</span></label>
                                    <input
                                        id="available_slots"
                                        name="available_slots"
                                        type="number"
                                        min="1"
                                        max={vehicle.passenger_capacity}
                                        required
                                        className="input-field-light text-center"
                                        value={formData.available_slots}
                                        onChange={handleChange}
                                    />
                                </div>

                                <div className="input-group" style={{ marginBottom: 0 }}>
                                    <label className="input-label" htmlFor="price">Precio por Asiento</label>
                                    <div className="relative flex items-center">
                                        <span className="absolute left-3 text-muted font-semibold">$</span>
                                        <input
                                            id="price"
                                            name="price"
                                            type="number"
                                            step="0.01"
                                            min="0"
                                            required
                                            className="input-field-light pl-8"
                                            placeholder="0.00"
                                            value={formData.price}
                                            onChange={handleChange}
                                        />
                                    </div>
                                </div>
                            </div>

                            <div className="mt-4 pt-4" style={{ borderTop: '1px solid var(--border-color)' }}>
                                <button disabled={loading} type="submit" className="btn btn-campus w-full" style={{ padding: '1rem', fontSize: '1.05rem', gap: '0.75rem' }}>
                                    <ArrowRight className="w-5 h-5" />
                                    {loading ? 'Procesando...' : 'Publicar Ruta'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            </div>
        </div>
    );
}
