CREATE TABLE IF NOT EXISTS usuarios (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  poliza VARCHAR(50) UNIQUE NOT NULL,
  nombre VARCHAR(100) NOT NULL,
  fecha_nacimiento DATE,
  direccion TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE IF NOT EXISTS partes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  usuario_id UUID NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
  descripcion TEXT,
  direccion TEXT,
  fecha_incidente TIMESTAMPTZ NOT NULL,
  tipo_objeto VARCHAR(100),
  tipo_dano VARCHAR(100),
  severidad VARCHAR(20),
  descripcion_ia TEXT,
  estado VARCHAR(20) DEFAULT 'enviado',
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Mock user (Password will not be used as login is via poliza + DO)
INSERT INTO usuarios (poliza, nombre, fecha_nacimiento, direccion) 
VALUES ('POL-123456', 'Juan Pérez', '1980-05-15', 'Calle Falsa 123, Madrid')
ON CONFLICT (poliza) DO NOTHING;
