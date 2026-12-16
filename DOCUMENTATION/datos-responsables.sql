ALTER TABLE MINIFORMRESP ADD COLUMN IF NOT EXISTS ID_TIPO_ROL BIGINT;
ALTER TABLE MINIFORMRESP ADD COLUMN IF NOT EXISTS ACTIVO BOOLEAN;

UPDATE MINIFORMRESP SET ID_TIPO_ROL = 1, ACTIVO = TRUE WHERE ID_MINIFORMRESP <= 3;

INSERT INTO MINIFORMRESP (ID_MINIFORMRESP, NOMBRE_LARGO, CORREO, ID_TIPO_ROL, ACTIVO) VALUES
  (NEXT VALUE FOR MINIFORMRESP_SEQ, 'Ana Soler',         'correoEjemplo@correo.com', 1, TRUE),
  (NEXT VALUE FOR MINIFORMRESP_SEQ, 'Diego Paredes',     'correoEjemplo@correo.com', 1, TRUE),
  (NEXT VALUE FOR MINIFORMRESP_SEQ, 'Lucia Moreno',      'correoEjemplo@correo.com', 2, TRUE),
  (NEXT VALUE FOR MINIFORMRESP_SEQ, 'Javier Ortega',     'correoEjemplo@correo.com', 2, TRUE),
  (NEXT VALUE FOR MINIFORMRESP_SEQ, 'Sofia Peralta',     'correoEjemplo@correo.com', 2, TRUE),
  (NEXT VALUE FOR MINIFORMRESP_SEQ, 'Martin Aguirre',    'correoEjemplo@correo.com', 2, TRUE),
  (NEXT VALUE FOR MINIFORMRESP_SEQ, 'Valeria Cordoba',   'correoEjemplo@correo.com', 2, TRUE),
  (NEXT VALUE FOR MINIFORMRESP_SEQ, 'Nicolas Herrera',   'correoEjemplo@correo.com', 2, TRUE),
  (NEXT VALUE FOR MINIFORMRESP_SEQ, 'Camila Bustos',     'correoEjemplo@correo.com', 2, TRUE),
  (NEXT VALUE FOR MINIFORMRESP_SEQ, 'Tomas Figueroa',    'correoEjemplo@correo.com', 2, TRUE),
  (NEXT VALUE FOR MINIFORMRESP_SEQ, 'Paula Medina',      'correoEjemplo@correo.com', 2, TRUE),
  (NEXT VALUE FOR MINIFORMRESP_SEQ, 'Ignacio Rojas',     'correoEjemplo@correo.com', 2, TRUE),
  (NEXT VALUE FOR MINIFORMRESP_SEQ, 'Florencia Vega',    'correoEjemplo@correo.com', 2, TRUE),
  (NEXT VALUE FOR MINIFORMRESP_SEQ, 'Emilio Sandoval',   'correoEjemplo@correo.com', 2, TRUE),
  (NEXT VALUE FOR MINIFORMRESP_SEQ, 'Rocio Alvarez',     'correoEjemplo@correo.com', 2, TRUE),
  (NEXT VALUE FOR MINIFORMRESP_SEQ, 'Mateo Quiroga',     'correoEjemplo@correo.com', 2, TRUE),
  (NEXT VALUE FOR MINIFORMRESP_SEQ, 'Julieta Nunez',     'correoEjemplo@correo.com', 2, TRUE);

SELECT COUNT(*) AS TOTAL,
       SUM(CASE WHEN ID_TIPO_ROL = 1 THEN 1 ELSE 0 END) AS JEFES,
       SUM(CASE WHEN ID_TIPO_ROL = 2 THEN 1 ELSE 0 END) AS EMPLEADOS
  FROM MINIFORMRESP;
