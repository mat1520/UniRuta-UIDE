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
        custom_location: '',
        pickup_points: '',
        available_slots: 4,
        price: '',
        payment_methods: []
    });

    const [isOriginUIDE, setIsOriginUIDE] = useState(false);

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
        const { name, value, type, checked } = e.target;

        if (type === 'checkbox' && name === 'payment_methods') {
            setFormData(prev => {
                const updatedMethods = checked
                    ? [...prev.payment_methods, value]
                    : prev.payment_methods.filter(m => m !== value);
                return { ...prev, payment_methods: updatedMethods };
            });
            return;
        }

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
            if (!formData.start_time || !formData.custom_location || !formData.pickup_points || !formData.available_slots || !formData.price) {
                throw new Error('Todos los campos son obligatorios.');
            }

            if (formData.payment_methods.length === 0) {
                throw new Error('Debes seleccionar al menos un método de pago.');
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

            const originStr = isOriginUIDE ? 'Universidad Internacional del Ecuador (UIDE)' : formData.custom_location;
            const destStr = isOriginUIDE ? formData.custom_location : 'Universidad Internacional del Ecuador (UIDE)';

            // Include price and payment methods in the insert payload
            const { error: insertError } = await supabase.from('routes').insert([{
                driver_id: user.id,
                start_time: startTimeObj.toISOString(),
                expire_time: expireTimeObj.toISOString(),
                origin: originStr,
                destination: destStr,
                pickup_points: pickupPointsArray,
                available_slots: parseInt(formData.available_slots),
                price: parseFloat(formData.price),
                payment_methods: formData.payment_methods,
                status: 'active'
            }]);

            if (insertError) throw insertError;

            setSuccess(true);
            setFormData({
                start_time: '',
                custom_location: '',
                pickup_points: '',
                available_slots: vehicle?.passenger_capacity || 4,
                price: '',
                payment_methods: []
            });
            setIsOriginUIDE(false);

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

            <div className="responsive-grid-main">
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
                            <div className="card" style={{ padding: '1rem', backgroundColor: '#f8fafc', border: '1px solid var(--border-color)', marginBottom: '1.5rem', borderRadius: '0.5rem' }}>
                                <div className="flex items-center justify-between mb-4">
                                    <h4 style={{ fontSize: '0.95rem', fontWeight: '600', color: 'var(--text-main)', margin: 0 }}>Trayecto de la Ruta</h4>
                                    <button
                                        type="button"
                                        onClick={() => setIsOriginUIDE(!isOriginUIDE)}
                                        className="btn btn-outline-primary"
                                        style={{ padding: '0.4rem 0.75rem', fontSize: '0.8rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}
                                    >
                                        <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M16 3h5v5" /><path d="M8 3H3v5" /><path d="M12 22v-8" /><path d="M12 22a4 4 0 0 0-4-4" /><path d="M12 22a4 4 0 0 1 4-4" /><path d="M21 3m-6 0a6 6 0 1 0 0 12 6 6 0 1 0 0-12" /><path d="M3 3m6 0a6 6 0 1 1 0 12 6 6 0 1 1 0-12" /></svg>
                                        Invertir Origen/Destino
                                    </button>
                                </div>
                                <div className="responsive-grid-2" style={{ paddingBottom: '0' }}>
                                    <div className="input-group" style={{ marginBottom: 0 }}>
                                        <label className="input-label">Origen</label>
                                        {isOriginUIDE ? (
                                            <input type="text" disabled className="input-field" style={{ backgroundColor: '#e2e8f0', cursor: 'not-allowed', color: 'var(--text-muted)' }} value="Universidad Internacional del Ecuador" />
                                        ) : (
                                            <input id="custom_location" name="custom_location" type="text" required className="input-field-light" placeholder="Ej. Valle de los Chillos" value={formData.custom_location} onChange={handleChange} />
                                        )}
                                    </div>
                                    <div className="input-group" style={{ marginBottom: 0 }}>
                                        <label className="input-label">Destino</label>
                                        {!isOriginUIDE ? (
                                            <input type="text" disabled className="input-field" style={{ backgroundColor: '#e2e8f0', cursor: 'not-allowed', color: 'var(--text-muted)' }} value="Universidad Internacional del Ecuador" />
                                        ) : (
                                            <input id="custom_location_dest" name="custom_location" type="text" required className="input-field-light" placeholder="Ej. Valle de los Chillos" value={formData.custom_location} onChange={handleChange} />
                                        )}
                                    </div>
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

                            <div className="responsive-grid-3" style={{ paddingBottom: '0' }}>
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

                            <div className="card" style={{ padding: '1.25rem', backgroundColor: '#fff', border: '1px solid var(--border-color)', borderRadius: '0.5rem' }}>
                                <label className="input-label mb-3 block">Métodos de Pago Aceptados</label>
                                <div className="grid grid-cols-2 gap-4">
                                    <label className="flex items-center gap-2 cursor-pointer" style={{ fontSize: '0.9rem', color: 'var(--text-main)' }}>
                                        <input type="checkbox" name="payment_methods" value="Efectivo" checked={formData.payment_methods.includes('Efectivo')} onChange={handleChange} className="w-4 h-4 text-primary" />
                                        Efectivo
                                    </label>
                                    <label className="flex items-center gap-2 cursor-pointer" style={{ fontSize: '0.9rem', color: 'var(--text-main)' }}>
                                        <input type="checkbox" name="payment_methods" value="Transferencia" checked={formData.payment_methods.includes('Transferencia')} onChange={handleChange} className="w-4 h-4 text-primary" />
                                        Transferencia (Pichincha, etc.)
                                    </label>
                                    <label className="flex items-center gap-2 cursor-pointer" style={{ fontSize: '0.9rem', color: 'var(--text-main)' }}>
                                        <input type="checkbox" name="payment_methods" value="De Una" checked={formData.payment_methods.includes('De Una')} onChange={handleChange} className="w-4 h-4 text-primary" />
                                        De Una
                                    </label>
                                    <label className="flex items-center gap-2 cursor-pointer" style={{ fontSize: '0.9rem', color: 'var(--text-main)' }}>
                                        <input type="checkbox" name="payment_methods" value="Peigo" checked={formData.payment_methods.includes('Peigo')} onChange={handleChange} className="w-4 h-4 text-primary" />
                                        Peigo
                                    </label>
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
