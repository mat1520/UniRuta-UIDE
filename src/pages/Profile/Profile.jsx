import { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';
import { Car, User as UserIcon, CheckCircle, Clock } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function Profile() {
    const { user, profile } = useAuth();
    const [vehicle, setVehicle] = useState(null);
    const [loadingInitial, setLoadingInitial] = useState(true);

    useEffect(() => {
        fetchVehicle();
    }, []);

    const fetchVehicle = async () => {
        try {
            const { data, error } = await supabase
                .from('vehicles')
                .select('*')
                .eq('user_id', user.id)
                .limit(1);

            if (error) throw error;
            setVehicle(data && data.length > 0 ? data[0] : null);
        } catch (err) {
            console.error('Error fetching vehicle:', err);
        } finally {
            setLoadingInitial(false);
        }
    };

    if (loadingInitial) return <div className="text-center mt-8 text-muted">Cargando tu perfil...</div>;

    return (
        <div className="dashboard-container animate-fade-in">
            <div className="dashboard-header">
                <h1 className="dashboard-title">Hola, {profile?.first_name}</h1>
                <p className="dashboard-subtitle">Gestiona tu cuenta y movilidad en UIDE</p>
            </div>

            <div className="dashboard-grid">
                {/* User Info Card */}
                <div className="card glass">
                    <div className="card-header flex items-center gap-3">
                        <UserIcon className="w-6 h-6 text-secondary" />
                        <h3 className="card-title" style={{ fontSize: '1.25rem' }}>Datos Personales</h3>
                    </div>
                    <div className="card-body" style={{ padding: '0 1.5rem', display: 'flex', flexDirection: 'column', height: '100%' }}>
                        <div style={{ flex: 1 }}>
                            <div className="info-row">
                                <div className="info-label">Nombre Completo</div>
                                <div className="info-value">
                                    {profile?.first_name || profile?.last_name
                                        ? `${profile?.first_name || ''} ${profile?.last_name || ''}`.trim()
                                        : <span className="text-muted" style={{ fontStyle: 'italic', fontSize: '0.9rem' }}>No registrado</span>}
                                </div>
                            </div>
                            <div className="info-row">
                                <div className="info-label">Correo Institucional</div>
                                <div className="info-value" style={{ wordBreak: 'break-all' }}>{profile?.email}</div>
                            </div>
                            <div className="info-row">
                                <div className="info-label">Celular</div>
                                <div className="info-value">
                                    {profile?.phone
                                        ? profile?.phone
                                        : <span className="text-muted" style={{ fontStyle: 'italic', fontSize: '0.9rem' }}>No registrado</span>}
                                </div>
                            </div>
                        </div>

                        <div className="mt-6 pt-4 text-center" style={{ borderTop: '1px solid var(--border-color)', paddingBottom: '1.5rem' }}>
                            <Link to="/update-password" style={{ color: 'var(--primary)', fontSize: '0.9rem', textDecoration: 'underline', fontWeight: '500' }}>
                                ¿Deseas cambiar tu contraseña?
                            </Link>
                        </div>
                    </div>
                </div>

                {/* Vehicle Registration Card */}
                <div className="card glass">
                    <div className="card-header flex items-center gap-3">
                        <Car className="w-6 h-6 text-secondary" />
                        <h3 className="card-title" style={{ fontSize: '1.25rem' }}>Mi Vehículo</h3>
                    </div>
                    <div className="card-body" style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
                        {vehicle ? (
                            <div className="text-center" style={{ padding: '1rem 0', flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>

                                {vehicle.status === 'pending' && (
                                    <>
                                        <div className="mb-4 inline-flex items-center gap-2 badge" style={{ backgroundColor: 'var(--primary-light)', color: 'var(--primary)', padding: '0.5rem 1rem', fontSize: '0.9rem' }}>
                                            <Clock className="w-4 h-4" /> En revisión
                                        </div>
                                        <p className="text-muted mb-4" style={{ fontSize: '0.9rem' }}>Tu solicitud para agregar este vehículo está en revisión por un administrador.</p>
                                    </>
                                )}

                                {vehicle.status === 'approved' && (
                                    <div className="mb-4 inline-flex items-center gap-2 badge badge-success" style={{ padding: '0.5rem 1rem', fontSize: '0.9rem' }}>
                                        <CheckCircle className="w-4 h-4" /> Aprobado
                                    </div>
                                )}

                                {vehicle.status === 'rejected' && (
                                    <div className="mb-4 inline-flex items-center gap-2 badge badge-danger" style={{ padding: '0.5rem 1rem', fontSize: '0.9rem' }}>
                                        Rechazado
                                    </div>
                                )}

                                <h4 style={{ color: 'var(--primary)', fontSize: '2.5rem', letterSpacing: '0.05em', marginBottom: '0.25rem' }}>
                                    {vehicle.plate}
                                </h4>
                                <p className="text-muted" style={{ fontSize: '1.1rem', fontWeight: '500' }}>
                                    {vehicle.color} • {vehicle.passenger_capacity} asientos
                                </p>

                                {vehicle.status === 'rejected' && (
                                    <div className="mt-4 p-3 rounded" style={{ backgroundColor: 'var(--danger-bg)', borderLeft: '4px solid var(--danger)', textAlign: 'left' }}>
                                        <strong className="text-danger block mb-1">Motivo de rechazo:</strong>
                                        <span style={{ color: 'var(--text-main)', fontSize: '0.95rem' }}>{vehicle.observations}</span>
                                    </div>
                                )}

                                <div className="mt-6 pt-4" style={{ borderTop: '1px solid var(--border-color)' }}>
                                    <Link to="/register-vehicle" style={{ color: 'var(--text-muted)', fontSize: '0.9rem', textDecoration: 'underline' }}>
                                        ¿Quieres cambiar de vehículo?
                                    </Link>
                                </div>
                            </div>
                        ) : (
                            <div className="text-center py-6" style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center' }}>
                                <p className="text-muted mb-4" style={{ fontSize: '1.05rem', fontWeight: '500' }}>¿Aún no tienes un vehículo registrado?</p>
                                <p style={{ color: 'var(--text-main)', fontSize: '0.95rem', marginBottom: '2rem', maxWidth: '280px', lineHeight: '1.6' }}>
                                    Regístralo ahora para ofrecer rutas a otros estudiantes de forma segura y compartir viajes.
                                </p>
                                <Link to="/register-vehicle" className="btn-campus" style={{ display: 'inline-block', textDecoration: 'none', padding: '0.875rem 2rem', fontSize: '1rem' }}>
                                    Registrar mi Vehículo
                                </Link>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
