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
    Button,
    Card,
    Divider,
    Icon,
    TextInput,
} from 'react-native-paper';
import { CustomNavbar } from '../components/CustomNavbar';

interface FormularioFactura {
  numero_factura: string;
  numero_correlativo: string;
  cantidad_recibos: string;
  rango_estatico: string;
  total_factura: string;
  fecha_emision: string;
}

const CrearFacturaScreen = () => {
  const [formData, setFormData] = useState<FormularioFactura>({
    numero_factura: '',
    numero_correlativo: '',
    cantidad_recibos: '1',
    rango_estatico: '',
    total_factura: '',
    fecha_emision: new Date().toISOString().split('T')[0],
  });
  
  const [isLoading, setIsLoading] = useState(false);

  // Navegación
  const navigateBack = () => {
    router.back();
  };

  const navigateToDashboard = () => {
    router.push('/dashboard');
  };

  const navigateToFacturas = () => {
    router.push('/facturas');
  };

  const navigateToProfile = () => {
    router.push('/profile');
  };

  const updateFormData = (field: keyof FormularioFactura, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const validateForm = (): boolean => {
    if (!formData.numero_factura.trim()) {
      Alert.alert('Error', 'El número de factura es obligatorio');
      return false;
    }
    if (!formData.numero_correlativo.trim()) {
      Alert.alert('Error', 'El número correlativo es obligatorio');
      return false;
    }
    if (!formData.total_factura.trim()) {
      Alert.alert('Error', 'El total de la factura es obligatorio');
      return false;
    }
    if (Number.isNaN(Number(formData.total_factura))) {
      Alert.alert('Error', 'El total debe ser un número válido');
      return false;
    }
    if (Number.isNaN(Number(formData.cantidad_recibos))) {
      Alert.alert('Error', 'La cantidad de recibos debe ser un número válido');
      return false;
    }
    return true;
  };

  const handleSubmit = async () => {
    if (!validateForm()) return;

    setIsLoading(true);
    try {
      // Preparar datos para la API
      const nuevaFactura = {
        numero_factura: formData.numero_factura.trim(),
        numero_correlativo: formData.numero_correlativo.trim(),
        cantidad_recibos: Number.parseInt(formData.cantidad_recibos, 10),
        rango_estatico: formData.rango_estatico.trim() || 'CAI-001',
        total_factura: Number.parseFloat(formData.total_factura),
        fecha_emision: formData.fecha_emision,
        estado: 'activa', // Estado por defecto
      };

      // Aquí iría la llamada a la API para crear la factura
      // Por ahora simulamos el proceso
      console.log('Creando factura:', nuevaFactura);
      
      // Simular delay de API
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      Alert.alert(
        'Éxito', 
        'Factura creada correctamente', 
        [
          { 
            text: 'Ver Facturas', 
            onPress: () => router.push('/facturas') 
          },
          { 
            text: 'Crear Otra', 
            onPress: () => {
              setFormData({
                numero_factura: '',
                numero_correlativo: '',
                cantidad_recibos: '1',
                rango_estatico: formData.rango_estatico, // Mantener el último CAI
                total_factura: '',
                fecha_emision: new Date().toISOString().split('T')[0],
              });
            }
          }
        ]
      );
    } catch (error) {
      console.error('Error creando factura:', error);
      Alert.alert('Error', 'No se pudo crear la factura');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <CustomNavbar title="Nueva Factura" />
      
      <ScrollView style={styles.scrollContainer} showsVerticalScrollIndicator={false}>
        <Card style={styles.formCard}>
          <Card.Content>
            <Text style={styles.sectionTitle}>Información de la Factura</Text>
            <Divider style={styles.divider} />

            <TextInput
              label="Número de Factura *"
              value={formData.numero_factura}
              onChangeText={(value) => updateFormData('numero_factura', value)}
              style={styles.input}
              mode="outlined"
              placeholder="Ej: 001-001-0000001"
              activeOutlineColor="#5D87FF"
            />

            <TextInput
              label="Número Correlativo *"
              value={formData.numero_correlativo}
              onChangeText={(value) => updateFormData('numero_correlativo', value)}
              style={styles.input}
              mode="outlined"
              placeholder="Ej: COR-001"
              activeOutlineColor="#5D87FF"
            />

            <TextInput
              label="Rango Estático (CAI)"
              value={formData.rango_estatico}
              onChangeText={(value) => updateFormData('rango_estatico', value)}
              style={styles.input}
              mode="outlined"
              placeholder="Ej: CAI-001"
              activeOutlineColor="#5D87FF"
            />

            <View style={styles.row}>
              <TextInput
                label="Cantidad de Recibos *"
                value={formData.cantidad_recibos}
                onChangeText={(value) => updateFormData('cantidad_recibos', value)}
                style={[styles.input, styles.halfWidth]}
                mode="outlined"
                keyboardType="numeric"
                activeOutlineColor="#5D87FF"
              />

              <TextInput
                label="Total Factura *"
                value={formData.total_factura}
                onChangeText={(value) => updateFormData('total_factura', value)}
                style={[styles.input, styles.halfWidth]}
                mode="outlined"
                keyboardType="numeric"
                placeholder="0.00"
                left={<TextInput.Affix text="L. " />}
                activeOutlineColor="#5D87FF"
              />
            </View>

            <TextInput
              label="Fecha de Emisión *"
              value={formData.fecha_emision}
              onChangeText={(value) => updateFormData('fecha_emision', value)}
              style={styles.input}
              mode="outlined"
              placeholder="YYYY-MM-DD"
              activeOutlineColor="#5D87FF"
            />

            <View style={styles.buttonContainer}>
              <Button
                mode="outlined"
                onPress={navigateBack}
                style={[styles.button, styles.cancelButton]}
                textColor="#6B7280"
              >
                Cancelar
              </Button>

              <Button
                mode="contained"
                onPress={handleSubmit}
                style={[styles.button, styles.submitButton]}
                loading={isLoading}
                disabled={isLoading}
                buttonColor="#5D87FF"
              >
                {isLoading ? 'Creando...' : 'Crear Factura'}
              </Button>
            </View>
          </Card.Content>
        </Card>

        {/* Información adicional */}
        <Card style={styles.infoCard}>
          <Card.Content>
            <View style={styles.infoRow}>
              <Icon source="information" size={20} color="#5D87FF" />
              <Text style={styles.infoText}>
                Los campos marcados con * son obligatorios
              </Text>
            </View>
          </Card.Content>
        </Card>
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
        
        <TouchableOpacity style={styles.navButtonContainer} onPress={navigateToProfile}>
          <Icon source="account-outline" size={24} color="#6B7280" />
          <Text style={styles.navButtonText}>Perfil</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  scrollContainer: {
    flex: 1,
    padding: 16,
  },
  formCard: {
    marginBottom: 16,
    elevation: 2,
    borderRadius: 8,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1f2937',
    marginBottom: 8,
  },
  divider: {
    marginBottom: 20,
  },
  input: {
    marginBottom: 16,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
  },
  halfWidth: {
    flex: 1,
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
    marginTop: 20,
  },
  button: {
    flex: 1,
  },
  cancelButton: {
    borderColor: '#D1D5DB',
  },
  submitButton: {
    backgroundColor: '#5D87FF',
  },
  infoCard: {
    marginBottom: 100,
    elevation: 1,
    borderRadius: 8,
    backgroundColor: '#f0f4ff',
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  infoText: {
    fontSize: 14,
    color: '#4b5563',
    flex: 1,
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
});

export default CrearFacturaScreen;