import React from 'react';
import { View, StyleSheet, ScrollView } from 'react-native';
import { Text, Card, Title, Paragraph, Button } from 'react-native-paper';
import { getSupabaseConfig } from '../services/supabase';

export const ConfigurationScreen: React.FC = () => {
  const config = getSupabaseConfig();

  return (
    <ScrollView style={styles.container}>
      <View style={styles.content}>
        <Title style={styles.title}>🔧 Configuración de Supabase</Title>
        
        <Card style={styles.card}>
          <Card.Content>
            <Title>Estado de la Configuración</Title>
            <Paragraph style={config.isConfigured ? styles.success : styles.warning}>
              {config.isConfigured ? '✅ Configurado correctamente' : '⚠️ Requiere configuración'}
            </Paragraph>
          </Card.Content>
        </Card>

        {!config.isConfigured && (
          <Card style={styles.card}>
            <Card.Content>
              <Title>Pasos para configurar Supabase:</Title>
              <Paragraph style={styles.step}>
                1. Crea un proyecto en https://app.supabase.com
              </Paragraph>
              <Paragraph style={styles.step}>
                2. Ve a Settings → API
              </Paragraph>
              <Paragraph style={styles.step}>
                3. Copia la URL del proyecto y la clave anónima
              </Paragraph>
              <Paragraph style={styles.step}>
                4. Actualiza el archivo .env con estos valores:
              </Paragraph>
              
              <View style={styles.envExample}>
                <Text style={styles.envText}>
                  EXPO_PUBLIC_SUPABASE_URL=https://tu-proyecto.supabase.co{'\n'}
                  EXPO_PUBLIC_SUPABASE_ANON_KEY=tu-anon-key-aqui
                </Text>
              </View>
              
              <Paragraph style={styles.step}>
                5. Ejecuta el script SQL en tu base de datos (documentacion/facturas-supabase.sql)
              </Paragraph>
              <Paragraph style={styles.step}>
                6. Reinicia la aplicación con: npx expo start --clear
              </Paragraph>
            </Card.Content>
          </Card>
        )}

        <Card style={styles.card}>
          <Card.Content>
            <Title>Información Técnica</Title>
            <Paragraph>URL: {config.isConfigured ? config.url : 'No configurada'}</Paragraph>
            <Paragraph>Clave: {config.isConfigured ? '***configurada***' : 'No configurada'}</Paragraph>
          </Card.Content>
        </Card>

        <Card style={styles.card}>
          <Card.Content>
            <Title>Esquema de Base de Datos</Title>
            <Paragraph>
              Tu proyecto NextJS ya tiene un esquema de Supabase funcionando. 
              Puedes usar la misma base de datos para esta aplicación móvil.
            </Paragraph>
            <Paragraph style={styles.note}>
              💡 Tip: Revisa el archivo documentacion/facturas-supabase.sql 
              en tu workspace para el esquema completo.
            </Paragraph>
          </Card.Content>
        </Card>

        <Button
          mode="contained"
          onPress={() => {
            // En una app real, esto podría recargar o verificar la configuración
            console.log('Verificando configuración...');
          }}
          style={styles.button}
        >
          Verificar Configuración
        </Button>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  content: {
    padding: 16,
  },
  title: {
    textAlign: 'center',
    marginBottom: 24,
  },
  card: {
    marginBottom: 16,
  },
  step: {
    marginBottom: 8,
    lineHeight: 20,
  },
  envExample: {
    backgroundColor: '#f0f0f0',
    padding: 12,
    borderRadius: 4,
    marginVertical: 8,
  },
  envText: {
    fontFamily: 'monospace',
    fontSize: 12,
    color: '#333',
  },
  note: {
    fontStyle: 'italic',
    color: '#666',
    marginTop: 8,
  },
  button: {
    marginTop: 16,
  },
  success: {
    color: '#4caf50',
    fontWeight: 'bold',
  },
  warning: {
    color: '#ff9800',
    fontWeight: 'bold',
  },
});