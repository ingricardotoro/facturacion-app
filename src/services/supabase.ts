import { createClient } from '@supabase/supabase-js';
import * as SecureStore from 'expo-secure-store';

// Variables de entorno con valores por defecto
const SUPABASE_URL = process.env.EXPO_PUBLIC_SUPABASE_URL || 'https://placeholder.supabase.co';
const SUPABASE_ANON_KEY = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY || 'placeholder-key';

// Configuración personalizada para React Native con SecureStore
const ExpoSecureStoreAdapter = {
  getItem: (key: string) => {
    return SecureStore.getItemAsync(key);
  },
  setItem: (key: string, value: string) => {
    SecureStore.setItemAsync(key, value);
  },
  removeItem: (key: string) => {
    SecureStore.deleteItemAsync(key);
  },
};

// Cliente de Supabase configurado para React Native
export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  auth: {
    storage: ExpoSecureStoreAdapter,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});

// Verificar configuración
const isConfigured = SUPABASE_URL !== 'https://placeholder.supabase.co' && SUPABASE_ANON_KEY !== 'placeholder-key';

console.log('🔍 Configuración de Supabase:');
console.log('URL:', SUPABASE_URL);
console.log('API Key:', SUPABASE_ANON_KEY ? `${SUPABASE_ANON_KEY.substring(0, 20)}...` : 'No configurada');
console.log('Configurada:', isConfigured);

if (!isConfigured) {
  console.warn('⚠️ Supabase no está configurado. Por favor actualiza las variables de entorno en .env');
  console.warn('📝 Necesitas configurar EXPO_PUBLIC_SUPABASE_URL y EXPO_PUBLIC_SUPABASE_ANON_KEY');
}

// Función para verificar la conexión
export const verifySupabaseConnection = async (): Promise<boolean> => {
  if (!isConfigured) {
    return false;
  }

  try {
    const { error } = await supabase
      .from('facturas')
      .select('id')
      .limit(1);
    
    return !error;
  } catch (error) {
    console.error('Error verificando conexión a Supabase:', error);
    return false;
  }
};

// Tipos para la configuración
export interface SupabaseConfig {
  url: string;
  anonKey: string;
  isConfigured: boolean;
}

export const getSupabaseConfig = (): SupabaseConfig => ({
  url: SUPABASE_URL,
  anonKey: SUPABASE_ANON_KEY,
  isConfigured,
});