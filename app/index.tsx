import { router } from 'expo-router';
import React, { useEffect } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { useAuth } from '../src/contexts/AuthContext';
import { ConfigurationScreen } from '../src/screens/ConfigurationScreen';
import LoginScreen from '../src/screens/LoginScreen';
import { getSupabaseConfig } from '../src/services/supabase';

export default function Index() {
  const { user, isLoading } = useAuth();
  const config = getSupabaseConfig();

  useEffect(() => {
    // Si no está configurado, no redirigimos
    if (!config.isConfigured) return;
    
    // Si ya no está cargando y hay usuario, redirigir al dashboard
    if (!isLoading && user) {
      router.replace('/dashboard');
    }
  }, [user, isLoading, config.isConfigured]);

  // Si Supabase no está configurado
  if (!config.isConfigured) {
    return <ConfigurationScreen />;
  }

  // Pantalla de carga
  if (isLoading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" color="#4F46E5" />
      </View>
    );
  }

  // Si no hay usuario, mostrar login
  if (!user) {
    return <LoginScreen />;
  }

  // Si hay usuario pero aún no se ha redirigido, mostrar loading
  return (
    <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
      <ActivityIndicator size="large" color="#4F46E5" />
    </View>
  );
}
