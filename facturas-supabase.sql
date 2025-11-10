-- =====================================================
-- MÓDULO DE FACTURAS - SIT-31
-- Script SQL para módulo de facturación
-- Ejecutar en Supabase SQL Editor
-- =====================================================

-- =====================================================
-- TABLA DE ESTUDIANTES
-- =====================================================

-- Crear tipo ENUM para grados académicos
CREATE TYPE grado_academico AS ENUM (
    '1°', '2°', '3°', '4°', '5°', '6°',
    '7°', '8°', '9°', '10°', '11°', 'OTRO'
);

-- Crear tipo ENUM para secciones
CREATE TYPE seccion_academica AS ENUM ('A', 'B', 'C', 'OTRO');

-- Crear tipo ENUM para modalidades educativas
CREATE TYPE modalidad_educativa AS ENUM ('primaria', 'secundaria');

-- Tabla para estudiantes (opcional, para normalización)
CREATE TABLE IF NOT EXISTS public.estudiantes (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    nombre_completo TEXT NOT NULL,
    grado grado_academico DEFAULT 'OTRO',
    seccion seccion_academica DEFAULT 'OTRO',
    modalidad modalidad_educativa NOT NULL,
    activo BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
    created_by UUID REFERENCES auth.users(id),
    
    -- Índices para búsquedas frecuentes
    UNIQUE(nombre_completo, grado, seccion)
);

-- Habilitar RLS
ALTER TABLE public.estudiantes ENABLE ROW LEVEL SECURITY;

-- Políticas de acceso para estudiantes
CREATE POLICY "Authenticated users can view estudiantes" 
ON public.estudiantes FOR SELECT 
TO authenticated 
USING (true);

CREATE POLICY "Authenticated users can insert estudiantes" 
ON public.estudiantes FOR INSERT 
TO authenticated 
WITH CHECK (auth.uid() = created_by);

CREATE POLICY "Authenticated users can update estudiantes" 
ON public.estudiantes FOR UPDATE 
TO authenticated 
USING (true);

-- =====================================================
-- TABLA DE FACTURAS
-- =====================================================

-- Crear tipo ENUM para estado de factura
CREATE TYPE estado_factura AS ENUM ('activa', 'anulada', 'borrador');

-- Tabla principal de facturas
CREATE TABLE IF NOT EXISTS public.facturas (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    numero_factura INTEGER NOT NULL UNIQUE,
    rango_estatico TEXT NOT NULL,
    numero_correlativo INTEGER NOT NULL,
    codigo_cai_id UUID NOT NULL REFERENCES public.codigos_cai(id),
    fecha_emision DATE NOT NULL DEFAULT CURRENT_DATE,
    total_factura DECIMAL(10,2) NOT NULL DEFAULT 0.00,
    cantidad_recibos INTEGER NOT NULL DEFAULT 0,
    estado estado_factura NOT NULL DEFAULT 'activa',
    observaciones TEXT,
    motivo_anulacion TEXT,
    fecha_anulacion TIMESTAMP WITH TIME ZONE,
    anulada_por UUID REFERENCES auth.users(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
    created_by UUID REFERENCES auth.users(id) NOT NULL,
    
    -- Constraints
    CONSTRAINT factura_total_positivo CHECK (total_factura >= 0),
    CONSTRAINT factura_recibos_positivo CHECK (cantidad_recibos >= 0),
    CONSTRAINT factura_anulacion_valida CHECK (
        (estado = 'anulada' AND motivo_anulacion IS NOT NULL AND fecha_anulacion IS NOT NULL AND anulada_por IS NOT NULL)
        OR (estado != 'anulada' AND motivo_anulacion IS NULL AND fecha_anulacion IS NULL AND anulada_por IS NULL)
    )
);

-- Índices para optimizar consultas
CREATE INDEX IF NOT EXISTS idx_facturas_numero ON public.facturas(numero_factura);
CREATE INDEX IF NOT EXISTS idx_facturas_fecha ON public.facturas(fecha_emision);
CREATE INDEX IF NOT EXISTS idx_facturas_estado ON public.facturas(estado);
CREATE INDEX IF NOT EXISTS idx_facturas_cai ON public.facturas(codigo_cai_id);
CREATE INDEX IF NOT EXISTS idx_facturas_created_by ON public.facturas(created_by);

-- Habilitar RLS
ALTER TABLE public.facturas ENABLE ROW LEVEL SECURITY;

-- Políticas de acceso para facturas
CREATE POLICY "Authenticated users can view facturas" 
ON public.facturas FOR SELECT 
TO authenticated 
USING (true);

CREATE POLICY "Authenticated users can insert facturas" 
ON public.facturas FOR INSERT 
TO authenticated 
WITH CHECK (auth.uid() = created_by);

CREATE POLICY "Authenticated users can update facturas" 
ON public.facturas FOR UPDATE 
TO authenticated 
USING (true);

CREATE POLICY "Authenticated users can delete facturas" 
ON public.facturas FOR DELETE 
TO authenticated 
USING (created_by = auth.uid());

-- =====================================================
-- TABLA DE RECIBOS
-- =====================================================

-- Tabla de recibos (items de factura)
CREATE TABLE IF NOT EXISTS public.recibos (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    factura_id UUID NOT NULL REFERENCES public.facturas(id) ON DELETE CASCADE,
    estudiante_id UUID REFERENCES public.estudiantes(id),
    nombre_estudiante TEXT NOT NULL,
    grado grado_academico DEFAULT 'OTRO',
    seccion seccion_academica DEFAULT 'OTRO',
    fecha_pago DATE NOT NULL,
    monto_pagado DECIMAL(10,2) NOT NULL,
    numero_talonario TEXT NOT NULL,
    concepto TEXT DEFAULT 'Pago mensualidad',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
    
    -- Constraints
    CONSTRAINT recibo_monto_positivo CHECK (monto_pagado > 0),
    CONSTRAINT recibo_fecha_valida CHECK (fecha_pago <= CURRENT_DATE)
);

-- Índices para optimizar consultas
CREATE INDEX IF NOT EXISTS idx_recibos_factura ON public.recibos(factura_id);
CREATE INDEX IF NOT EXISTS idx_recibos_estudiante ON public.recibos(estudiante_id);
CREATE INDEX IF NOT EXISTS idx_recibos_fecha ON public.recibos(fecha_pago);
CREATE INDEX IF NOT EXISTS idx_recibos_grado ON public.recibos(grado);
CREATE INDEX IF NOT EXISTS idx_recibos_nombre ON public.recibos(nombre_estudiante);

-- Habilitar RLS
ALTER TABLE public.recibos ENABLE ROW LEVEL SECURITY;

-- Políticas de acceso para recibos
CREATE POLICY "Authenticated users can view recibos" 
ON public.recibos FOR SELECT 
TO authenticated 
USING (true);

CREATE POLICY "Authenticated users can insert recibos" 
ON public.recibos FOR INSERT 
TO authenticated 
WITH CHECK (true);

CREATE POLICY "Authenticated users can update recibos" 
ON public.recibos FOR UPDATE 
TO authenticated 
USING (true);

CREATE POLICY "Authenticated users can delete recibos" 
ON public.recibos FOR DELETE 
TO authenticated 
USING (true);

-- =====================================================
-- FUNCIONES Y TRIGGERS
-- =====================================================

-- Función para actualizar el total de la factura
CREATE OR REPLACE FUNCTION update_factura_total()
RETURNS TRIGGER AS $$
BEGIN
    -- Actualizar total y cantidad de recibos de la factura
    UPDATE public.facturas 
    SET 
        total_factura = (
            SELECT COALESCE(SUM(monto_pagado), 0) 
            FROM public.recibos 
            WHERE factura_id = COALESCE(NEW.factura_id, OLD.factura_id)
        ),
        cantidad_recibos = (
            SELECT COUNT(*) 
            FROM public.recibos 
            WHERE factura_id = COALESCE(NEW.factura_id, OLD.factura_id)
        ),
        updated_at = NOW()
    WHERE id = COALESCE(NEW.factura_id, OLD.factura_id);
    
    RETURN COALESCE(NEW, OLD);
END;
$$ LANGUAGE plpgsql;

-- Triggers para mantener sincronizados los totales
CREATE TRIGGER trigger_update_factura_total_insert
    AFTER INSERT ON public.recibos
    FOR EACH ROW
    EXECUTE FUNCTION update_factura_total();

CREATE TRIGGER trigger_update_factura_total_update
    AFTER UPDATE ON public.recibos
    FOR EACH ROW
    EXECUTE FUNCTION update_factura_total();

CREATE TRIGGER trigger_update_factura_total_delete
    AFTER DELETE ON public.recibos
    FOR EACH ROW
    EXECUTE FUNCTION update_factura_total();

-- Función para generar el siguiente número de factura
-- NUEVA LÓGICA: Toma el correlativo más alto + 1 (sin restricciones de rango CAI)
CREATE OR REPLACE FUNCTION generar_numero_factura(cai_id UUID)
RETURNS TEXT AS $$
DECLARE
    cai_record RECORD;
    siguiente_correlativo INTEGER;
    numero_completo TEXT;
BEGIN
    -- Obtener información del CAI (solo necesitamos el rango estático)
    SELECT rango_estatico_inicial
    INTO cai_record
    FROM public.codigos_cai 
    WHERE id = cai_id AND activo = true;
    
    IF NOT FOUND THEN
        RAISE EXCEPTION 'Código CAI no encontrado o inactivo';
    END IF;
    
    -- Obtener el siguiente número correlativo basado en el máximo global + 1
    -- Ya no se limita por CAI específico, usa todas las facturas
    SELECT COALESCE(MAX(numero_correlativo), 0) + 1
    INTO siguiente_correlativo
    FROM public.facturas;
    
    -- Crear el número completo con formato (8 dígitos con padding)
    numero_completo := cai_record.rango_estatico_inicial || '-' || LPAD(siguiente_correlativo::TEXT, 8, '0');
    
    RETURN numero_completo;
END;
$$ LANGUAGE plpgsql;

-- =====================================================
-- VISTAS PARA ESTADÍSTICAS
-- =====================================================

-- Vista para estadísticas generales de facturas
CREATE OR REPLACE VIEW facturas_estadisticas AS
SELECT 
    COUNT(*) as total_facturas,
    COUNT(*) FILTER (WHERE estado = 'activa') as facturas_activas,
    COUNT(*) FILTER (WHERE estado = 'anulada') as facturas_anuladas,
    COALESCE(SUM(total_factura) FILTER (WHERE estado = 'activa'), 0) as total_recaudado,
    COALESCE(SUM(total_factura) FILTER (WHERE estado = 'activa' AND DATE_TRUNC('month', fecha_emision) = DATE_TRUNC('month', CURRENT_DATE)), 0) as total_recaudado_mes,
    COUNT(*) FILTER (WHERE DATE_TRUNC('month', fecha_emision) = DATE_TRUNC('month', CURRENT_DATE)) as facturas_mes,
    COALESCE(AVG(total_factura) FILTER (WHERE estado = 'activa'), 0) as promedio_por_factura
FROM public.facturas;

-- Vista para estadísticas por grado
CREATE OR REPLACE VIEW facturas_por_grado AS
SELECT 
    r.grado,
    COUNT(DISTINCT f.id) as total_facturas,
    SUM(r.monto_pagado) as total_recaudado,
    COUNT(r.id) as total_recibos,
    AVG(r.monto_pagado) as promedio_por_recibo
FROM public.facturas f
JOIN public.recibos r ON f.id = r.factura_id
WHERE f.estado = 'activa'
GROUP BY r.grado
ORDER BY total_recaudado DESC;

-- Vista para facturas con información completa
CREATE OR REPLACE VIEW facturas_completas AS
SELECT 
    f.*,
    c.codigo_cai,
    c.fecha_limite as fecha_vencimiento_cai,
    c.valor_inicial_factura,
    c.valor_final_factura,
    c.activo as cai_activo,
    u.email as creado_por_email
FROM public.facturas f
JOIN public.codigos_cai c ON f.codigo_cai_id = c.id
LEFT JOIN auth.users u ON f.created_by = u.id;

-- =====================================================
-- DATOS DE PRUEBA (OPCIONAL)
-- =====================================================

-- Insertar algunos estudiantes de ejemplo
INSERT INTO public.estudiantes (nombre_completo, grado, seccion, modalidad, created_by) 
VALUES 
    ('Ana María González', '3°', 'A', 'primaria', auth.uid()),
    ('Carlos Eduardo Pérez', '7°', 'B', 'secundaria', auth.uid()),
    ('María José Hernández', '5°', 'C', 'primaria', auth.uid()),
    ('Roberto Antonio López', '10°', 'A', 'secundaria', auth.uid()),
    ('Laura Isabel Martínez', '1°', 'B', 'primaria', auth.uid())
ON CONFLICT DO NOTHING;

-- Comentarios para documentación
COMMENT ON TABLE public.estudiantes IS 'Tabla de estudiantes del centro educativo';
COMMENT ON TABLE public.facturas IS 'Tabla principal de facturas emitidas';
COMMENT ON TABLE public.recibos IS 'Tabla de recibos (items) que componen cada factura';
COMMENT ON FUNCTION generar_numero_factura(UUID) IS 'Genera el siguiente número de factura tomando el correlativo más alto + 1 (sin restricciones de rango CAI)';
COMMENT ON VIEW facturas_estadisticas IS 'Vista con estadísticas generales del módulo de facturación';
COMMENT ON VIEW facturas_por_grado IS 'Vista con estadísticas agrupadas por grado académico';
COMMENT ON VIEW facturas_completas IS 'Vista con información completa de facturas incluyendo datos del CAI';