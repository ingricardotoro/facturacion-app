import React from 'react';
import { StyleSheet } from 'react-native';
import { BottomNavigation } from 'react-native-paper';

// Importar las pantallas
import DashboardScreen from '../screens/DashboardScreen';
import FacturasScreen from '../screens/FacturasScreen';
import ProfileScreen from '../screens/ProfileScreen';

interface MainTabNavigatorProps {
  navigation?: any;
}

const MainTabNavigator = () => {
  const [index, setIndex] = React.useState(0);
  
  const routes = [
    { 
      key: 'dashboard', 
      title: 'Inicio', 
      focusedIcon: 'view-dashboard',
      unfocusedIcon: 'view-dashboard-outline'
    },
    { 
      key: 'facturas', 
      title: 'Facturas', 
      focusedIcon: 'file-document',
      unfocusedIcon: 'file-document-outline'
    },
    { 
      key: 'profile', 
      title: 'Perfil', 
      focusedIcon: 'account',
      unfocusedIcon: 'account-outline'
    },
  ];

  const renderScene = BottomNavigation.SceneMap({
    dashboard: DashboardScreen,
    facturas: FacturasScreen,
    profile: ProfileScreen,
  });

  return (
    <BottomNavigation
      navigationState={{ index, routes }}
      onIndexChange={setIndex}
      renderScene={renderScene}
      barStyle={styles.bottomBar}
      activeColor="#4F46E5"
      inactiveColor="#6B7280"
      sceneAnimationEnabled={false}
    />
  );
};

const styles = StyleSheet.create({
  bottomBar: {
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: -2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
  },
});

export default MainTabNavigator;