import * as SecureStore from 'expo-secure-store';
import { AuthUser, LoginCredentials, RegisterData } from '../types/facturas';
import { supabase } from './supabase';

const AUTH_TOKEN_KEY = 'auth_token';
const USER_DATA_KEY = 'user_data';

class AuthService {
  /**
   * Iniciar sesión con email y contraseña
   */
  async signIn(credentials: LoginCredentials): Promise<{ user: AuthUser | null; error: string | null }> {
    try {
      console.log('🔐 Intentando iniciar sesión con:', credentials.email);
      
      const { data, error } = await supabase.auth.signInWithPassword({
        email: credentials.email,
        password: credentials.password,
      });

      if (error) {
        console.error('❌ Error de Supabase:', error);
        console.error('Código de error:', error.status);
        console.error('Mensaje:', error.message);
        
        // Manejar errores específicos
        if (error.message?.includes('Invalid API key') || error.message?.includes('API key')) {
          return { user: null, error: 'Configuración de Supabase incorrecta. Verifica las credenciales en .env' };
        }
        if (error.message?.includes('Invalid login credentials')) {
          return { user: null, error: 'Email o contraseña incorrectos' };
        }
        if (error.message?.includes('Email not confirmed')) {
          return { user: null, error: 'Por favor confirma tu email antes de iniciar sesión' };
        }
        
        return { user: null, error: error.message };
      }

      if (data.user) {
        console.log('✅ Usuario autenticado correctamente');
        const authUser: AuthUser = {
          id: data.user.id,
          email: data.user.email!,
          nombre: data.user.user_metadata?.nombre,
          apellido: data.user.user_metadata?.apellido,
        };

        // Guardar datos del usuario de forma segura
        await SecureStore.setItemAsync(USER_DATA_KEY, JSON.stringify(authUser));
        
        if (data.session?.access_token) {
          await SecureStore.setItemAsync(AUTH_TOKEN_KEY, data.session.access_token);
        }

        return { user: authUser, error: null };
      }

      return { user: null, error: 'Error desconocido en el inicio de sesión' };
    } catch (error) {
      console.error('💥 Error de conexión:', error);
      return { user: null, error: 'Error de conexión. Verifica tu internet y la configuración de Supabase.' };
    }
  }

  /**
   * Registrar nuevo usuario
   */
  async signUp(userData: RegisterData): Promise<{ user: AuthUser | null; error: string | null }> {
    try {
      const { data, error } = await supabase.auth.signUp({
        email: userData.email,
        password: userData.password,
        options: {
          data: {
            nombre: userData.nombre,
            apellido: userData.apellido,
            telefono: userData.telefono,
          },
        },
      });

      if (error) {
        return { user: null, error: error.message };
      }

      if (data.user) {
        const authUser: AuthUser = {
          id: data.user.id,
          email: data.user.email!,
          nombre: userData.nombre,
          apellido: userData.apellido,
        };

        return { user: authUser, error: null };
      }

      return { user: null, error: 'Error desconocido en el registro' };
    } catch (error) {
      return { user: null, error: 'Error de conexión. Verifica tu internet.' };
    }
  }

  /**
   * Cerrar sesión
   */
  async signOut(): Promise<{ error: string | null }> {
    try {
      const { error } = await supabase.auth.signOut();
      
      // Limpiar datos locales
      await SecureStore.deleteItemAsync(AUTH_TOKEN_KEY);
      await SecureStore.deleteItemAsync(USER_DATA_KEY);

      if (error) {
        return { error: error.message };
      }

      return { error: null };
    } catch (error) {
      return { error: 'Error al cerrar sesión' };
    }
  }

  /**
   * Obtener usuario actual
   */
  async getCurrentUser(): Promise<AuthUser | null> {
    try {
      // Intentar obtener de SecureStore primero (más rápido)
      const userData = await SecureStore.getItemAsync(USER_DATA_KEY);
      if (userData) {
        return JSON.parse(userData);
      }

      // Si no está en cache, verificar con Supabase
      const { data: { user } } = await supabase.auth.getUser();
      
      if (user) {
        const authUser: AuthUser = {
          id: user.id,
          email: user.email!,
          nombre: user.user_metadata?.nombre,
          apellido: user.user_metadata?.apellido,
        };

        // Guardar en cache
        await SecureStore.setItemAsync(USER_DATA_KEY, JSON.stringify(authUser));
        return authUser;
      }

      return null;
    } catch (error) {
      console.error('Error obteniendo usuario actual:', error);
      return null;
    }
  }

  /**
   * Verificar si hay una sesión activa
   */
  async hasActiveSession(): Promise<boolean> {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      return !!session;
    } catch (error) {
      console.error('Error verificando sesión:', error);
      return false;
    }
  }

  /**
   * Actualizar contraseña
   */
  async updatePassword(newPassword: string): Promise<{ error: string | null }> {
    try {
      const { error } = await supabase.auth.updateUser({
        password: newPassword,
      });

      if (error) {
        return { error: error.message };
      }

      return { error: null };
    } catch (error) {
      return { error: 'Error actualizando contraseña' };
    }
  }

  /**
   * Actualizar perfil del usuario
   */
  async updateProfile(updates: Partial<AuthUser>): Promise<{ user: AuthUser | null; error: string | null }> {
    try {
      const { data, error } = await supabase.auth.updateUser({
        data: {
          nombre: updates.nombre,
          apellido: updates.apellido,
        },
      });

      if (error) {
        return { user: null, error: error.message };
      }

      if (data.user) {
        const authUser: AuthUser = {
          id: data.user.id,
          email: data.user.email!,
          nombre: data.user.user_metadata?.nombre || updates.nombre,
          apellido: data.user.user_metadata?.apellido || updates.apellido,
        };

        // Actualizar cache
        await SecureStore.setItemAsync(USER_DATA_KEY, JSON.stringify(authUser));
        return { user: authUser, error: null };
      }

      return { user: null, error: 'Error actualizando perfil' };
    } catch (error) {
      return { user: null, error: 'Error de conexión' };
    }
  }

  /**
   * Solicitar recuperación de contraseña
   */
  async resetPassword(email: string): Promise<{ error: string | null }> {
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email);

      if (error) {
        return { error: error.message };
      }

      return { error: null };
    } catch (error) {
      return { error: 'Error enviando email de recuperación' };
    }
  }

  /**
   * Suscribirse a cambios de autenticación
   */
  onAuthStateChange(callback: (user: AuthUser | null) => void) {
    return supabase.auth.onAuthStateChange(async (event, session) => {
      if (session?.user) {
        const authUser: AuthUser = {
          id: session.user.id,
          email: session.user.email!,
          nombre: session.user.user_metadata?.nombre,
          apellido: session.user.user_metadata?.apellido,
        };
        callback(authUser);
      } else {
        // Limpiar cache cuando no hay sesión
        await SecureStore.deleteItemAsync(USER_DATA_KEY);
        await SecureStore.deleteItemAsync(AUTH_TOKEN_KEY);
        callback(null);
      }
    });
  }
}

export const authService = new AuthService();