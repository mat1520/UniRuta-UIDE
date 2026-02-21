import { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';
import { MapPin, Clock, Users, ArrowRight } from 'lucide-react';

export default function PassengerBoard() {
    const { user } = useAuth();
    const [routes, setRoutes] = useState([]);
    const [loading, setLoading] = useState(true);
    const [joining, setJoining] = useState(null);

    useEffect(() => {
        fetchRoutes();

        // Subscribe to realtime changes
        const channel = supabase
            .channel('routes_changes')
            .on('postgres_changes', { event: '*', schema: 'public', table: 'routes' }, () => {
                fetchRoutes();
            })
            .subscribe();

        return () => {
            supabase.removeChannel(channel);
        };
    }, []);

    const fetchRoutes = async () => {
        try {
            const now = new Date().toISOString();
            const { data, error } = await supabase
                .from('routes')
                .select(`
          *,
          driver:users!driver_id(first_name, last_name, phone)
        `)
                .eq('status', 'active')
                .gt('expire_time', now)
                .order('start_time', { ascending: true });

            if (error) throw error;
            setRoutes(data || []);
        } catch (err) {
            console.error('Error fetching routes:', err);
        } finally {
            setLoading(false);
        }
    };

    const formatTime = (isoString) => {
        const date = new Date(isoString);
        return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    };

    const handleJoinRide = async (routeId) => {
        try {
            setJoining(routeId);
            // 1. Check if slots available
            const route = routes.find(r => r.id === routeId);
            if (!route || route.available_slots <= 0) {
                alert('No hay cupos disponibles.');
                return;
            }

            // 2. Create reservation
            const { error: reserveError } = await supabase
                .from('reservations')
                .insert([{ route_id: routeId, passenger_id: user.id }]);

            if (reserveError) {
                if (reserveError.code === '23505') { // Unique violation if they already joined (depends on schema constraint)
                    alert('Ya estás en esta ruta.');
                } else {
                    throw reserveError;
                }
                return;
            }

            // 3. Decrement slots (using RPC ideally, but we'll do standard update for now)
            const { error: updateError } = await supabase
                .from('routes')
                .update({ available_slots: route.available_slots - 1 })
                .eq('id', routeId);

            if (updateError) throw updateError;

            alert('¡Te has unido a la ruta exitosamente!');
        } catch (err) {
            console.error('Error joining ride:', err);
            alert('Hubo un error al unirte a la ruta.');
        } finally {
            setJoining(null);
        }
    };

    if (loading) return <div className="text-center mt-8">Cargando rutas disponibles...</div>;

    return (
        <div className="animate-fade-in">
            <div className="flex justify-between items-center mb-6">
                <div>
                    <h1 style={{ color: 'var(--primary)', fontSize: '2rem' }}>Rutas Disponibles</h1>
                    <p className="text-muted">Encuentra un viaje hacia o desde la UIDE</p>
                </div>
            </div>

            {routes.length === 0 ? (
                <div className="card glass text-center" style={{ padding: '3rem 1rem' }}>
                    <CarIcon className="mx-auto text-muted mb-4" />
                    <h3>No hay rutas activas en este momento</h3>
                    <p className="text-muted mt-2">Vuelve a revisar más tarde o crea tu propia ruta si tienes vehículo.</p>
                </div>
            ) : (
                <div className="grid-routes">
                    {routes.map(route => (
                        <div key={route.id} className="card glass route-card">
                            <div className="route-card-header">
                                <div className="driver-info">
                                    <div className="driver-avatar">{route.driver?.first_name?.charAt(0)}{route.driver?.last_name?.charAt(0)}</div>
                                    <div>
                                        <span className="driver-name">{route.driver?.first_name} {route.driver?.last_name}</span>
                                        <span className="driver-role">Conductor UIDE</span>
                                    </div>
                                </div>
                                <div className="time-badge">
                                    <Clock className="w-4 h-4" />
                                    {formatTime(route.start_time)}
                                </div>
                            </div>

                            <div className="route-card-body">
                                <div className="route-path">
                                    <div className="location-node">
                                        <div className="node-dot start"></div>
                                        <div className="node-text">
                                            <span className="font-semibold">Origen:</span> {route.origin}
                                        </div>
                                    </div>
                                    <div className="route-line"></div>
                                    <div className="location-node">
                                        <div className="node-dot end"></div>
                                        <div className="node-text">
                                            <span className="font-semibold">Destino:</span> {route.destination}
                                        </div>
                                    </div>
                                </div>

                                <div className="pickup-points mt-4">
                                    <p className="text-sm font-semibold mb-1 flex items-center gap-1 text-muted">
                                        <MapPin className="w-4 h-4" /> Puntos de recogida (aprox):
                                    </p>
                                    <ul className="text-sm pl-6" style={{ listStyleType: 'disc' }}>
                                        {route.pickup_points.map((pt, i) => (
                                            <li key={i}>{pt}</li>
                                        ))}
                                    </ul>
                                </div>
                            </div>

                            <div className="route-card-footer">
                                <div className="slots-info">
                                    <Users className="w-5 h-5 text-secondary" />
                                    <span className="font-semibold">{route.available_slots}</span> cupos libres
                                </div>
                                <button
                                    onClick={() => handleJoinRide(route.id)}
                                    disabled={joining === route.id || route.available_slots === 0}
                                    className="btn btn-gold"
                                >
                                    {joining === route.id ? 'Uniéndose...' : 'Unirme al viaje'} <ArrowRight className="w-4 h-4" />
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}

function CarIcon({ className }) {
    return (
        <svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round" className={className}>
            <path d="M19 17h2c.6 0 1-.4 1-1v-3c0-.9-.7-1.7-1.5-1.9C18.7 10.6 16 10 16 10s-1.3-1.4-2.2-2.3c-.5-.4-1.1-.7-1.8-.7H5c-.6 0-1.1.4-1.4.9l-1.4 2.9A3.7 3.7 0 0 0 2 12v4c0 .6.4 1 1 1h2" />
            <circle cx="7" cy="17" r="2" />
            <path d="M9 17h6" />
            <circle cx="17" cy="17" r="2" />
        </svg>
    );
}
