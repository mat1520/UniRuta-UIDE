import { createContext, useContext, useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';

const AuthContext = createContext({});

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [profile, setProfile] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        // Check active session and sets the user
        supabase.auth.getSession().then(({ data: { session } }) => {
            handleSessionChange(session);
        });

        // Listen for changes on auth state (login, logout, etc.)
        const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
            handleSessionChange(session);
        });

        return () => subscription.unsubscribe();
    }, []);

    const handleSessionChange = async (session) => {
        setUser(session?.user ?? null);
        if (session?.user) {
            // Check if profile exists, if not create it from user_metadata
            try {
                const { data: existingProfile } = await supabase
                    .from('users')
                    .select('id')
                    .eq('id', session.user.id)
                    .single();

                if (!existingProfile) {
                    await supabase.from('users').insert([{
                        id: session.user.id,
                        email: session.user.email,
                        first_name: session.user.user_metadata?.first_name || '',
                        last_name: session.user.user_metadata?.last_name || '',
                        phone: session.user.user_metadata?.phone || '',
                    }]);
                }
            } catch (err) {
                console.error('Error during profile check/creation:', err);
            }
            await fetchProfile(session.user.id);
        } else {
            setProfile(null);
            setLoading(false);
        }
    };

    const fetchProfile = async (userId) => {
        try {
            const { data, error } = await supabase
                .from('users')
                .select('*')
                .eq('id', userId)
                .single();

            if (error) {
                console.error('Error fetching profile:', error);
            } else {
                setProfile(data);
            }
        } catch (err) {
            console.error('Unexpected error fetching profile:', err);
        } finally {
            setLoading(false);
        }
    };

    const login = async (email, password) => {
        const { data, error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        return data;
    };

    const register = async (email, password, userData) => {
        const { data: authData, error: authError } = await supabase.auth.signUp({
            email,
            password,
            options: {
                data: {
                    first_name: userData.first_name,
                    last_name: userData.last_name,
                    phone: userData.phone,
                }
            }
        });

        if (authError) throw authError;
        return authData;
    };

    const logout = async () => {
        const { error } = await supabase.auth.signOut();
        if (error) throw error;
    };

    const resetPassword = async (email) => {
        const { data, error } = await supabase.auth.resetPasswordForEmail(email, {
            redirectTo: `${window.location.origin}/update-password`,
        });
        if (error) throw error;
        return data;
    };

    const updatePassword = async (newPassword) => {
        const { data, error } = await supabase.auth.updateUser({ password: newPassword });
        if (error) throw error;
        return data;
    };

    const value = {
        user,
        profile,
        loading,
        login,
        register,
        logout,
        resetPassword,
        updatePassword,
    };

    return (
        <AuthContext.Provider value={value}>
            {!loading && children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    return useContext(AuthContext);
}
