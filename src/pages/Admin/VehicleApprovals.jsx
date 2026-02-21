import { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';
import { Check, X, ShieldAlert } from 'lucide-react';

export default function VehicleApprovals() {
    const [vehicles, setVehicles] = useState([]);
    const [loading, setLoading] = useState(true);
    const [processing, setProcessing] = useState(null);
    const [observations, setObservations] = useState({});

    useEffect(() => {
        fetchPendingVehicles();
    }, []);

    const fetchPendingVehicles = async () => {
        try {
            const { data, error } = await supabase
                .from('vehicles')
                .select(`
          *,
          users(*)
        `)
                .eq('status', 'pending');

            if (error) throw error;
            setVehicles(data || []);
        } catch (err) {
            console.error('Error fetching pending vehicles:', err);
        } finally {
            setLoading(false);
        }
    };

    const handleAction = async (vehicleId, action) => {
        setProcessing(vehicleId);
        try {
            if (action === 'rejected' && !observations[vehicleId]) {
                alert('Debes escribir una observación para rechazar el vehículo.');
                setProcessing(null);
                return;
            }

            const updates = { status: action };
            if (action === 'rejected') {
                updates.observations = observations[vehicleId];
            }

            const { error } = await supabase
                .from('vehicles')
                .update(updates)
                .eq('id', vehicleId);

            if (error) throw error;

            // Remove from list
            setVehicles(prev => prev.filter(v => v.id !== vehicleId));
        } catch (err) {
            console.error('Error updating vehicle:', err);
            alert('Error al procesar el vehículo.');
        } finally {
            setProcessing(null);
        }
    };

    if (loading) return <div className="text-center mt-8 text-white">Cargando panel de administración...</div>;

    return (
        <div className="animate-fade-in">
            <div className="mb-6 flex items-center gap-3">
                <ShieldAlert className="w-8 h-8 text-secondary" />
                <div>
                    <h1 style={{ color: 'white', fontSize: '2rem' }}>Panel de Administración</h1>
                    <p className="text-muted">Aprobación de vehículos pendientes</p>
                </div>
            </div>

            {vehicles.length === 0 ? (
                <div className="card glass text-center" style={{ padding: '3rem 1rem' }}>
                    <Check className="w-12 h-12 text-success mx-auto mb-4" />
                    <h3 className="text-white text-xl">Todo al día</h3>
                    <p className="text-muted">No hay vehículos pendientes por revisar.</p>
                </div>
            ) : (
                <div className="grid-routes" style={{ gridTemplateColumns: 'minmax(400px, 1fr)' }}>
                    {vehicles.map(vehicle => (
                        <div key={vehicle.id} className="card glass route-card">
                            <div className="route-card-header flex-col items-start gap-4">
                                <div className="w-full flex justify-between items-center">
                                    <div>
                                        <span className="driver-name">{vehicle.users?.first_name} {vehicle.users?.last_name}</span>
                                        <span className="driver-role">{vehicle.users?.email} | {vehicle.users?.phone}</span>
                                    </div>
                                    <div className="badge badge-pending">Pendiente</div>
                                </div>

                                <div className="w-full flex gap-4 mt-2">
                                    <div className="flex-1 p-3 rounded" style={{ backgroundColor: 'rgba(255,255,255,0.05)' }}>
                                        <span className="text-xs text-muted block mb-1">Placa</span>
                                        <span className="font-semibold text-white">{vehicle.plate}</span>
                                    </div>
                                    <div className="flex-1 p-3 rounded" style={{ backgroundColor: 'rgba(255,255,255,0.05)' }}>
                                        <span className="text-xs text-muted block mb-1">Color / Asientos</span>
                                        <span className="font-semibold text-white">{vehicle.color} | {vehicle.passenger_capacity} pax</span>
                                    </div>
                                </div>
                            </div>

                            <div className="route-card-body">
                                <p className="text-sm text-muted mb-2 font-semibold">Fotos del Vehículo:</p>
                                <div className="flex gap-4 overflow-x-auto pb-2">
                                    {vehicle.photos?.map((photo, i) => (
                                        <a key={i} href={photo} target="_blank" rel="noreferrer" className="block relative" style={{ minWidth: '150px', height: '100px', borderRadius: 'var(--radius-md)', overflow: 'hidden', border: '1px solid rgba(255,255,255,0.2)' }}>
                                            <img src={photo} alt={`Vehículo ${i}`} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                        </a>
                                    ))}
                                    {(!vehicle.photos || vehicle.photos.length === 0) && <span className="text-muted text-sm">No adjuntó fotos.</span>}
                                </div>
                            </div>

                            <div className="route-card-footer flex-col gap-3">
                                <input
                                    type="text"
                                    placeholder="Observaciones (Obligatorio en caso de rechazo)"
                                    className="input-field w-full"
                                    value={observations[vehicle.id] || ''}
                                    onChange={(e) => setObservations({ ...observations, [vehicle.id]: e.target.value })}
                                />

                                <div className="flex justify-end gap-3 w-full">
                                    <button
                                        onClick={() => handleAction(vehicle.id, 'rejected')}
                                        disabled={processing === vehicle.id}
                                        className="btn btn-danger flex items-center justify-center gap-1"
                                        style={{ flex: 1 }}
                                    >
                                        <X className="w-4 h-4" /> Rechazar
                                    </button>
                                    <button
                                        onClick={() => handleAction(vehicle.id, 'approved')}
                                        disabled={processing === vehicle.id}
                                        className="btn btn-success flex items-center justify-center gap-1 text-white shadow-sm"
                                        style={{ flex: 1, backgroundColor: 'var(--success)' }}
                                    >
                                        <Check className="w-4 h-4" /> Aprobar
                                    </button>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
