-- Script SQL para crear las tablas de la aplicación de facturación
-- Ejecutar en Supabase SQL Editor

-- Crear tabla de facturas
CREATE TABLE IF NOT EXISTS facturas (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    numero_factura VARCHAR(50) UNIQUE NOT NULL,
    cliente_nombre VARCHAR(255) NOT NULL,
    cliente_email VARCHAR(255) NOT NULL,
    cliente_telefono VARCHAR(20),
    cliente_direccion TEXT,
    fecha_emision DATE NOT NULL DEFAULT CURRENT_DATE,
    fecha_vencimiento DATE NOT NULL,
    subtotal DECIMAL(10,2) NOT NULL DEFAULT 0,
    iva DECIMAL(10,2) NOT NULL DEFAULT 0,
    total DECIMAL(10,2) NOT NULL DEFAULT 0,
    estado VARCHAR(20) NOT NULL DEFAULT 'PENDIENTE' CHECK (estado IN ('PENDIENTE', 'PAGADA', 'CANCELADA', 'VENCIDA')),
    notas TEXT,
    usuario_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Crear tabla de items de factura
CREATE TABLE IF NOT EXISTS items_factura (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    factura_id UUID REFERENCES facturas(id) ON DELETE CASCADE,
    descripcion TEXT NOT NULL,
    cantidad DECIMAL(10,2) NOT NULL DEFAULT 1,
    precio_unitario DECIMAL(10,2) NOT NULL DEFAULT 0,
    subtotal DECIMAL(10,2) NOT NULL DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Crear tabla de recibos
CREATE TABLE IF NOT EXISTS recibos (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    numero_recibo VARCHAR(50) UNIQUE NOT NULL,
    factura_id UUID REFERENCES facturas(id) ON DELETE CASCADE,
    fecha_pago DATE NOT NULL DEFAULT CURRENT_DATE,
    monto DECIMAL(10,2) NOT NULL DEFAULT 0,
    metodo_pago VARCHAR(50) NOT NULL,
    referencia VARCHAR(100),
    notas TEXT,
    usuario_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Crear índices para mejorar el rendimiento
CREATE INDEX IF NOT EXISTS idx_facturas_usuario_id ON facturas(usuario_id);
CREATE INDEX IF NOT EXISTS idx_facturas_estado ON facturas(estado);
CREATE INDEX IF NOT EXISTS idx_facturas_fecha_emision ON facturas(fecha_emision);
CREATE INDEX IF NOT EXISTS idx_facturas_numero ON facturas(numero_factura);
CREATE INDEX IF NOT EXISTS idx_items_factura_id ON items_factura(factura_id);
CREATE INDEX IF NOT EXISTS idx_recibos_factura_id ON recibos(factura_id);
CREATE INDEX IF NOT EXISTS idx_recibos_usuario_id ON recibos(usuario_id);

-- Función para actualizar el campo updated_at automáticamente
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Triggers para actualizar updated_at automáticamente
CREATE TRIGGER update_facturas_updated_at 
    BEFORE UPDATE ON facturas 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_items_factura_updated_at 
    BEFORE UPDATE ON items_factura 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_recibos_updated_at 
    BEFORE UPDATE ON recibos 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Función para calcular subtotal de items automáticamente
CREATE OR REPLACE FUNCTION calculate_item_subtotal()
RETURNS TRIGGER AS $$
BEGIN
    NEW.subtotal = NEW.cantidad * NEW.precio_unitario;
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Trigger para calcular subtotal automáticamente en items
CREATE TRIGGER calculate_item_subtotal_trigger
    BEFORE INSERT OR UPDATE ON items_factura
    FOR EACH ROW EXECUTE FUNCTION calculate_item_subtotal();

-- Políticas de Row Level Security (RLS)
ALTER TABLE facturas ENABLE ROW LEVEL SECURITY;
ALTER TABLE items_factura ENABLE ROW LEVEL SECURITY;
ALTER TABLE recibos ENABLE ROW LEVEL SECURITY;

-- Política para facturas: los usuarios solo pueden ver sus propias facturas
CREATE POLICY "Users can view own facturas" ON facturas
    FOR ALL USING (auth.uid() = usuario_id);

-- Política para items de factura: los usuarios solo pueden ver items de sus facturas
CREATE POLICY "Users can view own items_factura" ON items_factura
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM facturas 
            WHERE facturas.id = items_factura.factura_id 
            AND facturas.usuario_id = auth.uid()
        )
    );

-- Política para recibos: los usuarios solo pueden ver sus propios recibos
CREATE POLICY "Users can view own recibos" ON recibos
    FOR ALL USING (auth.uid() = usuario_id);

-- Insertar algunos datos de ejemplo (opcional)
-- Nota: Estos datos solo se insertarán si las tablas están vacías
DO $$
BEGIN
    -- Solo insertar datos si no existen facturas
    IF NOT EXISTS (SELECT 1 FROM facturas LIMIT 1) THEN
        -- Insertar una factura de ejemplo
        INSERT INTO facturas (
            numero_factura,
            cliente_nombre,
            cliente_email,
            fecha_emision,
            fecha_vencimiento,
            subtotal,
            iva,
            total,
            estado,
            notas
        ) VALUES (
            'FAC-000001',
            'Cliente Ejemplo',
            'cliente@ejemplo.com',
            CURRENT_DATE,
            CURRENT_DATE + INTERVAL '30 days',
            1000.00,
            160.00,
            1160.00,
            'PENDIENTE',
            'Factura de ejemplo para pruebas'
        );
    END IF;
END $$;