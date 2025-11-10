import { Stack } from "expo-router";
import React from 'react';
import { DefaultTheme, PaperProvider } from 'react-native-paper';
import { AuthProvider } from '../src/contexts/AuthContext';

// Tema personalizado para react-native-paper
const theme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    primary: '#4F46E5',
    accent: '#10B981',
    background: '#F9FAFB',
    surface: '#FFFFFF',
    error: '#EF4444',
  },
};

export default function RootLayout() {
  return (
    <PaperProvider theme={theme}>
      <AuthProvider>
        <Stack 
          screenOptions={{
            headerShown: false, // Ocultar header por defecto, usaremos nuestro CustomNavbar
          }}
        />
      </AuthProvider>
    </PaperProvider>
  );
}
