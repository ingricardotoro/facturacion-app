import React from 'react';
import {
    Image,
    StatusBar,
    StyleSheet,
    View,
} from 'react-native';
import { Appbar, Divider, Menu } from 'react-native-paper';
import { useAuth } from '../contexts/AuthContext';

interface CustomNavbarProps {
  title?: string;
  showBackButton?: boolean;
  onBackPress?: () => void;
  showMenu?: boolean;
}

export const CustomNavbar: React.FC<CustomNavbarProps> = ({
  title = 'FacturApp',
  showBackButton = false,
  onBackPress,
  showMenu = true,
}) => {
  const { user, signOut } = useAuth();
  const [menuVisible, setMenuVisible] = React.useState(false);

  const handleSignOut = async () => {
    setMenuVisible(false);
    await signOut();
  };

  const openMenu = () => setMenuVisible(true);
  const closeMenu = () => setMenuVisible(false);

  return (
    <>
      <StatusBar barStyle="light-content" backgroundColor="#5D87FF" />
      <Appbar.Header style={styles.header}>
        {/* Logo de la institución */}
        <View style={styles.logoContainer}>
          <Image
            source={require('../../assets/images/logo.jpeg')}
            style={styles.logo}
            resizeMode="contain"
          />
        </View>

        {/* Botón de retroceso (opcional) */}
        {showBackButton && (
          <Appbar.BackAction onPress={onBackPress} color="#FFFFFF" />
        )}

        {/* Título y nombre de usuario - Centrado */}
        <View style={styles.titleContainer}>
          <Appbar.Content
            title={title}
            subtitle={user?.email ? `${user.email}` : 'Usuario'}
            titleStyle={styles.titleText}
            subtitleStyle={styles.subtitleText}
            style={styles.contentStyle}
          />
        </View>

        {/* Menú de opciones */}
        {showMenu && (
          <Menu
            visible={menuVisible}
            onDismiss={closeMenu}
            contentStyle={styles.menuContent}
            anchor={
              <Appbar.Action
                icon="dots-vertical"
                onPress={openMenu}
                color="#FFFFFF"
              />
            }
          >
            <Menu.Item
              onPress={() => {
                closeMenu();
                // TODO: Navegar a perfil
                console.log('Ir al perfil');
              }}
              title="Mi Perfil"
              leadingIcon="account-circle"
            />
            <Menu.Item
              onPress={() => {
                closeMenu();
                // TODO: Navegar a configuración
                console.log('Ir a configuración');
              }}
              title="Configuración"
              leadingIcon="cog"
            />
            <Divider />
            <Menu.Item
              onPress={() => {
                closeMenu();
                // TODO: Mostrar información de la app
                console.log('Acerca de');
              }}
              title="Acerca de"
              leadingIcon="information"
            />
            <Menu.Item
              onPress={handleSignOut}
              title="Cerrar Sesión"
              leadingIcon="logout"
              titleStyle={styles.logoutText}
            />
          </Menu>
        )}
      </Appbar.Header>
    </>
  );
};

const styles = StyleSheet.create({
  header: {
    backgroundColor: '#5D87FF',
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    paddingHorizontal: 8,
    height: 64,
  },
  logoContainer: {
    marginRight: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  logo: {
    width: 40,
    height: 40,
    borderRadius: 20,
  },
  titleContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'flex-start',
    marginLeft: 8,
    marginRight: 8,
    paddingVertical: 8,
  },
  contentStyle: {
    justifyContent: 'center',
    alignItems: 'flex-start',
    paddingLeft: 0,
    marginLeft: 0,
  },
  titleText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: 'bold',
    textAlign: 'left',
    lineHeight: 22,
  },
  subtitleText: {
    color: '#E5E7EB',
    fontSize: 12,
    textAlign: 'left',
    lineHeight: 16,
    marginTop: 2,
  },
  menuContent: {
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
    marginTop: 8,
  },
  logoutText: {
    color: '#DC2626',
  },
});

export default CustomNavbar;