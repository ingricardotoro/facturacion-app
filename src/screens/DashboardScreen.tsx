import { router } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
  Dimensions,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import {
  ActivityIndicator,
  Card,
  Chip,
  FAB,
  Icon,
} from 'react-native-paper';
import { CustomNavbar } from '../components/CustomNavbar';
import { facturasServiceExistente } from '../services/facturasServiceExistente';

const { width } = Dimensions.get('window');

interface EstadisticasDashboard {
  totalFacturas: number;
  montoTotal: number;
  facturasActivas: number;
  facturasAnuladas: number;
  totalRecibos: number;
  promedio: number;
}

const DashboardScreen = () => {
  const [estadisticas, setEstadisticas] = useState<EstadisticasDashboard>({
    totalFacturas: 0,
    montoTotal: 0,
    facturasActivas: 0,
    facturasAnuladas: 0,
    totalRecibos: 0,
    promedio: 0,
  });
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const loadEstadisticas = async () => {
    try {
      const stats = await facturasServiceExistente.getEstadisticas();
      setEstadisticas(stats);
    } catch (error) {
      console.error('Error cargando estadísticas:', error);
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  };

  // Funciones de navegación
  const navigateToFacturas = () => {
    router.push('/facturas');
  };

  const navigateToProfile = () => {
    router.push('/profile');
  };

  const navigateToCreateFactura = () => {
    router.push('/crear-factura');
  };

  useEffect(() => {
    loadEstadisticas();
  }, []);

  const onRefresh = () => {
    setIsRefreshing(true);
    loadEstadisticas();
  };

  const formatCurrency = (amount: number): string => {
    return new Intl.NumberFormat('es-HN', {
      style: 'currency',
      currency: 'HNL',
    }).format(amount);
  };

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#6366f1" />
        <Text style={styles.loadingText}>Cargando dashboard...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <CustomNavbar title="Dashboard" />
      <ScrollView
        contentContainerStyle={styles.scrollContainer}
        refreshControl={
          <RefreshControl refreshing={isRefreshing} onRefresh={onRefresh} />
        }
      >
        {/* Tarjetas de resumen */}
        <View style={styles.summaryContainer}>
          <Card style={[styles.summaryCard, styles.primaryCard]}>
            <Card.Content>
              <Text style={styles.summaryLabel}>Total Facturado</Text>
              <Text style={styles.summaryValue}>
                {formatCurrency(estadisticas.montoTotal)}
              </Text>
            </Card.Content>
          </Card>

          <Card style={[styles.summaryCard, styles.successCard]}>
            <Card.Content>
              <Text style={styles.summaryLabel}>Facturas</Text>
              <Text style={styles.summaryValue}>
                {estadisticas.totalFacturas}
              </Text>
            </Card.Content>
          </Card>
        </View>

        <View style={styles.summaryContainer}>
          <Card style={[styles.summaryCard, styles.infoCard]}>
            <Card.Content>
              <Text style={styles.summaryLabel}>Promedio</Text>
              <Text style={styles.summaryValue}>
                {formatCurrency(estadisticas.promedio)}
              </Text>
            </Card.Content>
          </Card>

          <Card style={[styles.summaryCard, styles.warningCard]}>
            <Card.Content>
              <Text style={styles.summaryLabel}>Activas</Text>
              <Text style={styles.summaryValue}>
                {estadisticas.facturasActivas}
              </Text>
            </Card.Content>
          </Card>
        </View>

        <View style={styles.summaryContainer}>
          <Card style={[styles.summaryCard, styles.infoCard]}>
            <Card.Content>
              <Text style={styles.summaryLabel}>Anuladas</Text>
              <Text style={styles.summaryValue}>
                {estadisticas.facturasAnuladas}
              </Text>
            </Card.Content>
          </Card>

          <Card style={[styles.summaryCard, styles.successCard]}>
            <Card.Content>
              <Text style={styles.summaryLabel}>Recibos</Text>
              <Text style={styles.summaryValue}>
                {estadisticas.totalRecibos}
              </Text>
            </Card.Content>
          </Card>
        </View>

        {/* Estados de facturas */}
        <Card style={styles.statusCard}>
          <Card.Content>
            <Text style={styles.cardTitle}>Estados de Facturas</Text>
            <View style={styles.statusContainer}>
              <View style={styles.statusItem}>
                <Chip
                  mode="outlined"
                  textStyle={styles.chipText}
                  style={[styles.chip, styles.pendingChip]}
                >
                  Activas: {estadisticas.facturasActivas}
                </Chip>
              </View>
              
              <View style={styles.statusItem}>
                <Chip
                  mode="outlined"
                  textStyle={styles.chipText}
                  style={[styles.chip, styles.overdueChip]}
                >
                  Anuladas: {estadisticas.facturasAnuladas}
                </Chip>
              </View>
              
              <View style={styles.statusItem}>
                <Chip
                  mode="outlined"
                  textStyle={styles.chipText}
                  style={[styles.chip, styles.paidChip]}
                >
                  Recibos: {estadisticas.totalRecibos}
                </Chip>
              </View>
            </View>
          </Card.Content>
        </Card>

        {/* Acciones rápidas */}
        <Card style={styles.actionsCard}>
          <Card.Content>
            <Text style={styles.cardTitle}>Acciones Rápidas</Text>
            <Text style={styles.cardSubtitle}>
              Usa el botón + para crear una nueva factura
            </Text>
          </Card.Content>
        </Card>
      </ScrollView>

      {/* Navegación inferior */}
      <View style={styles.bottomNavigation}>
        <TouchableOpacity style={styles.navButtonContainer} onPress={() => console.log('Ya estás en Inicio')}>
          <Icon source="home" size={24} color="#5D87FF" />
          <Text style={[styles.navButtonText, styles.navButtonActive]}>Inicio</Text>
        </TouchableOpacity>
        
        <TouchableOpacity style={styles.navButtonContainer} onPress={navigateToFacturas}>
          <Icon source="file-document-outline" size={24} color="#6B7280" />
          <Text style={styles.navButtonText}>Facturas</Text>
        </TouchableOpacity>
        
        <TouchableOpacity style={styles.navButtonContainer} onPress={navigateToProfile}>
          <Icon source="account-outline" size={24} color="#6B7280" />
          <Text style={styles.navButtonText}>Perfil</Text>
        </TouchableOpacity>
      </View>

      {/* FAB para crear nueva factura */}
      <FAB
        icon="plus"
        style={styles.fab}
        onPress={navigateToCreateFactura}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  scrollContainer: {
    padding: 16,
    paddingBottom: 100, // Espacio para el FAB
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: '#6366f1',
  },
  summaryContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  summaryCard: {
    flex: 0.48,
    elevation: 2,
    borderRadius: 8,
  },
  primaryCard: {
    backgroundColor: '#6366f1',
  },
  successCard: {
    backgroundColor: '#10b981',
  },
  infoCard: {
    backgroundColor: '#06b6d4',
  },
  warningCard: {
    backgroundColor: '#f59e0b',
  },
  summaryLabel: {
    color: 'white',
    fontSize: 14,
    marginBottom: 4,
  },
  summaryValue: {
    color: 'white',
    fontSize: 20,
    fontWeight: 'bold',
  },
  statusCard: {
    marginBottom: 16,
    elevation: 2,
    borderRadius: 8,
  },
  actionsCard: {
    marginBottom: 16,
    elevation: 2,
    borderRadius: 8,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 8,
    color: '#333',
  },
  cardSubtitle: {
    fontSize: 14,
    color: '#666',
  },
  statusContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-around',
  },
  statusItem: {
    marginVertical: 4,
  },
  chip: {
    marginHorizontal: 4,
  },
  chipText: {
    fontSize: 12,
  },
  pendingChip: {
    backgroundColor: '#fef3c7',
    borderColor: '#f59e0b',
  },
  paidChip: {
    backgroundColor: '#d1fae5',
    borderColor: '#10b981',
  },
  overdueChip: {
    backgroundColor: '#fee2e2',
    borderColor: '#ef4444',
  },
  fab: {
    position: 'absolute',
    margin: 16,
    right: 0,
    bottom: 80, // Ajustado para la navegación inferior
    backgroundColor: '#5D87FF',
  },
  bottomNavigation: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
    paddingVertical: 8,
    paddingHorizontal: 16,
    justifyContent: 'space-around',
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
    paddingVertical: 8,
    minWidth: 60,
  },
  navButtonText: {
    fontSize: 12,
    color: '#6B7280',
    marginTop: 4,
  },
  navButtonActive: {
    color: '#5D87FF',
    fontWeight: 'bold',
  },
});

export default DashboardScreen;