-- Crear tabla de Propiedades
CREATE TABLE IF NOT EXISTS public.properties (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    address TEXT,
    ical_url TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Habilitar réplica en tiempo real para Propiedades
ALTER TABLE public.properties REPLICA IDENTITY FULL;

-- Crear tabla de Reservas
CREATE TABLE IF NOT EXISTS public.reservations (
    id TEXT PRIMARY KEY, -- ID de Airbnb (ej: HM12345678)
    property_id UUID REFERENCES public.properties(id) ON DELETE CASCADE,
    guest_name TEXT NOT NULL,
    guest_phone TEXT, -- Formato internacional (ej: +56912345678)
    check_in DATE NOT NULL,
    check_out DATE NOT NULL,
    price_total NUMERIC(10, 2),
    currency TEXT DEFAULT 'USD',
    guests_count INT DEFAULT 1,
    status TEXT DEFAULT 'confirmed' CHECK (status IN ('confirmed', 'cancelled', 'checked_in', 'checked_out')),
    raw_email_body TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Habilitar réplica en tiempo real para Reservas
ALTER TABLE public.reservations REPLICA IDENTITY FULL;

-- Crear tabla de Tareas de Limpieza
CREATE TABLE IF NOT EXISTS public.cleaning_tasks (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    reservation_id TEXT REFERENCES public.reservations(id) ON DELETE CASCADE,
    cleaner_name TEXT,
    scheduled_date TIMESTAMP WITH TIME ZONE NOT NULL,
    status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'in_progress', 'completed')),
    notes TEXT,
    completed_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Habilitar réplica en tiempo real para Limpieza
ALTER TABLE public.cleaning_tasks REPLICA IDENTITY FULL;

-- Crear tabla de Preguntas Frecuentes (FAQ) por propiedad
CREATE TABLE IF NOT EXISTS public.faq_responses (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    property_id UUID REFERENCES public.properties(id) ON DELETE CASCADE,
    keyword TEXT NOT NULL, -- Palabra clave en minúsculas (ej: 'wifi', 'clave')
    response_text TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    UNIQUE(property_id, keyword)
);

-- Crear historial de chats para auditoría
CREATE TABLE IF NOT EXISTS public.chat_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    guest_phone TEXT NOT NULL,
    message_direction TEXT NOT NULL CHECK (message_direction IN ('inbound', 'outbound')),
    message_text TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Agregar algunas políticas básicas de seguridad (RSL) o desactivar RSL para prototipado rápido
-- Por ahora desactivamos RLS para facilitar la conexión rápida del panel y n8n, 
-- pero documentaremos cómo activarla en producción.
ALTER TABLE public.properties DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.reservations DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.cleaning_tasks DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.faq_responses DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.chat_logs DISABLE ROW LEVEL SECURITY;

-- Insertar datos de prueba iniciales
INSERT INTO public.properties (id, name, address, ical_url) VALUES
('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'Depto Costanera Centro', 'Av. Providencia 1234, Santiago', 'https://www.airbnb.com/calendar/ical/123456.ics?s=abcdef'),
('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a22', 'Estudio Forestal Park', 'Ismael Valdés Vergara 500, Santiago', 'https://www.airbnb.com/calendar/ical/789101.ics?s=ghijk');

INSERT INTO public.reservations (id, property_id, guest_name, guest_phone, check_in, check_out, price_total, currency, guests_count, status) VALUES
('HM12345678', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'John Doe', '+56999999999', CURRENT_DATE, CURRENT_DATE + 3, 250.00, 'USD', 2, 'confirmed'),
('HM87654321', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a22', 'Jane Smith', '+56988888888', CURRENT_DATE - 2, CURRENT_DATE, 180.00, 'USD', 1, 'checked_out');

INSERT INTO public.cleaning_tasks (reservation_id, cleaner_name, scheduled_date, status, notes) VALUES
('HM87654321', 'María Gómez', CURRENT_DATE + interval '12 hours', 'pending', 'Limpieza general profunda, cambiar sábanas de cama matrimonial.');

INSERT INTO public.faq_responses (property_id, keyword, response_text) VALUES
('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'wifi', '🔑 La red de WiFi es "Costanera_Guest" y la contraseña es "Costanera2026!".'),
('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'estacionamiento', '🚗 El estacionamiento asignado es el N° 45 en el subterráneo -2. Necesitas el control remoto del departamento para entrar.'),
('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'clave', '🔑 La chapa digital tiene la clave temporal: 1290# (Válida solo durante tu estadía).'),
('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a22', 'wifi', '🔑 La red de WiFi es "Forestal_Estudio" y la contraseña es "ForestalFree".');
