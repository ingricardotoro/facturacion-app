-- Script para agregar datos básicos necesarios para la app
-- Ejecutar DESPUÉS del archivo facturas-supabase.sql

-- Primero necesitamos crear la tabla codigos_cai si no existe
CREATE TABLE IF NOT EXISTS public.codigos_cai (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    codigo_cai VARCHAR(50) UNIQUE NOT NULL,
    rango_estatico_inicial VARCHAR(20) NOT NULL,
    valor_inicial_factura INTEGER NOT NULL,
    valor_final_factura INTEGER NOT NULL,
    fecha_limite DATE NOT NULL,
    activo BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    created_by UUID REFERENCES auth.users(id)
);

-- Insertar un código CAI de ejemplo
INSERT INTO public.codigos_cai (
    codigo_cai,
    rango_estatico_inicial,
    valor_inicial_factura,
    valor_final_factura,
    fecha_limite,
    activo
) VALUES (
    'CAI-EJEMPLO-2024',
    'FAC',
    1,
    999999,
    '2025-12-31',
    true
) ON CONFLICT (codigo_cai) DO NOTHING;

-- Insertar algunas facturas de ejemplo (opcional)
DO $$
DECLARE
    cai_id UUID;
BEGIN
    -- Obtener el ID del CAI que acabamos de insertar
    SELECT id INTO cai_id FROM public.codigos_cai WHERE codigo_cai = 'CAI-EJEMPLO-2024' LIMIT 1;
    
    IF cai_id IS NOT NULL THEN
        -- Insertar facturas de ejemplo
        INSERT INTO public.facturas (
            numero_factura,
            rango_estatico,
            numero_correlativo,
            codigo_cai_id,
            fecha_emision,
            total_factura,
            cantidad_recibos,
            estado,
            observaciones,
            created_by
        ) VALUES 
        (
            1,
            'FAC-00000001',
            1,
            cai_id,
            CURRENT_DATE - INTERVAL '5 days',
            2500.00,
            2,
            'activa',
            'Factura de ejemplo - Mensualidad enero',
            auth.uid()
        ),
        (
            2,
            'FAC-00000002',
            2,
            cai_id,
            CURRENT_DATE - INTERVAL '2 days',
            1800.00,
            1,
            'activa',
            'Factura de ejemplo - Materiales',
            auth.uid()
        ),
        (
            3,
            'FAC-00000003',
            3,
            cai_id,
            CURRENT_DATE,
            3200.00,
            0,
            'borrador',
            'Factura borrador',
            auth.uid()
        )
        ON CONFLICT (numero_factura) DO NOTHING;
        
        -- Insertar algunos recibos de ejemplo
        INSERT INTO public.recibos (
            factura_id,
            nombre_estudiante,
            grado,
            seccion,
            fecha_pago,
            monto_pagado,
            numero_talonario,
            concepto
        ) 
        SELECT 
            f.id,
            'Ana María González',
            '3°',
            'A',
            f.fecha_emision,
            1200.00,
            'TAL-001',
            'Mensualidad enero - Primaria'
        FROM public.facturas f WHERE f.numero_factura = 1
        
        UNION ALL
        
        SELECT 
            f.id,
            'Carlos Eduardo Pérez',
            '7°',
            'B',
            f.fecha_emision + INTERVAL '1 day',
            1300.00,
            'TAL-002',
            'Mensualidad enero - Secundaria'
        FROM public.facturas f WHERE f.numero_factura = 1
        
        UNION ALL
        
        SELECT 
            f.id,
            'María José Hernández',
            '5°',
            'C',
            f.fecha_emision,
            1800.00,
            'TAL-003',
            'Materiales escolares'
        FROM public.facturas f WHERE f.numero_factura = 2;
        
    END IF;
END $$;

-- Habilitar RLS en la nueva tabla
ALTER TABLE public.codigos_cai ENABLE ROW LEVEL SECURITY;

-- Políticas para codigos_cai
CREATE POLICY "Authenticated users can view codigos_cai" 
ON public.codigos_cai FOR SELECT 
TO authenticated 
USING (true);

CREATE POLICY "Authenticated users can insert codigos_cai" 
ON public.codigos_cai FOR INSERT 
TO authenticated 
WITH CHECK (auth.uid() = created_by);