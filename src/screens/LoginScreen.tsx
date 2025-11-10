import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import {
  TextInput,
  Button,
  Card,
  Title,
  Paragraph,
  ActivityIndicator,
} from 'react-native-paper';
import { useAuth } from '../contexts/AuthContext';
import { LoginCredentials, RegisterData } from '../types/facturas';

const LoginScreen = () => {
  const { signIn, signUp, resetPassword, isLoading } = useAuth();
  const [mode, setMode] = useState<'login' | 'register' | 'reset'>('login');
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    confirmPassword: '',
    nombre: '',
    apellido: '',
    telefono: '',
  });

  const handleSignIn = async () => {
    if (!formData.email || !formData.password) {
      Alert.alert('Error', 'Por favor completa todos los campos');
      return;
    }

    const credentials: LoginCredentials = {
      email: formData.email.trim(),
      password: formData.password,
    };

    const { error } = await signIn(credentials);
    if (error) {
      Alert.alert('Error', error);
    }
  };

  const handleSignUp = async () => {
    if (!formData.email || !formData.password || !formData.confirmPassword) {
      Alert.alert('Error', 'Por favor completa todos los campos obligatorios');
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      Alert.alert('Error', 'Las contraseñas no coinciden');
      return;
    }

    if (formData.password.length < 6) {
      Alert.alert('Error', 'La contraseña debe tener al menos 6 caracteres');
      return;
    }

    const registerData: RegisterData = {
      email: formData.email.trim(),
      password: formData.password,
      nombre: formData.nombre.trim() || undefined,
      apellido: formData.apellido.trim() || undefined,
      telefono: formData.telefono.trim() || undefined,
    };

    const { error } = await signUp(registerData);
    if (error) {
      Alert.alert('Error', error);
    } else {
      Alert.alert(
        'Registro exitoso',
        'Revisa tu email para confirmar tu cuenta',
        [{ text: 'OK', onPress: () => setMode('login') }]
      );
    }
  };

  const handleResetPassword = async () => {
    if (!formData.email) {
      Alert.alert('Error', 'Por favor ingresa tu email');
      return;
    }

    const { error } = await resetPassword(formData.email.trim());
    if (error) {
      Alert.alert('Error', error);
    } else {
      Alert.alert(
        'Email enviado',
        'Revisa tu email para restablecer tu contraseña',
        [{ text: 'OK', onPress: () => setMode('login') }]
      );
    }
  };

  const updateFormData = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const resetForm = () => {
    setFormData({
      email: '',
      password: '',
      confirmPassword: '',
      nombre: '',
      apellido: '',
      telefono: '',
    });
  };

  const switchMode = (newMode: 'login' | 'register' | 'reset') => {
    setMode(newMode);
    resetForm();
  };

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#6366f1" />
        <Text style={styles.loadingText}>Cargando...</Text>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView
        contentContainerStyle={styles.scrollContainer}
        keyboardShouldPersistTaps="handled"
      >
        <Card style={styles.card}>
          <Card.Content>
            <Title style={styles.title}>
              {mode === 'login' && 'Iniciar Sesión'}
              {mode === 'register' && 'Crear Cuenta'}
              {mode === 'reset' && 'Recuperar Contraseña'}
            </Title>
            
            <Paragraph style={styles.subtitle}>
              {mode === 'login' && 'Accede a tu sistema de facturación'}
              {mode === 'register' && 'Crea tu cuenta para comenzar'}
              {mode === 'reset' && 'Ingresa tu email para recuperar tu contraseña'}
            </Paragraph>

            <TextInput
              label="Email"
              value={formData.email}
              onChangeText={(value) => updateFormData('email', value)}
              keyboardType="email-address"
              autoCapitalize="none"
              style={styles.input}
              mode="outlined"
            />

            {mode !== 'reset' && (
              <TextInput
                label="Contraseña"
                value={formData.password}
                onChangeText={(value) => updateFormData('password', value)}
                secureTextEntry
                style={styles.input}
                mode="outlined"
              />
            )}

            {mode === 'register' && (
              <>
                <TextInput
                  label="Confirmar Contraseña"
                  value={formData.confirmPassword}
                  onChangeText={(value) => updateFormData('confirmPassword', value)}
                  secureTextEntry
                  style={styles.input}
                  mode="outlined"
                />

                <TextInput
                  label="Nombre (opcional)"
                  value={formData.nombre}
                  onChangeText={(value) => updateFormData('nombre', value)}
                  style={styles.input}
                  mode="outlined"
                />

                <TextInput
                  label="Apellido (opcional)"
                  value={formData.apellido}
                  onChangeText={(value) => updateFormData('apellido', value)}
                  style={styles.input}
                  mode="outlined"
                />

                <TextInput
                  label="Teléfono (opcional)"
                  value={formData.telefono}
                  onChangeText={(value) => updateFormData('telefono', value)}
                  keyboardType="phone-pad"
                  style={styles.input}
                  mode="outlined"
                />
              </>
            )}

            <Button
              mode="contained"
              onPress={
                mode === 'login'
                  ? handleSignIn
                  : mode === 'register'
                  ? handleSignUp
                  : handleResetPassword
              }
              style={styles.primaryButton}
              disabled={isLoading}
            >
              {mode === 'login' && 'Iniciar Sesión'}
              {mode === 'register' && 'Crear Cuenta'}
              {mode === 'reset' && 'Enviar Email'}
            </Button>

            <View style={styles.switchContainer}>
              {mode === 'login' && (
                <>
                  <Button
                    mode="text"
                    onPress={() => switchMode('register')}
                    style={styles.switchButton}
                  >
                    ¿No tienes cuenta? Regístrate
                  </Button>
                  <Button
                    mode="text"
                    onPress={() => switchMode('reset')}
                    style={styles.switchButton}
                  >
                    ¿Olvidaste tu contraseña?
                  </Button>
                </>
              )}

              {mode === 'register' && (
                <Button
                  mode="text"
                  onPress={() => switchMode('login')}
                  style={styles.switchButton}
                >
                  ¿Ya tienes cuenta? Inicia sesión
                </Button>
              )}

              {mode === 'reset' && (
                <Button
                  mode="text"
                  onPress={() => switchMode('login')}
                  style={styles.switchButton}
                >
                  Volver al inicio de sesión
                </Button>
              )}
            </View>
          </Card.Content>
        </Card>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  scrollContainer: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: 16,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f5f5f5',
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: '#6366f1',
  },
  card: {
    elevation: 4,
    borderRadius: 12,
  },
  title: {
    textAlign: 'center',
    marginBottom: 8,
    color: '#6366f1',
    fontSize: 24,
    fontWeight: 'bold',
  },
  subtitle: {
    textAlign: 'center',
    marginBottom: 24,
    color: '#666',
  },
  input: {
    marginBottom: 16,
  },
  primaryButton: {
    marginTop: 16,
    marginBottom: 24,
    backgroundColor: '#6366f1',
  },
  switchContainer: {
    alignItems: 'center',
  },
  switchButton: {
    marginVertical: 4,
  },
});

export default LoginScreen;