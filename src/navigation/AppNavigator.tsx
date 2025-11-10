import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { useAuth } from '../contexts/AuthContext';
import { getSupabaseConfig } from '../services/supabase';
import { ActivityIndicator, View } from 'react-native';

// Screens
import LoginScreen from '../screens/LoginScreen';
import DashboardScreen from '../screens/DashboardScreen';
import FacturasScreen from '../screens/FacturasScreen';
import ProfileScreen from '../screens/ProfileScreen';
import { ConfigurationScreen } from '../screens/ConfigurationScreen';

import { RootStackParamList, MainTabParamList } from '../types/facturas';

const Stack = createNativeStackNavigator<RootStackParamList>();
const Tab = createBottomTabNavigator<MainTabParamList>();

// Navegación principal con tabs
const MainTabs = () => {
  return (
    <Tab.Navigator
      screenOptions={{
        headerStyle: {
          backgroundColor: '#6366f1',
        },
        headerTintColor: '#fff',
        tabBarActiveTintColor: '#6366f1',
        tabBarInactiveTintColor: 'gray',
      }}
    >
      <Tab.Screen 
        name="Dashboard" 
        component={DashboardScreen}
        options={{
          title: 'Dashboard',
          tabBarLabel: 'Inicio',
        }}
      />
      <Tab.Screen 
        name="Facturas" 
        component={FacturasScreen}
        options={{
          title: 'Facturas',
          tabBarLabel: 'Facturas',
        }}
      />
      <Tab.Screen 
        name="Profile" 
        component={ProfileScreen}
        options={{
          title: 'Perfil',
          tabBarLabel: 'Perfil',
        }}
      />
    </Tab.Navigator>
  );
};

// Pantalla de carga
const LoadingScreen = () => (
  <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
    <ActivityIndicator size="large" color="#6366f1" />
  </View>
);

// Navegador principal
export const AppNavigator = () => {
  const { user, isLoading } = useAuth();
  const config = getSupabaseConfig();

  // Si Supabase no está configurado, mostrar pantalla de configuración
  if (!config.isConfigured) {
    return (
      <NavigationContainer>
        <Stack.Navigator>
          <Stack.Screen 
            name="Configuration" 
            component={ConfigurationScreen}
            options={{ 
              title: 'Configuración Requerida',
              headerStyle: { backgroundColor: '#6366f1' },
              headerTintColor: '#fff',
            }}
          />
        </Stack.Navigator>
      </NavigationContainer>
    );
  }

  if (isLoading) {
    return <LoadingScreen />;
  }

  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        {user ? (
          // Usuario autenticado
          <Stack.Screen name="MainTabs" component={MainTabs} />
        ) : (
          // Usuario no autenticado
          <Stack.Screen name="Login" component={LoginScreen} />
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
};