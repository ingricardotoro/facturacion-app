import { router } from 'expo-router';
import React, { useState } from 'react';
import {
    Alert,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import {
    Avatar,
    Button,
    Card,
    Divider,
    Icon,
    List,
    TextInput,
} from 'react-native-paper';
import { CustomNavbar } from '../components/CustomNavbar';
import { useAuth } from '../contexts/AuthContext';

const ProfileScreen = () => {
  const { user, signOut, updateProfile } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    nombre: user?.nombre || '',
    apellido: user?.apellido || '',
  });

  // Funciones de navegación
  const navigateToDashboard = () => {
    router.push('/dashboard');
  };

  const navigateToFacturas = () => {
    router.push('/facturas');
  };

  const handleSave = async () => {
    try {
      const { error } = await updateProfile({
        nombre: formData.nombre.trim() || undefined,
        apellido: formData.apellido.trim() || undefined,
      });

      if (error) {
        Alert.alert('Error', error);
      } else {
        setIsEditing(false);
        Alert.alert('Éxito', 'Perfil actualizado correctamente');
      }
    } catch (error) {
      console.error('Error actualizando perfil:', error);
      Alert.alert('Error', 'No se pudo actualizar el perfil');
    }
  };

  const handleSignOut = () => {
    Alert.alert(
      'Cerrar Sesión',
      '¿Estás seguro de que quieres cerrar sesión?',
      [
        { text: 'Cancelar', style: 'cancel' },
        { 
          text: 'Cerrar Sesión', 
          style: 'destructive',
          onPress: async () => {
            await signOut();
          }
        },
      ]
    );
  };

  const getInitials = (): string => {
    const nombre = user?.nombre || '';
    const apellido = user?.apellido || '';
    return `${nombre.charAt(0)}${apellido.charAt(0)}`.toUpperCase() || user?.email.charAt(0).toUpperCase() || 'U';
  };

  const updateFormData = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  return (
    <View style={styles.mainContainer}>
      <CustomNavbar title="Perfil" />
      <ScrollView style={styles.container}>
        {/* Header del perfil */}
        <Card style={styles.headerCard}>
        <Card.Content style={styles.headerContent}>
          <Avatar.Text
            size={80}
            label={getInitials()}
            style={styles.avatar}
          />
          <View style={styles.userInfo}>
            <Text style={styles.userName}>
              {user?.nombre && user?.apellido
                ? `${user.nombre} ${user.apellido}`
                : user?.email}
            </Text>
            <Text style={styles.userEmail}>{user?.email}</Text>
          </View>
        </Card.Content>
      </Card>

      {/* Información personal */}
      <Card style={styles.card}>
        <Card.Content>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Información Personal</Text>
            <Button
              mode="text"
              onPress={() => {
                if (isEditing) {
                  setFormData({
                    nombre: user?.nombre || '',
                    apellido: user?.apellido || '',
                  });
                }
                setIsEditing(!isEditing);
              }}
            >
              {isEditing ? 'Cancelar' : 'Editar'}
            </Button>
          </View>

          <Divider style={styles.divider} />

          {isEditing ? (
            <>
              <TextInput
                label="Nombre"
                value={formData.nombre}
                onChangeText={(value) => updateFormData('nombre', value)}
                style={styles.input}
                mode="outlined"
              />

              <TextInput
                label="Apellido"
                value={formData.apellido}
                onChangeText={(value) => updateFormData('apellido', value)}
                style={styles.input}
                mode="outlined"
              />

              <Button
                mode="contained"
                onPress={handleSave}
                style={styles.saveButton}
              >
                Guardar Cambios
              </Button>
            </>
          ) : (
            <View style={styles.infoContainer}>
              <View style={styles.infoItem}>
                <Text style={styles.infoLabel}>Email:</Text>
                <Text style={styles.infoValue}>{user?.email}</Text>
              </View>

              <View style={styles.infoItem}>
                <Text style={styles.infoLabel}>Nombre:</Text>
                <Text style={styles.infoValue}>
                  {user?.nombre || 'No especificado'}
                </Text>
              </View>

              <View style={styles.infoItem}>
                <Text style={styles.infoLabel}>Apellido:</Text>
                <Text style={styles.infoValue}>
                  {user?.apellido || 'No especificado'}
                </Text>
              </View>
            </View>
          )}
        </Card.Content>
      </Card>

      {/* Configuración */}
      <Card style={styles.card}>
        <Card.Content>
          <Text style={styles.sectionTitle}>Configuración</Text>
          <Divider style={styles.divider} />

          <List.Item
            title="Cambiar Contraseña"
            description="Actualiza tu contraseña"
            left={props => <List.Icon {...props} icon="lock" />}
            right={props => <List.Icon {...props} icon="chevron-right" />}
            onPress={() => {
              // TODO: Implementar cambio de contraseña
              Alert.alert('Próximamente', 'Esta función estará disponible pronto');
            }}
          />

          <List.Item
            title="Notificaciones"
            description="Configura tus notificaciones"
            left={props => <List.Icon {...props} icon="bell" />}
            right={props => <List.Icon {...props} icon="chevron-right" />}
            onPress={() => {
              // TODO: Implementar configuración de notificaciones
              Alert.alert('Próximamente', 'Esta función estará disponible pronto');
            }}
          />

          <List.Item
            title="Ayuda"
            description="Obtén ayuda y soporte"
            left={props => <List.Icon {...props} icon="help-circle" />}
            right={props => <List.Icon {...props} icon="chevron-right" />}
            onPress={() => {
              // TODO: Implementar ayuda
              Alert.alert('Ayuda', 'Contacta a soporte en: soporte@facturacion.com');
            }}
          />
        </Card.Content>
      </Card>

      {/* Botón de cerrar sesión */}
      <Card style={styles.card}>
        <Card.Content>
          <Button
            mode="outlined"
            onPress={handleSignOut}
            style={styles.signOutButton}
            textColor="#ef4444"
          >
            Cerrar Sesión
          </Button>
        </Card.Content>
      </Card>

      {/* Información de la app */}
      <View style={styles.appInfo}>
        <Text style={styles.appVersion}>Versión 1.0.0</Text>
        <Text style={styles.appCopyright}>© 2024 Sistema de Facturación</Text>
      </View>
    </ScrollView>

    {/* Navegación inferior */}
    <View style={styles.bottomNavigation}>
      <TouchableOpacity style={styles.navButtonContainer} onPress={navigateToDashboard}>
        <Icon source="home-outline" size={24} color="#6B7280" />
        <Text style={styles.navButtonText}>Inicio</Text>
      </TouchableOpacity>
      
      <TouchableOpacity style={styles.navButtonContainer} onPress={navigateToFacturas}>
        <Icon source="file-document-outline" size={24} color="#6B7280" />
        <Text style={styles.navButtonText}>Facturas</Text>
      </TouchableOpacity>
      
      <TouchableOpacity style={styles.navButtonContainer} onPress={() => console.log('Ya estás en Perfil')}>
        <Icon source="account" size={24} color="#5D87FF" />
        <Text style={[styles.navButtonText, styles.navButtonActive]}>Perfil</Text>
      </TouchableOpacity>
    </View>
  </View>
  );
};

const styles = StyleSheet.create({
  mainContainer: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
    padding: 16,
  },
  headerCard: {
    marginBottom: 16,
    elevation: 2,
    borderRadius: 8,
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
  },
  avatar: {
    backgroundColor: '#6366f1',
    marginRight: 16,
  },
  userInfo: {
    flex: 1,
  },
  userName: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  userEmail: {
    fontSize: 14,
    color: '#666',
  },
  card: {
    marginBottom: 16,
    elevation: 2,
    borderRadius: 8,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  divider: {
    marginBottom: 16,
  },
  input: {
    marginBottom: 16,
  },
  saveButton: {
    marginTop: 8,
    backgroundColor: '#6366f1',
  },
  infoContainer: {
    gap: 12,
  },
  infoItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 4,
  },
  infoLabel: {
    fontSize: 14,
    fontWeight: '500',
    color: '#666',
    flex: 1,
  },
  infoValue: {
    fontSize: 14,
    color: '#333',
    flex: 2,
    textAlign: 'right',
  },
  signOutButton: {
    borderColor: '#ef4444',
  },
  appInfo: {
    alignItems: 'center',
    paddingVertical: 20,
    marginTop: 16,
  },
  appVersion: {
    fontSize: 12,
    color: '#999',
    marginBottom: 4,
  },
  appCopyright: {
    fontSize: 12,
    color: '#999',
  },
  bottomNavigation: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 70,
    backgroundColor: '#FFFFFF',
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
    paddingBottom: 10,
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: -2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
  },
  navButtonContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    paddingHorizontal: 12,
  },
  navButtonText: {
    fontSize: 12,
    color: '#6B7280',
    marginTop: 4,
    fontWeight: '500',
  },
  navButtonActive: {
    color: '#5D87FF',
    fontWeight: '600',
  },
});

export default ProfileScreen;