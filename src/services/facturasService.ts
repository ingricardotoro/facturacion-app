import { supabase } from './supabase';
import { 
  Factura, 
  ItemFactura, 
  FormularioFactura, 
  EstadoFactura, 
  FiltrosFactura,
  PaginatedResponse,
  ApiResponse 
} from '../types/facturas';

class FacturasService {
  /**
   * Obtener facturas con paginación y filtros
   */
  async getFacturas(
    page: number = 1,
    pageSize: number = 10,
    filtros?: FiltrosFactura
  ): Promise<PaginatedResponse<Factura>> {
    try {
      let query = supabase
        .from('facturas')
        .select(`
          *,
          items:items_factura(*),
          recibos(*)
        `)
        .order('created_at', { ascending: false });

      // Aplicar filtros
      if (filtros) {
        if (filtros.estado) {
          query = query.eq('estado', filtros.estado);
        }
        if (filtros.cliente) {
          query = query.ilike('cliente_nombre', `%${filtros.cliente}%`);
        }
        if (filtros.fechaDesde) {
          query = query.gte('fecha_emision', filtros.fechaDesde);
        }
        if (filtros.fechaHasta) {
          query = query.lte('fecha_emision', filtros.fechaHasta);
        }
        if (filtros.montoMin) {
          query = query.gte('total', filtros.montoMin);
        }
        if (filtros.montoMax) {
          query = query.lte('total', filtros.montoMax);
        }
      }

      // Aplicar paginación
      const from = (page - 1) * pageSize;
      const to = from + pageSize - 1;

      const { data, error, count } = await query
        .range(from, to);

      if (error) {
        throw new Error(error.message);
      }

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
  async getFacturaById(id: string): Promise<ApiResponse<Factura>> {
    try {
      const { data, error } = await supabase
        .from('facturas')
        .select(`
          *,
          items:items_factura(*),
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
   * Crear una nueva factura
   */
  async createFactura(formulario: FormularioFactura): Promise<ApiResponse<Factura>> {
    try {
      // Calcular totales
      const subtotal = formulario.items.reduce(
        (sum, item) => sum + (item.cantidad * item.precio_unitario),
        0
      );
      const iva = subtotal * 0.16; // 16% IVA
      const total = subtotal + iva;

      // Generar número de factura
      const numeroFactura = await this.generateFacturaNumber();

      // Crear factura
      const facturaData = {
        numero_factura: numeroFactura,
        cliente_nombre: formulario.cliente_nombre,
        cliente_email: formulario.cliente_email,
        cliente_telefono: formulario.cliente_telefono,
        cliente_direccion: formulario.cliente_direccion,
        fecha_emision: new Date().toISOString().split('T')[0],
        fecha_vencimiento: formulario.fecha_vencimiento,
        subtotal,
        iva,
        total,
        estado: EstadoFactura.PENDIENTE,
        notas: formulario.notas,
      };

      const { data: factura, error: facturaError } = await supabase
        .from('facturas')
        .insert(facturaData)
        .select()
        .single();

      if (facturaError) {
        return { error: facturaError.message };
      }

      // Crear items de la factura
      const itemsData = formulario.items.map(item => ({
        factura_id: factura.id,
        descripcion: item.descripcion,
        cantidad: item.cantidad,
        precio_unitario: item.precio_unitario,
        subtotal: item.cantidad * item.precio_unitario,
      }));

      const { error: itemsError } = await supabase
        .from('items_factura')
        .insert(itemsData);

      if (itemsError) {
        // Rollback: eliminar la factura si falla la inserción de items
        await supabase.from('facturas').delete().eq('id', factura.id);
        return { error: 'Error creando los items de la factura' };
      }

      // Obtener la factura completa con sus items
      return this.getFacturaById(factura.id);
    } catch (error) {
      return { error: 'Error creando la factura' };
    }
  }

  /**
   * Actualizar una factura
   */
  async updateFactura(id: string, updates: Partial<Factura>): Promise<ApiResponse<Factura>> {
    try {
      const { data, error } = await supabase
        .from('facturas')
        .update(updates)
        .eq('id', id)
        .select()
        .single();

      if (error) {
        return { error: error.message };
      }

      return { data };
    } catch (error) {
      return { error: 'Error actualizando la factura' };
    }
  }

  /**
   * Cambiar estado de una factura
   */
  async updateFacturaStatus(id: string, estado: EstadoFactura): Promise<ApiResponse<Factura>> {
    return this.updateFactura(id, { estado });
  }

  /**
   * Eliminar una factura
   */
  async deleteFactura(id: string): Promise<ApiResponse<void>> {
    try {
      // Primero eliminar los items
      await supabase.from('items_factura').delete().eq('factura_id', id);
      
      // Luego eliminar la factura
      const { error } = await supabase
        .from('facturas')
        .delete()
        .eq('id', id);

      if (error) {
        return { error: error.message };
      }

      return { data: undefined };
    } catch (error) {
      return { error: 'Error eliminando la factura' };
    }
  }

  /**
   * Buscar facturas por texto
   */
  async searchFacturas(searchText: string): Promise<ApiResponse<Factura[]>> {
    try {
      const { data, error } = await supabase
        .from('facturas')
        .select(`
          *,
          items:items_factura(*),
          recibos(*)
        `)
        .or(`cliente_nombre.ilike.%${searchText}%,cliente_email.ilike.%${searchText}%,numero_factura.ilike.%${searchText}%`)
        .order('created_at', { ascending: false });

      if (error) {
        return { error: error.message };
      }

      return { data: data || [] };
    } catch (error) {
      return { error: 'Error buscando facturas' };
    }
  }

  /**
   * Obtener estadísticas básicas
   */
  async getEstadisticas() {
    try {
      const { data: facturas, error } = await supabase
        .from('facturas')
        .select('estado, total, created_at');

      if (error) throw error;

      const totalFacturas = facturas?.length || 0;
      const montoTotal = facturas?.reduce((sum, f) => sum + f.total, 0) || 0;
      const pendientes = facturas?.filter(f => f.estado === EstadoFactura.PENDIENTE).length || 0;
      const pagadas = facturas?.filter(f => f.estado === EstadoFactura.PAGADA).length || 0;
      const vencidas = facturas?.filter(f => f.estado === EstadoFactura.VENCIDA).length || 0;

      return {
        totalFacturas,
        montoTotal,
        pendientes,
        pagadas,
        vencidas,
        promedio: totalFacturas > 0 ? montoTotal / totalFacturas : 0,
      };
    } catch (error) {
      console.error('Error obteniendo estadísticas:', error);
      return {
        totalFacturas: 0,
        montoTotal: 0,
        pendientes: 0,
        pagadas: 0,
        vencidas: 0,
        promedio: 0,
      };
    }
  }

  /**
   * Generar número de factura secuencial
   */
  private async generateFacturaNumber(): Promise<string> {
    try {
      const { data, error } = await supabase
        .from('facturas')
        .select('numero_factura')
        .order('created_at', { ascending: false })
        .limit(1);

      if (error) throw error;

      if (data && data.length > 0) {
        const lastNumber = parseInt(data[0].numero_factura.replace('FAC-', ''));
        return `FAC-${String(lastNumber + 1).padStart(6, '0')}`;
      } else {
        return 'FAC-000001';
      }
    } catch (error) {
      // Fallback: usar timestamp
      return `FAC-${Date.now().toString().slice(-6)}`;
    }
  }

  /**
   * Obtener facturas próximas a vencer
   */
  async getFacturasProximasAVencer(days: number = 7): Promise<ApiResponse<Factura[]>> {
    try {
      const futureDate = new Date();
      futureDate.setDate(futureDate.getDate() + days);
      
      const { data, error } = await supabase
        .from('facturas')
        .select(`
          *,
          items:items_factura(*),
          recibos(*)
        `)
        .eq('estado', EstadoFactura.PENDIENTE)
        .lte('fecha_vencimiento', futureDate.toISOString().split('T')[0])
        .order('fecha_vencimiento', { ascending: true });

      if (error) {
        return { error: error.message };
      }

      return { data: data || [] };
    } catch (error) {
      return { error: 'Error obteniendo facturas próximas a vencer' };
    }
  }
}

export const facturasService = new FacturasService();