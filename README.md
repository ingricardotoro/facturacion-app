# 📱 Sistema de Facturación - App Móvil

Una aplicación móvil moderna desarrollada con React Native y Expo para la gestión de facturación en instituciones educativas.

## � Características

- **📊 Dashboard Interactivo**: Visualización de estadísticas en tiempo real
- **📄 Gestión de Facturas**: Crear, visualizar y gestionar facturas
- **👤 Perfil de Usuario**: Gestión de cuenta y configuración
- **🔐 Autenticación Segura**: Login con Supabase
- **📱 Diseño Responsivo**: Interfaz moderna con Material Design
- **🎨 Tema Personalizado**: Colores institucionales (#5D87FF)
- **📊 Base de Datos**: Integración con Supabase para datos en tiempo real

## 🛠️ Tecnologías Utilizadas

- **React Native** - Framework principal
- **Expo** - Desarrollo y despliegue
- **TypeScript** - Tipado estático
- **React Native Paper** - Componentes UI
- **Supabase** - Backend y base de datos
- **Expo Router** - Navegación
- **React Hooks** - Gestión de estado

## 📦 Instalación

1. **Clonar el repositorio**
   ```bash
   git clone https://github.com/ingricardotoro/facturacion-app.git
   cd facturacion-app
   ```

2. **Instalar dependencias**
   ```bash
   npm install
   ```

3. **Configurar variables de entorno**
   
   Crear un archivo `.env` en la raíz del proyecto:
   ```env
   EXPO_PUBLIC_SUPABASE_URL=tu_supabase_url
   EXPO_PUBLIC_SUPABASE_ANON_KEY=tu_supabase_anon_key
   EXPO_PUBLIC_APP_NAME=FacturApp
   EXPO_PUBLIC_APP_VERSION=1.0.0
   ```

4. **Ejecutar la aplicación**
   ```bash
   npm start
   ```In the output, you'll find options to open the app in a

- [development build](https://docs.expo.dev/develop/development-builds/introduction/)
- [Android emulator](https://docs.expo.dev/workflow/android-studio-emulator/)
- [iOS simulator](https://docs.expo.dev/workflow/ios-simulator/)
- [Expo Go](https://expo.dev/go), a limited sandbox for trying out app development with Expo

You can start developing by editing the files inside the **app** directory. This project uses [file-based routing](https://docs.expo.dev/router/introduction).

## Get a fresh project

When you're ready, run:

```bash
npm run reset-project
```

This command will move the starter code to the **app-example** directory and create a blank **app** directory where you can start developing.

## Learn more

To learn more about developing your project with Expo, look at the following resources:

- [Expo documentation](https://docs.expo.dev/): Learn fundamentals, or go into advanced topics with our [guides](https://docs.expo.dev/guides).
- [Learn Expo tutorial](https://docs.expo.dev/tutorial/introduction/): Follow a step-by-step tutorial where you'll create a project that runs on Android, iOS, and the web.

## Join the community

Join our community of developers creating universal apps.

- [Expo on GitHub](https://github.com/expo/expo): View our open source platform and contribute.
- [Discord community](https://chat.expo.dev): Chat with Expo users and ask questions.
