import { supabase } from './supabase';

// Tipos adaptados para la estructura existente de la base de datos
export interface FacturaExistente {
  id: string;
  numero_factura: number;
  rango_estatico: string;
  numero_correlativo: number;
  fecha_emision: string;
  total_factura: number;
  cantidad_recibos: number;
  estado: 'activa' | 'anulada' | 'borrador';
  observaciones?: string;
  created_at: string;
  updated_at: string;
  recibos?: ReciboExistente[];
}

export interface ReciboExistente {
  id: string;
  factura_id: string;
  nombre_estudiante: string;
  grado: string;
  seccion: string;
  fecha_pago: string;
  monto_pagado: number;
  numero_talonario: string;
  concepto: string;
  created_at: string;
}

export interface EstadisticasExistentes {
  totalFacturas: number;
  montoTotal: number;
  facturasActivas: number;
  facturasAnuladas: number;
  totalRecibos: number;
  promedio: number;
}

class FacturasServiceExistente {
  /**
   * Obtener estadísticas usando la estructura existente de la BD
   */
  async getEstadisticas(): Promise<EstadisticasExistentes> {
    try {
      // Usar la vista que ya existe en tu base de datos
      const { data: estadisticas, error: statsError } = await supabase
        .from('facturas_estadisticas')
        .select('*')
        .single();

      if (statsError) {
        console.log('No se pudo usar la vista, consultando directamente...');
        
        // Fallback: consulta directa a la tabla facturas
        const { data: facturas, error } = await supabase
          .from('facturas')
          .select('estado, total_factura, cantidad_recibos');

        if (error) throw error;

        const totalFacturas = facturas?.length || 0;
        const montoTotal = facturas?.reduce((sum, f) => sum + (f.total_factura || 0), 0) || 0;
        const facturasActivas = facturas?.filter(f => f.estado === 'activa').length || 0;
        const facturasAnuladas = facturas?.filter(f => f.estado === 'anulada').length || 0;
        const totalRecibos = facturas?.reduce((sum, f) => sum + (f.cantidad_recibos || 0), 0) || 0;

        return {
          totalFacturas,
          montoTotal,
          facturasActivas,
          facturasAnuladas,
          totalRecibos,
          promedio: totalFacturas > 0 ? montoTotal / totalFacturas : 0,
        };
      }

      // Si la vista funciona, usar esos datos
      return {
        totalFacturas: estadisticas?.total_facturas || 0,
        montoTotal: estadisticas?.total_recaudado || 0,
        facturasActivas: estadisticas?.facturas_activas || 0,
        facturasAnuladas: estadisticas?.facturas_anuladas || 0,
        totalRecibos: 0, // No disponible en la vista
        promedio: estadisticas?.promedio_por_factura || 0,
      };
    } catch (error) {
      console.error('Error obteniendo estadísticas:', error);
      return {
        totalFacturas: 0,
        montoTotal: 0,
        facturasActivas: 0,
        facturasAnuladas: 0,
        totalRecibos: 0,
        promedio: 0,
      };
    }
  }

  /**
   * Obtener facturas usando la estructura existente
   */
  async getFacturas(page: number = 1, pageSize: number = 10) {
    try {
      const from = (page - 1) * pageSize;
      const to = from + pageSize - 1;

      const { data, error, count } = await supabase
        .from('facturas')
        .select(`
          *,
          recibos(*)
        `, { count: 'exact' })
        .order('created_at', { ascending: false })
        .range(from, to);

      if (error) throw error;

      return {
        data: data || [],
        total: count || 0,
        page,
        pageSize,
        hasMore: (count || 0) > page * pageSize,
      };
    } catch (error) {
      console.error('Error obteniendo facturas:', error);
      return {
        data: [],
        total: 0,
        page,
        pageSize,
        hasMore: false,
      };
    }
  }

  /**
   * Obtener una factura por ID
   */
  async getFacturaById(id: string) {
    try {
      const { data, error } = await supabase
        .from('facturas')
        .select(`
          *,
          recibos(*)
        `)
        .eq('id', id)
        .single();

      if (error) {
        return { error: error.message };
      }

      return { data };
    } catch (error) {
      return { error: 'Error obteniendo la factura' };
    }
  }

  /**
   * Verificar si existe la tabla y las columnas necesarias
   */
  async verificarEstructuraDB() {
    try {
      // Probar consulta simple a la tabla facturas
      const { data, error } = await supabase
        .from('facturas')
        .select('id, numero_factura, total_factura, estado')
        .limit(1);

      if (error) {
        console.error('Error verificando estructura:', error);
        return { 
          existe: false, 
          error: error.message,
          solucion: 'Ejecuta el archivo facturas-supabase.sql en el SQL Editor de Supabase'
        };
      }

      return { 
        existe: true, 
        columnas: ['id', 'numero_factura', 'total_factura', 'estado'],
        registros: data?.length || 0
      };
    } catch (error) {
      return { 
        existe: false, 
        error: 'Error de conexión',
        solucion: 'Verifica tu conexión a Supabase'
      };
    }
  }
}

export const facturasServiceExistente = new FacturasServiceExistente();