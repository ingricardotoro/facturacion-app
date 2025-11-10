// Tipos principales para la aplicación de facturación móvil

// Enums
export enum GradoAcademico {
  LICENCIATURA = 'LICENCIATURA',
  MAESTRIA = 'MAESTRIA',
  DOCTORADO = 'DOCTORADO',
  BACHILLERATO = 'BACHILLERATO',
  ESPECIALIDAD = 'ESPECIALIDAD'
}

export enum EstadoFactura {
  PENDIENTE = 'PENDIENTE',
  PAGADA = 'PAGADA',
  CANCELADA = 'CANCELADA',
  VENCIDA = 'VENCIDA'
}

export enum TipoDocumento {
  FACTURA = 'FACTURA',
  RECIBO = 'RECIBO',
  NOTA_CREDITO = 'NOTA_CREDITO'
}

// Interfaces principales
export interface Usuario {
  id: string;
  email: string;
  nombre?: string;
  apellido?: string;
  telefono?: string;
  created_at: string;
  updated_at: string;
}

export interface Factura {
  id: string;
  numero_factura: string;
  cliente_nombre: string;
  cliente_email: string;
  cliente_telefono?: string;
  cliente_direccion?: string;
  fecha_emision: string;
  fecha_vencimiento: string;
  subtotal: number;
  iva: number;
  total: number;
  estado: EstadoFactura;
  notas?: string;
  usuario_id: string;
  created_at: string;
  updated_at: string;
  // Relaciones
  items?: ItemFactura[];
  recibos?: Recibo[];
}

export interface ItemFactura {
  id: string;
  factura_id: string;
  descripcion: string;
  cantidad: number;
  precio_unitario: number;
  subtotal: number;
  created_at: string;
  updated_at: string;
}

export interface Recibo {
  id: string;
  numero_recibo: string;
  factura_id: string;
  fecha_pago: string;
  monto: number;
  metodo_pago: string;
  referencia?: string;
  notas?: string;
  usuario_id: string;
  created_at: string;
  updated_at: string;
  // Relaciones
  factura?: Factura;
}

// Tipos para formularios
export interface FormularioFactura {
  cliente_nombre: string;
  cliente_email: string;
  cliente_telefono?: string;
  cliente_direccion?: string;
  fecha_vencimiento: string;
  notas?: string;
  items: FormularioItemFactura[];
}

export interface FormularioItemFactura {
  descripcion: string;
  cantidad: number;
  precio_unitario: number;
}

export interface FormularioRecibo {
  monto: number;
  metodo_pago: string;
  referencia?: string;
  notas?: string;
  fecha_pago?: string;
}

// Tipos para la API
export interface ApiResponse<T> {
  data?: T;
  error?: string;
  message?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  pageSize: number;
  hasMore: boolean;
}

// Tipos para navegación (React Navigation)
export type RootStackParamList = {
  Login: undefined;
  Register: undefined;
  MainTabs: undefined;
  CrearFactura: undefined;
  DetalleFactura: { facturaId: string };
  EditarFactura: { facturaId: string };
  CrearRecibo: { facturaId: string };
  ReporteFacturas: undefined;
};

export type MainTabParamList = {
  Dashboard: undefined;
  Facturas: undefined;
  Recibos: undefined;
  Profile: undefined;
};

// Props para componentes
export interface FacturaCardProps {
  factura: Factura;
  onPress: () => void;
  onEdit?: () => void;
  onDelete?: () => void;
}

export interface ReciboCardProps {
  recibo: Recibo;
  onPress: () => void;
  onEdit?: () => void;
  onDelete?: () => void;
}

// Tipos para configuración
export interface AppConfig {
  supabaseUrl: string;
  supabaseAnonKey: string;
  appName: string;
  version: string;
}

// Tipos para filtros y búsquedas
export interface FiltrosFactura {
  estado?: EstadoFactura;
  fechaDesde?: string;
  fechaHasta?: string;
  cliente?: string;
  montoMin?: number;
  montoMax?: number;
}

export interface FiltrosRecibo {
  fechaDesde?: string;
  fechaHasta?: string;
  metodoPago?: string;
  montoMin?: number;
  montoMax?: number;
}

// Tipos para estadísticas/dashboard
export interface EstadisticasDashboard {
  totalFacturas: number;
  totalRecibos: number;
  montoTotalFacturado: number;
  montoTotalRecaudado: number;
  facturasPendientes: number;
  facturasPagadas: number;
  facturaVencidas: number;
  promedioFacturacion: number;
}

export interface ResumenMensual {
  mes: string;
  año: number;
  totalFacturado: number;
  totalRecaudado: number;
  numeroFacturas: number;
  numeroRecibos: number;
}

// Tipos para autenticación
export interface AuthUser {
  id: string;
  email: string;
  nombre?: string;
  apellido?: string;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterData {
  email: string;
  password: string;
  nombre?: string;
  apellido?: string;
  telefono?: string;
}

// Tipos para cache y almacenamiento local
export interface CacheItem<T> {
  data: T;
  timestamp: number;
  expiry: number;
}

export interface StorageKeys {
  AUTH_TOKEN: 'auth_token';
  USER_DATA: 'user_data';
  SETTINGS: 'app_settings';
  CACHE_FACTURAS: 'cache_facturas';
  CACHE_RECIBOS: 'cache_recibos';
}

// Tipos para configuración de la aplicación móvil
export interface MobileConfig {
  theme: 'light' | 'dark' | 'auto';
  notifications: boolean;
  autoSync: boolean;
  offlineMode: boolean;
  biometricAuth: boolean;
  language: 'es' | 'en';
}

// Tipos para manejo de errores
export interface ErrorResponse {
  code: string;
  message: string;
  details?: any;
  timestamp: string;
}

export type LoadingState = 'idle' | 'loading' | 'success' | 'error';

export interface AsyncState<T> {
  data: T | null;
  loading: LoadingState;
  error: string | null;
}

// Tipos para validación de formularios
export interface ValidationError {
  field: string;
  message: string;
}

export interface FormState<T> {
  values: T;
  errors: ValidationError[];
  isValid: boolean;
  isDirty: boolean;
}