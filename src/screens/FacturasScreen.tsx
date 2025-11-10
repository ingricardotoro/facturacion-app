import { router } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
    FlatList,
    RefreshControl,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import {
    Card,
    Chip,
    FAB,
    Icon,
    Searchbar,
} from 'react-native-paper';
import { CustomNavbar } from '../components/CustomNavbar';
import { FacturaExistente, facturasServiceExistente } from '../services/facturasServiceExistente';

const FacturasScreen = () => {
  const [facturas, setFacturas] = useState<FacturaExistente[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  // Funciones de navegación
  const navigateToDashboard = () => {
    router.push('/dashboard');
  };

  const navigateToProfile = () => {
    router.push('/profile');
  };

  const navigateToCreateFactura = () => {
    router.push('/crear-factura');
  };

  const loadFacturas = async () => {
    try {
      setIsLoading(true);
      const response = await facturasServiceExistente.getFacturas(1, 10);
      setFacturas(response.data);
    } catch (error) {
      console.error('Error cargando facturas:', error);
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  };

  useEffect(() => {
    loadFacturas();
  }, []);

  const onRefresh = () => {
    setIsRefreshing(true);
    loadFacturas();
  };

  const getEstadoColor = (estado: string): string => {
    switch (estado) {
      case 'activa':
        return '#10b981';
      case 'anulada':
        return '#ef4444';
      case 'borrador':
        return '#f59e0b';
      default:
        return '#6b7280';
    }
  };

  const formatCurrency = (amount: number): string => {
    return new Intl.NumberFormat('es-HN', {
      style: 'currency',
      currency: 'HNL',
    }).format(amount);
  };

  const formatDate = (dateString: string): string => {
    return new Date(dateString).toLocaleDateString('es-HN');
  };

  const renderFacturaItem = ({ item }: { item: FacturaExistente }) => (
    <TouchableOpacity
      onPress={() => {
        console.log('Ver detalle de factura:', item.id);
      }}
    >
      <Card style={styles.facturaCard}>
        <Card.Content>
          <View style={styles.facturaHeader}>
            <Text style={styles.facturaNumber}>FAC-{item.numero_factura}</Text>
            <Chip
              mode="outlined"
              textStyle={{ fontSize: 12 }}
              style={{
                backgroundColor: getEstadoColor(item.estado) + '20',
                borderColor: getEstadoColor(item.estado),
              }}
            >
              {item.estado.toUpperCase()}
            </Chip>
          </View>

          <Text style={styles.facturaInfo}>
            Correlativo: {item.numero_correlativo}
          </Text>
          <Text style={styles.facturaInfo}>
            Recibos: {item.cantidad_recibos}
          </Text>

          <View style={styles.facturaFooter}>
            <View>
              <Text style={styles.facturaDate}>
                Emisión: {formatDate(item.fecha_emision)}
              </Text>
              <Text style={styles.facturaDate}>
                Estático: {item.rango_estatico}
              </Text>
            </View>
            <Text style={styles.facturaAmount}>
              {formatCurrency(item.total_factura)}
            </Text>
          </View>
        </Card.Content>
      </Card>
    </TouchableOpacity>
  );

  const renderEmpty = () => {
    if (isLoading) return null;
    
    return (
      <View style={styles.emptyContainer}>
        <Text style={styles.emptyText}>No se encontraron facturas</Text>
        <Text style={styles.emptySubtext}>
          {searchQuery ? 'Intenta con otros términos de búsqueda' : 'Crea tu primera factura'}
        </Text>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <CustomNavbar title="Facturas" />
      
      <Searchbar
        placeholder="Buscar facturas..."
        onChangeText={setSearchQuery}
        value={searchQuery}
        style={styles.searchBar}
      />

      <FlatList
        data={facturas}
        renderItem={renderFacturaItem}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContainer}
        refreshControl={
          <RefreshControl refreshing={isRefreshing} onRefresh={onRefresh} />
        }
        ListEmptyComponent={renderEmpty}
      />

      {/* Navegación inferior */}
      <View style={styles.bottomNavigation}>
        <TouchableOpacity style={styles.navButtonContainer} onPress={navigateToDashboard}>
          <Icon source="home-outline" size={24} color="#6B7280" />
          <Text style={styles.navButtonText}>Inicio</Text>
        </TouchableOpacity>
        
        <TouchableOpacity style={styles.navButtonContainer} onPress={() => console.log('Ya estás en Facturas')}>
          <Icon source="file-document" size={24} color="#5D87FF" />
          <Text style={[styles.navButtonText, styles.navButtonActive]}>Facturas</Text>
        </TouchableOpacity>
        
        <TouchableOpacity style={styles.navButtonContainer} onPress={navigateToProfile}>
          <Icon source="account-outline" size={24} color="#6B7280" />
          <Text style={styles.navButtonText}>Perfil</Text>
        </TouchableOpacity>
      </View>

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
  searchBar: {
    margin: 16,
    elevation: 2,
  },
  listContainer: {
    padding: 16,
    paddingTop: 0,
    paddingBottom: 100, // Espacio para el FAB
  },
  facturaCard: {
    marginBottom: 12,
    elevation: 2,
    borderRadius: 8,
  },
  facturaHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  facturaNumber: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#6366f1',
  },
  facturaInfo: {
    fontSize: 14,
    color: '#6b7280',
    marginBottom: 4,
  },
  clienteName: {
    fontSize: 16,
    fontWeight: '500',
    color: '#333',
    marginBottom: 4,
  },
  clienteEmail: {
    fontSize: 14,
    color: '#666',
    marginBottom: 12,
  },
  facturaFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
  },
  facturaDate: {
    fontSize: 12,
    color: '#666',
    marginBottom: 2,
  },
  facturaAmount: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#10b981',
  },
  loadingFooter: {
    paddingVertical: 20,
    alignItems: 'center',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 60,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: '500',
    color: '#666',
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#999',
    textAlign: 'center',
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
  fab: {
    position: 'absolute',
    margin: 16,
    right: 0,
    bottom: 80,
    backgroundColor: '#5D87FF',
  },
});

export default FacturasScreen;