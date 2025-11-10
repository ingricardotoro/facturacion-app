import React, { createContext, useContext, useEffect, useState } from 'react';
import { authService } from '../services/authService';
import { AuthUser, LoginCredentials, RegisterData } from '../types/facturas';

interface AuthContextType {
  user: AuthUser | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  signIn: (credentials: LoginCredentials) => Promise<{ error: string | null }>;
  signUp: (userData: RegisterData) => Promise<{ error: string | null }>;
  signOut: () => Promise<void>;
  updateProfile: (updates: Partial<AuthUser>) => Promise<{ error: string | null }>;
  resetPassword: (email: string) => Promise<{ error: string | null }>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

interface AuthProviderProps {
  children: React.ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Verificar si hay una sesión activa al iniciar
    const initializeAuth = async () => {
      try {
        setIsLoading(true);
        const currentUser = await authService.getCurrentUser();
        setUser(currentUser);
      } catch (error) {
        console.error('Error inicializando autenticación:', error);
        setUser(null);
      } finally {
        setIsLoading(false);
      }
    };

    initializeAuth();

    // Suscribirse a cambios de estado de autenticación
    const { data: { subscription } } = authService.onAuthStateChange((authUser) => {
      setUser(authUser);
      setIsLoading(false);
    });

    return () => {
      subscription?.unsubscribe();
    };
  }, []);

  const signIn = async (credentials: LoginCredentials): Promise<{ error: string | null }> => {
    try {
      setIsLoading(true);
      const { user: authUser, error } = await authService.signIn(credentials);
      
      if (error) {
        return { error };
      }

      setUser(authUser);
      return { error: null };
    } catch (error) {
      console.error('Error en signIn:', error);
      return { error: 'Error inesperado durante el inicio de sesión' };
    } finally {
      setIsLoading(false);
    }
  };

  const signUp = async (userData: RegisterData): Promise<{ error: string | null }> => {
    try {
      setIsLoading(true);
      const { user: authUser, error } = await authService.signUp(userData);
      
      if (error) {
        return { error };
      }

      // Note: Supabase might require email confirmation, so we don't set the user immediately
      return { error: null };
    } catch (error) {
      console.error('Error en signUp:', error);
      return { error: 'Error inesperado durante el registro' };
    } finally {
      setIsLoading(false);
    }
  };

  const signOut = async (): Promise<void> => {
    try {
      setIsLoading(true);
      await authService.signOut();
      setUser(null);
    } catch (error) {
      console.error('Error en signOut:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const updateProfile = async (updates: Partial<AuthUser>): Promise<{ error: string | null }> => {
    try {
      const { user: updatedUser, error } = await authService.updateProfile(updates);
      
      if (error) {
        return { error };
      }

      setUser(updatedUser);
      return { error: null };
    } catch (error) {
      console.error('Error actualizando perfil:', error);
      return { error: 'Error actualizando perfil' };
    }
  };

  const resetPassword = async (email: string): Promise<{ error: string | null }> => {
    try {
      return await authService.resetPassword(email);
    } catch (error) {
      console.error('Error reseteando contraseña:', error);
      return { error: 'Error enviando email de recuperación' };
    }
  };

  const value: AuthContextType = {
    user,
    isLoading,
    isAuthenticated: !!user,
    signIn,
    signUp,
    signOut,
    updateProfile,
    resetPassword,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};